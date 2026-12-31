"use client";
import { useEffect, useRef } from "react";
import SinglePost from "./SinglePost";
import { Button } from "@/components/ui/button";
import { useGetAllPosts } from "@/hooks/post.hooks";

const Posts = () => {
  const {
    data,
    error,
    isError,
    isFetching,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetAllPosts();
  const endOfList = useRef<HTMLDivElement>(null);

  // Load the next page when the end of the list comes into view. After an error
  // wait for the button, so a failing server is not asked again and again.
  const canLoadMore = hasNextPage && !isFetching && !isError;
  useEffect(() => {
    if (!canLoadMore || !endOfList.current) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        fetchNextPage();
      }
    });
    observer.observe(endOfList.current);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  return (
    <>
      {data?.pages.flat().map((item: any) => (
        <SinglePost key={item._id} postInfo={item} />
      ))}
      <div ref={endOfList}>
        {isError && (
          <p>
            Error: {error.message}{" "}
            <Button
              variant="link"
              onClick={() => (data ? fetchNextPage() : refetch())}
            >
              Try again
            </Button>
          </p>
        )}
        {!isError && (hasNextPage || !data) && <p>Loading...</p>}
        {!isError && data && !hasNextPage && <p>No more data to load.</p>}
      </div>
    </>
  );
};

export default Posts;
