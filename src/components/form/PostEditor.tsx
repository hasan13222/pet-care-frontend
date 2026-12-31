"use client";
import { useRef, useState } from "react";
import "react-quill-new/dist/quill.snow.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { fileInputStyle } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { toast } from "@/hooks/use-toast";
import { useCreatePost } from "@/hooks/post.hooks";
import { IMAGE_TYPES } from "@/lib/imageFile";
import { isBlankHtml, toSavedHtml } from "@/lib/text";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  // As high as the empty editor, so that the feed does not jump.
  loading: () => (
    <div className="h-[157px] rounded-md border border-line-strong bg-background sm:h-[132px]" />
  ),
});

const PostEditor = () => {
  const [value, setValue] = useState("");
  const [category, setCategory] = useState("story");
  const [isPremium, setIsPremium] = useState(false);
  const postAttachmentRef = useRef<HTMLInputElement>(null);

  const { mutate: createPost, isPending } = useCreatePost();

  function handleCreatePost() {
    const images = Array.from(postAttachmentRef.current?.files ?? []);
    if (images.length === 0 && isBlankHtml(value)) {
      toast({ title: "Post can not be empty" });
      return;
    }

    toast({ title: "Post is uploading..." });
    createPost(
      {
        description: toSavedHtml(value),
        type: isPremium ? "premium" : "regular",
        category,
        images,
      },
      {
        onSuccess: () => {
          setValue("");
          if (postAttachmentRef.current) {
            postAttachmentRef.current.value = "";
          }
        },
      }
    );
  }

  return (
    <>
      <ReactQuill
        value={value}
        onChange={setValue}
        placeholder="Share a tip or a story about your pet"
      />
      <div>
        <input
          ref={postAttachmentRef}
          multiple
          type="file"
          accept={IMAGE_TYPES}
          aria-label="Post images"
          className={fileInputStyle}
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Select
            value={category}
            onValueChange={setCategory}
          >
            <SelectTrigger aria-label="Category" className="h-9 w-24">
              <SelectValue placeholder="Theme" />
            </SelectTrigger>
            <SelectContent color="green">
              <SelectItem value="story">Story</SelectItem>
              <SelectItem value="tip">Tips</SelectItem>
            </SelectContent>
          </Select>

          <Checkbox
            checked={isPremium}
            onCheckedChange={(checked) => setIsPremium(checked === true)}
            id="premium"
          />
          <label
            htmlFor="premium"
            className="py-2 text-sm leading-none text-muted peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Premium
          </label>
        </div>

        <Button
          onClick={handleCreatePost}
          disabled={isPending}
        >
          Post
        </Button>
      </div>
    </>
  );
};

export default PostEditor;
