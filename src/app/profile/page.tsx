import Myposts from "@/components/page/profile/Myposts";
import UserInfo from "@/components/page/profile/UserInfo";

export default async function page() {
  return (
    <main className="post__items mx-auto max-w-[632px] px-3 py-6 sm:px-4">
      <UserInfo />
      <Myposts />
    </main>
  );
}
