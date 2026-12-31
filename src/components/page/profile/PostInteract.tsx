"use client";
import { useEffect, useState } from "react";
import { MessageCircle, ThumbsDown, ThumbsUp } from "lucide-react";
import EditorDialog from "@/components/shared/EditorDialog";
import { useInteractPost } from "@/hooks/post.hooks";
import { useGetMyProfile } from "@/hooks/user.hooks";
import { cn } from "@/lib/utils";

const actionStyle = (isActive: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-1.5 rounded-md px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-3",
    isActive ? "bg-primary-soft text-primary" : "text-muted hover:bg-primary-soft hover:text-primary"
  );

/** "Like", or "3 Like" once there are any. */
const withCount = (count: number, label: string) => (count > 0 ? `${count} ${label}` : label);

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
    <div className="post_actions flex gap-1 border-t border-line pt-2">
      <button
        type="button"
        aria-pressed={isUserUpvoted}
        onClick={() => handleInteract({ upvote: userData?.data?._id })}
        className={actionStyle(isUserUpvoted)}
      >
        <ThumbsUp aria-hidden className="h-4 w-4" />
        {withCount(postInfo.upvote.length, "Like")}
      </button>
      <button
        type="button"
        aria-pressed={isUserDownvoted}
        onClick={() => handleInteract({ downvote: userData?.data?._id })}
        className={actionStyle(isUserDownvoted)}
      >
        <ThumbsDown aria-hidden className="h-4 w-4" />
        {withCount(postInfo.downvote.length, "Dislike")}
      </button>
      <EditorDialog
        trigger={
          <button type="button" className={actionStyle(isUserCommented)}>
            <MessageCircle aria-hidden className="h-4 w-4" />
            {withCount(postInfo.comments.length, "Comments")}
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
  );
};

export default PostInteract;
