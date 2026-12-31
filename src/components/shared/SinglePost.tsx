"use client";
import Image from "next/image";
import avatar from "@/assets/images/man.png";
import { HiBadgeCheck } from "react-icons/hi";
import PostEditComp from "@/components/page/profile/PostEditComp";
import ReactHTMLParser from "html-react-parser";
import PostDelete from "../page/profile/PostDelete";
import PostImage from "../page/profile/PostImage";
import PostInteract from "../page/profile/PostInteract";
import PostComments from "../page/profile/PostComments";
import { formatDateTime } from "@/lib/text";
import { Button } from "../ui/button";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  useFollowUser,
  useGetMyProfile,
  useUnFollowUser,
} from "@/hooks/user.hooks";
import PremiumUnlock from "./PremiumUnlock";
import { RiArticleLine } from "react-icons/ri";
import { MdOutlineTipsAndUpdates } from "react-icons/md";

const SinglePost = ({ postInfo, editOption = false }: any) => {
  const router = useRouter();

  const { data: userData } = useGetMyProfile();
  const { mutate: follow } = useFollowUser(userData?.data._id);
  const { mutate: unfollow } = useUnFollowUser(userData?.data._id);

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

  // follow unfollow
  function handleFollow() {
    follow({ following: author._id });
  }
  function handleUnFollow() {
    unfollow({ following: author._id });
  }

  return (
    <>
      <div className="post_single border rounded-md mb-5 p-4">
        <div className="post_header flex items-center justify-between">
          <div className="user flex items-center gap-2">
            <Image
              className="rounded-full border-2 border-secondary cursor-pointer"
              src={author?.profile_picture || avatar}
              width={40}
              height={40}
              alt="profile picture"
            />
            <div className="user_details">
              <div className="flex items-center gap-2">
                {author ? (
                  <h3
                    onClick={handleUserContent}
                    className="text-sm font-bold hover:underline cursor-pointer"
                  >
                    {author.name}
                  </h3>
                ) : (
                  <h3 className="text-sm font-bold">Anonymous</h3>
                )}

                {isOtherUser &&
                  isUserFollowing && (
                    <Button
                      onClick={handleUnFollow}
                      className="bg-primary px-2 text-white"
                      size={null}
                    >
                      UnFollow
                    </Button>
                  )}
                {isOtherUser &&
                  !isUserFollowing && (
                    <Button
                      onClick={handleFollow}
                      className="bg-primary px-2 text-white"
                      size={null}
                    >
                      Follow
                    </Button>
                  )}
              </div>
              <p className="text-xs text-gray-600">
                {formatDateTime(postInfo.createdAt)}
              </p>
            </div>
          </div>
          <div className="premium_badge_n_edit flex items-center gap-1">
            {postInfo.type === "premium" && (
              <HiBadgeCheck size={20} className="text-accent" />
            )}
            {postInfo.category === "tip" && (
              <MdOutlineTipsAndUpdates size={20} className="text-secondary" />
            )}
            {postInfo.category === "story" && (
              <RiArticleLine size={20} className="text-secondary" />
            )}

            {editOption && (
              <PostEditComp
                postDesc={postInfo?.description}
                postId={postInfo?._id}
                hasImages={postInfo?.image_attachments?.length > 0}
              />
            )}
            {editOption && <PostDelete postId={postInfo?._id} />}
          </div>
        </div>
        <div className="post_body my-2">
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
      </div>
    </>
  );
};

export default SinglePost;
