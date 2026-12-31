"use client";
import PostEditor from "@/components/form/PostEditor";
import Avatar from "@/components/shared/Avatar";
import { useGetMyProfile } from "@/hooks/user.hooks";

const CreatePostCard = () => {
  const { data: userData } = useGetMyProfile();
  return (
    <section
      aria-label="Create a post"
      className="create_post mb-5 flex items-start gap-3 rounded-lg border border-line bg-white p-4"
    >
      <Avatar src={userData?.data?.profile_picture} size={40} className="hidden sm:block" />
      <div className="post_form flex w-full min-w-0 flex-col gap-3">
        <PostEditor />
      </div>
    </section>
  );
};

export default CreatePostCard;
