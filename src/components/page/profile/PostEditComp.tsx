"use client";
import { FaEdit } from "react-icons/fa";
import EditorDialog from "@/components/shared/EditorDialog";
import { useUpdatePost } from "@/hooks/post.hooks";

const PostEditComp = ({ postDesc, postId, hasImages }: any) => {
  const { mutate: updatePost, isPending } = useUpdatePost(postId);

  return (
    <EditorDialog
      trigger={
        <button aria-label="Edit post">
          <FaEdit className="font-light text-gray-500" />
        </button>
      }
      title="Edit post"
      submitLabel="Update"
      initialValue={postDesc}
      allowBlank={hasImages}
      isPending={isPending}
      onSubmit={(description, close) =>
        updatePost({ description }, { onSuccess: close })
      }
    />
  );
};

export default PostEditComp;
