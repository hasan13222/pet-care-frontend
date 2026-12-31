"use client";
import { useEffect, useRef } from "react";
import SinglePost from "./SinglePost";
import { Button } from "@/components/ui/button";
import { useGetAllPosts } from "@/hooks/post.hooks";

const PostSkeleton = () => (
  <div role="status" className="mb-5 rounded-lg border border-line bg-white p-4">
    <span className="sr-only">Loading...</span>
    <div className="space-y-4 motion-safe:animate-pulse">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-primary-soft" />
        <div className="h-4 w-40 rounded bg-primary-soft" />
      </div>
      <div className="h-4 w-full rounded bg-primary-soft" />
      <div className="h-4 w-2/3 rounded bg-primary-soft" />
    </div>
  </div>
);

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
          <p role="alert" className="py-4 text-center text-danger">
            Error: {error.message}{" "}
            <Button
              variant="link"
              onClick={() => (data ? fetchNextPage() : refetch())}
            >
              Try again
            </Button>
          </p>
        )}
        {!isError && (hasNextPage || !data) && <PostSkeleton />}
        {!isError && data && !hasNextPage && (
          <p className="py-4 text-center text-sm text-muted">No more data to load.</p>
        )}
      </div>
    </>
  );
};

export default Posts;
