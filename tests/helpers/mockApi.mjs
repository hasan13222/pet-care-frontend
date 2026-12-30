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
const posts = [];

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

const routes = [
  ["GET", /^\/health$/, () => ({})],
  ["POST", /^\/api\/auth\/login$/, ({ body }) =>
    body.email === me.email && body.password === "secret"
      ? { token: fakeJwt({ email: me.email }), refreshToken: fakeJwt(), data: me }
      : { status: 401 }],
  ["POST", /^\/api\/auth\/refresh-token$/, () => ({ data: { token: fakeJwt({ email: me.email }) } })],
  ["POST", /^\/api\/auth\/signup$/, ({ body }) => ({ data: body })],
  ["GET", /^\/api\/users$/, () => ({ data: [me, friend] })],
  ["GET", /^\/api\/users\/followers\/\w+$/, () => ({ data: [] })],
  ["GET", /^\/api\/users\/me$/, () => ({ data: me }), "auth"],
  ["GET", /^\/api\/posts\/summary\/total$/, () => ({ data: { posts: 1, premiumPosts: 0, tips: 1 } })],
  ["GET", /^\/api\/posts\/my-post$/, () => ({ data: posts.filter((p) => p.user === me) }), "auth"],
  ["GET", /^\/api\/posts$/, () => ({ data: posts })],
  ["POST", /^\/api\/posts$/, ({ body }) => ({ data: addPost(me, body) }), "auth"],
  ["PATCH", /^\/api\/posts\/([\w-]+)\/interact$/, ({ body, id }) => {
    const post = posts.find((p) => p._id === id);
    if (!post) return { status: 404 };
    if (body.upvote) post.upvote.push(body.upvote);
    if (body.downvote) post.downvote.push(body.downvote);
    return { data: post };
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
