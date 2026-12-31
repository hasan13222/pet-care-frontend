import Image from "next/image";
import avatar from "@/assets/images/man.png";
import PostEditor from "@/components/form/PostEditor";
import Posts from "@/components/shared/Posts";
import ExploreUsers from "@/components/page/explore/ExploreUsers";
import Link from "next/link";
import PostSummary from "@/components/page/home/PostSummary";

export default function Home() {
  return (
    <div className="font-[family-name:var(--font-geist-sans)]">
      <main className="flex gap-8 justify-center lg:justify-between my-3 px-1 md:px-16 lg:px-8 xl:px-28">
        <div className="hidden lg:block">
          <div className="overflow-hidden max-h-[265px]">
            <ExploreUsers />
          </div>
          <div className="text-center">
            <Link className="text-sm text-primary underline" href="/explore">Explore All To Get Connected</Link>
          </div>

        </div>
        <div className="post__items lg:max-h-[calc(100vh-100px)] overflow-y-auto max-w-[600px]">
          <div className="create_post border rounded-md mb-4 p-4 flex gap-3 items-start">
            <Image
              className="rounded-full border-2 border-secondary cursor-pointer"
              src={avatar}
              width={40}
              height={40}
              alt="profile picture"
            />
            <div className="post_form flex flex-col gap-2 w-full">
              <PostEditor />
            </div>
          </div>
          <Posts />
        </div>

        <div className="hidden lg:block min-w-[130px]">
          <PostSummary/>
        </div>
      </main>
      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center"></footer>
    </div>
  );
}
