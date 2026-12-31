// In-memory stand-in for the backend, used by the e2e tests and the CI build.
// Start it with: node tests/helpers/mockApi.mjs
import { createServer } from "node:http";
import { fakeJwt } from "./jwt.mjs";

const PORT = 5055;
const me = {
  _id: "me",
  name: "Test Owner",
  email: "owner@example.com",
  // No phone or address: the server leaves out fields that were never set.
  following: [],
  createdAt: "2020-01-02T12:00:00.000Z",
};
const friend = { ...me, _id: "friend", name: "Friendly Neighbour", email: "friend@example.com" };
me.following.push({ _id: friend._id, name: friend.name, profile_picture: "" });
const stranger = { ...me, _id: "stranger", name: "Premium Writer", email: "writer@example.com", following: [] };
const archivist = { ...me, _id: "archivist", name: "Old Timer", email: "old@example.com", following: [] };
const posts = [];
let postCount = 0;
const startedPayments = new Set();

// Like the real server: a premium post is only a preview until it is paid, and
// nobody is told who else paid.
const view = ({ accessUser, ...post }) => {
  const isLocked =
    post.type === "premium" && post.user !== me && !accessUser.includes(me._id);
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
    _id: `post-${++postCount}`,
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
// Enough older posts for a second page of the feed.
for (let i = 1; i <= 12; i++) addPost(archivist, { description: `<p>Old post ${i}.</p>`, category: "story" });
// The author of this one has deleted their account.
addPost(null, { description: "<p>Goldfish remember faces</p>", category: "tip" });
addPost(friend, { description: "<p>Brush your dog weekly</p>", category: "tip" });
addPost(stranger, {
  description: "<p>Train your parrot with patience, rewards and THE SECRET WORD</p>",
  type: "premium",
  category: "tip",
  image_attachments: ["/parrot.png"],
});

// "secret" is shorter: an older account keeps its password.
const isLongEnough = (password) => password?.length >= 8;

const routes = [
  ["GET", /^\/health$/, () => ({})],
  ["POST", /^\/api\/auth\/login$/, ({ body }) =>
    body.email === me.email && body.password === "secret"
      ? { token: fakeJwt({ email: me.email }), refreshToken: fakeJwt(), data: me }
      : { status: 400, message: "Password not matched" }],
  ["POST", /^\/api\/auth\/refresh-token$/, ({ cookie }) =>
    isAccepted(`Bearer ${cookie?.match(/refreshToken=([^;]+)/)?.[1]}`)
      ? { data: { token: fakeJwt({ email: me.email }) } }
      : { status: 401, message: "You are not authorized" }],
  ["POST", /^\/api\/auth\/signup$/, ({ body }) =>
    body.email === me.email
      ? { status: 409, message: "This email is already in use" }
      : isLongEnough(body.password)
        ? { data: body }
        : { status: 400 }],
  ["POST", /^\/api\/auth\/change-password$/, ({ body }) =>
    body.oldPassword === "secret" && isLongEnough(body.newPassword)
      ? { token: fakeJwt({ email: me.email, renewed: true }), refreshToken: fakeJwt({ renewed: true }), data: {} }
      : { status: 400, message: "Old Password not matched" }, "auth"],
  ["POST", /^\/api\/auth\/forget-password$/, ({ body }) =>
    body.email === me.email ? { data: {} } : { status: 404 }],
  ["POST", /^\/api\/auth\/reset-password$/, ({ body }) =>
    body.token === "valid-reset-token" && isLongEnough(body.newPassword) ? { data: {} } : { status: 400 }],
  ["GET", /^\/api\/users$/, () => ({ data: [me, friend, stranger] }), "auth"],
  ["GET", /^\/api\/users\/followers\/\w+$/, () => ({ data: [] }), "auth"],
  ["GET", /^\/api\/users\/me$/, () => ({ data: me }), "auth"],
  // Without phone and address, which only their owner may see.
  ["GET", /^\/api\/users\/(friend|stranger|archivist)$/, ({ id }) => {
    const { _id, name, following, createdAt } = [friend, stranger, archivist].find((u) => u._id === id);
    return { data: { _id, name, following, createdAt } };
  }, "auth"],
  ["PUT", /^\/api\/users\/me$/, ({ body }) => ({ data: Object.assign(me, body) }), "auth"],
  // A local path, so that the browser does not need the image host.
  ["POST", /^\/api\/uploads$/, ({ body, type }) =>
    type?.startsWith("image/") && body.length > 0
      ? { status: 201, data: { url: "/uploaded.png" } }
      : { status: 400, message: "Please choose a JPEG, PNG, GIF or WebP image" }, "auth"],
  ["GET", /^\/api\/posts\/summary\/total$/, () => ({ data: { posts: 2, premiumPosts: 1, tips: 2 } })],
  ["GET", /^\/api\/posts\/my-post$/, () => ({ data: posts.filter((p) => p.user === me).map(view) }), "auth"],
  ["GET", /^\/api\/posts$/, ({ query }) => {
    const start = query.has("before") ? posts.findIndex((p) => p._id === query.get("before")) + 1 : 0;
    const limit = Number(query.get("limit")) || 10;
    return { data: posts.slice(start, start + limit).map(view) };
  }, "auth"],
  ["POST", /^\/api\/posts$/, ({ body }) => ({ data: view(addPost(me, body)) }), "auth"],
  ["DELETE", /^\/api\/posts\/([\w-]+)$/, ({ id }) => {
    const index = posts.findIndex((p) => p._id === id);
    return index < 0 ? { status: 404, message: "Post not found" } : { data: posts.splice(index, 1)[0] };
  }, "auth"],
  ["PATCH", /^\/api\/posts\/([\w-]+)$/, ({ body, id }) => {
    const post = posts.find((p) => p._id === id);
    return post ? { data: view(Object.assign(post, body)) } : { status: 404, message: "Post not found" };
  }, "auth"],
  ["PATCH", /^\/api\/posts\/([\w-]+)\/interact$/, ({ body, id, query }) => {
    const post = posts.find((p) => p._id === id);
    if (!post) return { status: 404 };
    if (body.upvote) post.upvote.push(body.upvote);
    if (body.downvote) post.downvote.push(body.downvote);
    if (body.comments) {
      const { _id, comment } = body.comments;
      if (!comment) return { status: 400, message: "The text can not be empty" };
      if (query.get("updateComment") === "edit") post.comments.find((c) => c._id === _id).comment = comment;
      else post.comments.push({ _id: `comment-${post.comments.length + 1}`, userId: me, comment, createdAt: new Date().toISOString() });
    }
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
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  const { pathname: path, searchParams: query } = new URL(req.url, "http://mock");
  const type = req.headers["content-type"];
  const isJson = raw.length > 0 && type?.includes("json");
  const route = routes.find(([method, pattern]) => method === req.method && pattern.test(path));

  let result = { status: 404 };
  if (route) {
    const [, pattern, handler, auth] = route;
    const loggedIn = isAccepted(req.headers.authorization);
    result =
      auth && !loggedIn
        ? { status: 401 }
        : handler({
            body: isJson ? JSON.parse(raw.toString()) : raw,
            id: path.match(pattern)[1],
            query,
            type,
            cookie: req.headers.cookie,
          });
  }
  const { status = 200, ...payload } = result;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify({ success: status < 400, ...payload }));
}).listen(PORT, "127.0.0.1", () => console.log(`Mock API on http://127.0.0.1:${PORT}`));
