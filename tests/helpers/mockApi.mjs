// In-memory stand-in for the backend, used by the e2e tests and the CI build.
// Start it with: node tests/helpers/mockApi.mjs
import { createServer } from "node:http";
import { fakeJwt } from "./jwt.mjs";

const PORT = 5055;
const me = {
  _id: "me",
  name: "Test Owner",
  email: "owner@example.com",
  phone: "",
  address: "",
  profile_picture: "",
  following: [],
};
const friend = { ...me, _id: "friend", name: "Friendly Neighbour", email: "friend@example.com" };
me.following.push({ _id: friend._id, name: friend.name, profile_picture: "" });
const stranger = { ...me, _id: "stranger", name: "Premium Writer", email: "writer@example.com", following: [] };
const posts = [];
const startedPayments = new Set();

// Like the real server: a premium post is only a preview until it is paid.
const view = (post) => {
  const isLocked =
    post.type === "premium" && post.user !== me && !post.accessUser.includes(me._id);
  if (!isLocked) return { ...post, isLocked };
  const text = post.description.replace(/<[^>]+>/g, "");
  return {
    ...post,
    isLocked,
    description: text.slice(0, text.length / 3),
    image_attachments: [],
  };
};

const addPost = (user, { description, type = "regular", category, image_attachments = [] }) => {
  const post = {
    _id: `post-${posts.length + 1}`,
    user,
    description,
    type,
    category,
    image_attachments,
    accessUser: [],
    upvote: [],
    downvote: [],
    comments: [],
    replies: [],
    createdAt: new Date().toISOString(),
  };
  posts.unshift(post);
  return post;
};
addPost(friend, { description: "<p>Brush your dog weekly</p>", category: "tip" });
addPost(stranger, {
  description: "<p>Train your parrot with patience, rewards and THE SECRET WORD</p>",
  type: "premium",
  category: "tip",
  image_attachments: ["/parrot.png"],
});

const routes = [
  ["GET", /^\/health$/, () => ({})],
  ["POST", /^\/api\/auth\/login$/, ({ body }) =>
    body.email === me.email && body.password === "secret"
      ? { token: fakeJwt({ email: me.email }), refreshToken: fakeJwt(), data: me }
      : { status: 401 }],
  ["POST", /^\/api\/auth\/refresh-token$/, () => ({ data: { token: fakeJwt({ email: me.email }) } })],
  ["POST", /^\/api\/auth\/signup$/, ({ body }) => ({ data: body })],
  ["POST", /^\/api\/auth\/change-password$/, ({ body }) =>
    body.oldPassword === "secret" && body.newPassword ? { data: {} } : { status: 400 }, "auth"],
  ["POST", /^\/api\/auth\/forget-password$/, ({ body }) =>
    body.email === me.email ? { data: {} } : { status: 404 }],
  ["POST", /^\/api\/auth\/reset-password$/, ({ body }) =>
    body.token === "valid-reset-token" && body.newPassword ? { data: {} } : { status: 400 }],
  // The real server will require a login here once this frontend is live.
  ["GET", /^\/api\/users$/, () => ({ data: [me, friend, stranger] }), "auth"],
  ["GET", /^\/api\/users\/followers\/\w+$/, () => ({ data: [] }), "auth"],
  ["GET", /^\/api\/users\/me$/, () => ({ data: me }), "auth"],
  ["GET", /^\/api\/posts\/summary\/total$/, () => ({ data: { posts: 2, premiumPosts: 1, tips: 2 } })],
  ["GET", /^\/api\/posts\/my-post$/, () => ({ data: posts.filter((p) => p.user === me).map(view) }), "auth"],
  ["GET", /^\/api\/posts$/, () => ({ data: posts.map(view) }), "auth"],
  ["POST", /^\/api\/posts$/, ({ body }) => ({ data: view(addPost(me, body)) }), "auth"],
  ["PATCH", /^\/api\/posts\/([\w-]+)\/interact$/, ({ body, id }) => {
    const post = posts.find((p) => p._id === id);
    if (!post) return { status: 404 };
    if (body.upvote) post.upvote.push(body.upvote);
    if (body.downvote) post.downvote.push(body.downvote);
    return { data: view(post) };
  }, "auth"],
  ["PATCH", /^\/api\/posts\/([\w-]+)\/payment$/, ({ id }) => {
    const post = posts.find((p) => p._id === id);
    if (!post) return { status: 404 };
    if (!view(post).isLocked) return { data: { hasAccess: true } };
    startedPayments.add(id);
    return { data: { hasAccess: false, clientSecret: `${id}_secret` } };
  }, "auth"],
  // Stripe is not involved here, so a started payment counts as paid.
  ["PATCH", /^\/api\/posts\/([\w-]+)\/payment\/confirm$/, ({ id }) => {
    if (!startedPayments.has(id)) return { status: 402 };
    posts.find((p) => p._id === id).accessUser.push(me._id);
    return { data: { hasAccess: true } };
  }, "auth"],
];

/** Accepts any unexpired token, except one a test marked with `rejected`. */
function isAccepted(authorization = "") {
  const claims = authorization.match(/^Bearer [^.]+\.([^.]+)\./)?.[1];
  if (!claims) return false;
  const { exp, rejected } = JSON.parse(Buffer.from(claims, "base64url").toString());
  return !rejected && exp * 1000 > Date.now();
}

createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const path = req.url.split("?")[0];
  const route = routes.find(([method, pattern]) => method === req.method && pattern.test(path));

  let result = { status: 404 };
  if (route) {
    const [, pattern, handler, auth] = route;
    const loggedIn = isAccepted(req.headers.authorization);
    result =
      auth && !loggedIn
        ? { status: 401 }
        : handler({ body: raw ? JSON.parse(raw) : {}, id: path.match(pattern)[1] });
  }
  const { status = 200, ...payload } = result;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify({ success: status < 400, ...payload }));
}).listen(PORT, "127.0.0.1", () => console.log(`Mock API on http://127.0.0.1:${PORT}`));
