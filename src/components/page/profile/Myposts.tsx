import SinglePost from "@/components/shared/SinglePost";
import { API_URL } from "@/lib/apiUrl";
import { cookies } from "next/headers";
import { Fragment } from "react";

const Myposts = async () => {
  const accessToken = (await cookies()).get("accessToken")?.value;
  const res = await fetch(`${API_URL}/api/posts/my-post`, {
    credentials: "include",
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { tags: ["my-posts"] },
  });
  const posts = await res.json();

  return (
    <>
      {posts?.data?.length === 0 && (
        <p className="py-8 text-center text-muted">
          You have no posts yet. Share your first tip or story above.
        </p>
      )}
      {posts?.data?.map((post: any) => (
        <Fragment key={post._id}>
          <SinglePost postInfo={post} editOption={true} />
        </Fragment>
      ))}
    </>
  );
};

export default Myposts;
