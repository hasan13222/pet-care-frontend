"use client";
import { useRef, useState } from "react";
// import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { toast } from "@/hooks/use-toast";
import { useCreatePost } from "@/hooks/post.hooks";
import { IMAGE_TYPES } from "@/lib/imageFile";
import { isBlankHtml } from "@/lib/text";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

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
        description: value,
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
      <ReactQuill value={value} onChange={setValue} />
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Select
            value={category}
            onValueChange={setCategory}
          >
            <SelectTrigger className="h-[35px] text-gray-500">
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
            id="terms"
          />
          <label
            htmlFor="terms"
            className="text-sm text-gray-500 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Premium
          </label>
        </div>

        <Button
          onClick={handleCreatePost}
          disabled={isPending}
          size="sm"
          className="bg-primary"
          variant="default"
        >
          Post
        </Button>
      </div>
      <div>
        <input
          ref={postAttachmentRef}
          multiple
          type="file"
          accept={IMAGE_TYPES}
          aria-label="Post images"
          className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-violet-50 file:text-primary
                    hover:file:bg-violet-100"
        />
      </div>
    </>
  );
};

export default PostEditor;
