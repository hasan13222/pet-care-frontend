"use client";
import { useEffect, useState } from "react";
import EditorDialog from "@/components/shared/EditorDialog";
import { useInteractPost } from "@/hooks/post.hooks";
import { useGetMyProfile } from "@/hooks/user.hooks";

const PostInteract = ({ postInfo }: any) => {

  const { data: userData } = useGetMyProfile();

 
  const [isUserUpvoted, setIsUserUpvoted] = useState(false);
  const [isUserDownvoted, setIsUserDownvoted] = useState(false);
  const [isUserCommented, setIsUserCommented] = useState(false);

  const { mutate: interactPost, isPending } = useInteractPost(postInfo._id);

  const handleInteract = (newInteraction: any) => {
    if(isUserUpvoted && newInteraction.upvote){
      return;
    }
    if(isUserDownvoted && newInteraction.downvote){
      return;
    }
    interactPost({
      postBody: newInteraction,
      query: { upvoted: isUserUpvoted, downvoted: isUserDownvoted },
    });
    
  };

  useEffect(() => {
    const isUserUpvotedRes = postInfo.upvote.some(
      (item: string) => {
        return item === userData?.data?._id
      }
    );
    setIsUserUpvoted(isUserUpvotedRes);
    const isUserDownvotedRes = postInfo.downvote.some(
      (item: string) => item === userData?.data?._id
    );
    setIsUserDownvoted(isUserDownvotedRes);
    const isUserCommentedRes = postInfo.comments.some(
      (item: any) => item.userId === userData?.data?._id
    );
    setIsUserCommented(isUserCommentedRes);
  }, [userData, postInfo]);

  return (
    <>
      <div className="post_footer border-b my-2">
        <div className="post_actions flex gap-2 my-2">
          <button
            onClick={() => handleInteract({ upvote: userData?.data?._id })}
            className={`text-sm font-medium ${
              isUserUpvoted ? "text-primary" : "text-gray-800"
            } `}
          >
            {postInfo.upvote.length > 0 ? postInfo.upvote.length : "" } Like
          </button>
          <button
            onClick={() => handleInteract({ downvote: userData?.data?._id })}
            className={`text-sm border-l pl-2 font-medium ${
              isUserDownvoted ? "text-accent" : "text-gray-800"
            } `}
          >
            {postInfo.downvote.length > 0 ? postInfo.downvote.length : "" } Dislike
          </button>
          <EditorDialog
            trigger={
              <button
                className={`text-sm border-l pl-2 font-medium ${
                  isUserCommented ? "text-secondary" : "text-gray-800"
                } `}
              >
                {postInfo.comments.length > 0 ? postInfo.comments.length : "" }{" "}
                Comments
              </button>
            }
            title="Write a comment"
            submitLabel="Comment"
            isPending={isPending}
            onSubmit={(comment, close) =>
              interactPost(
                { postBody: { comments: { comment } } as any, query: {} },
                { onSuccess: close }
              )
            }
          />
        </div>
      </div>
    </>
  );
};

export default PostInteract;
