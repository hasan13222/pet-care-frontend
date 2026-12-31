import Posts from "@/components/shared/Posts";
import CreatePostCard from "@/components/shared/CreatePostCard";
import ExploreUsers from "@/components/page/explore/ExploreUsers";
import Link from "next/link";
import PostSummary from "@/components/page/home/PostSummary";

const sidebar = "sticky top-[89px] hidden rounded-lg border border-line bg-white p-4 lg:block";

export default function Home() {
  return (
    <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,600px)] items-start justify-center gap-6 px-3 py-6 sm:px-4 lg:grid-cols-[280px_minmax(0,600px)_170px] lg:justify-between">
      <h1 className="sr-only">Home</h1>
      <aside aria-label="Users to follow" className={sidebar}>
        <ExploreUsers limit={5} />
        <Link
          className="mt-2 inline-block py-1 text-sm font-medium text-primary hover:underline"
          href="/explore"
        >
          Explore All To Get Connected
        </Link>
      </aside>
      <div className="post__items min-w-0">
        <CreatePostCard />
        <Posts />
      </div>
      <aside aria-label="Post numbers" className={sidebar}>
        <PostSummary />
      </aside>
    </main>
  );
}
