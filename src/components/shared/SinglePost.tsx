"use client";
import PostEditComp from "@/components/page/profile/PostEditComp";
import ReactHTMLParser from "html-react-parser";
import PostDelete from "../page/profile/PostDelete";
import PostImage from "../page/profile/PostImage";
import PostInteract from "../page/profile/PostInteract";
import PostComments from "../page/profile/PostComments";
import FollowUser from "../page/explore/FollowUser";
import { formatDateTime } from "@/lib/text";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useGetMyProfile } from "@/hooks/user.hooks";
import PremiumUnlock from "./PremiumUnlock";
import Avatar from "./Avatar";
import { BadgeCheck, BookOpen, Lightbulb } from "lucide-react";

const badge = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium";

const SinglePost = ({ postInfo, editOption = false }: any) => {
  const router = useRouter();

  const { data: userData } = useGetMyProfile();

  // Missing when the author has deleted their account.
  const author = postInfo.user;
  const isOtherUser = !!author && userData?.data._id !== author._id;
  const isUserFollowing = userData?.data.following.some(
    (item: any) => item._id === author?._id
  );

  const handleUserContent = () => {
    if (isOtherUser && !isUserFollowing) {
      toast({ title: "please follow to see the user content" });
      return;
    }
    router.push(`/profile/${author._id}`);
  };

  return (
    <article className="post_single mb-5 rounded-lg border border-line bg-white p-4">
      <div className="post_header flex items-start justify-between gap-3">
        <div className="user flex min-w-0 items-center gap-3">
          <Avatar src={author?.profile_picture} size={40} />
          <div className="user_details min-w-0">
            <h2 className="break-words text-sm font-semibold">
              {author ? (
                <button
                  type="button"
                  onClick={handleUserContent}
                  className="min-h-6 rounded text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {author.name}
                </button>
              ) : (
                "Anonymous"
              )}
            </h2>
            <p className="text-xs text-muted">{formatDateTime(postInfo.createdAt)}</p>
          </div>
        </div>
        {isOtherUser && <FollowUser userId={author._id} userName={author.name} />}
        {editOption && (
          <div className="flex items-center">
            <PostEditComp
              postDesc={postInfo?.description}
              postId={postInfo?._id}
              hasImages={postInfo?.image_attachments?.length > 0}
            />
            <PostDelete postId={postInfo?._id} />
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {postInfo.type === "premium" && (
          <span className={`${badge} bg-secondary-soft text-accent`}>
            <BadgeCheck aria-hidden className="h-3.5 w-3.5" /> Premium
          </span>
        )}
        {postInfo.category === "tip" && (
          <span className={`${badge} bg-primary-soft text-primary`}>
            <Lightbulb aria-hidden className="h-3.5 w-3.5" /> Tip
          </span>
        )}
        {postInfo.category === "story" && (
          <span className={`${badge} bg-primary-soft text-primary`}>
            <BookOpen aria-hidden className="h-3.5 w-3.5" /> Story
          </span>
        )}
      </div>
      <div className="post_body rich-text my-3 leading-relaxed">
        {/* The server sends only a preview of a locked post. */}
        {ReactHTMLParser(postInfo?.description ?? "")}
        {postInfo.isLocked ? (
          <>
            {"..."}
            <PremiumUnlock postId={postInfo._id} />
          </>
        ) : (
          <PostImage postImages={postInfo?.image_attachments} />
        )}
      </div>
      <PostInteract postInfo={postInfo} />
      <PostComments postInfo={postInfo} />
    </article>
  );
};

export default SinglePost;
