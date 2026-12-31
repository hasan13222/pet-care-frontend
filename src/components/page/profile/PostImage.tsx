"use client";
import Image from "next/image";
import { cn } from "@/lib/utils";

const PostImage = ({ postImages }: { postImages?: string[] }) => {
  if (!postImages?.length) {
    return null;
  }
  const isSingle = postImages.length === 1;
  return (
    <div className={cn("images mt-3 grid gap-2", !isSingle && "grid-cols-2")}>
      {postImages.map((item, index) => (
        <Image
          key={index}
          className={cn(
            "w-full rounded-md bg-primary-soft object-cover",
            isSingle ? "max-h-[420px]" : "h-44 sm:h-56",
            // An odd number of pictures would leave a hole in the grid.
            !isSingle && postImages.length % 2 === 1 && index === 0 && "col-span-2"
          )}
          src={item}
          width={600}
          height={400}
          sizes="(min-width: 640px) 600px, 100vw"
          alt="post attachment"
        />
      ))}
    </div>
  );
};

export default PostImage;
