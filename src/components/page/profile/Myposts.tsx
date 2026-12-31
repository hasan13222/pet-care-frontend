import SinglePost from "@/components/shared/SinglePost";
import { API_URL } from "@/lib/apiUrl";
import { cookies } from "next/headers";
import { Fragment, useEffect, useState } from "react";

const Myposts = async () => {
  // const { data: posts } = await axiosSecure.get("/api/posts/my-post");
  const accessToken = cookies().get("accessToken")?.value;
  const res = await fetch(`${API_URL}/api/posts/my-post`, {
    credentials: "include",
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { tags: ["my-posts"] },
  });
  const posts = await res.json();

  return (
    <>
      {posts?.data?.map((post: any) => (
        <Fragment key={post._id}>
          <SinglePost postInfo={post} editOption={true} />
        </Fragment>
      ))}
    </>
  );
};

export default Myposts;
