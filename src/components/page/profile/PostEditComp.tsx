"use client";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import EditorDialog from "@/components/shared/EditorDialog";
import { useUpdatePost } from "@/hooks/post.hooks";

const PostEditComp = ({ postDesc, postId, hasImages }: any) => {
  const { mutate: updatePost, isPending } = useUpdatePost(postId);

  return (
    <EditorDialog
      trigger={
        <Button aria-label="Edit post" variant="ghost" size="icon" className="text-muted">
          <Pencil aria-hidden className="h-4 w-4" />
        </Button>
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
