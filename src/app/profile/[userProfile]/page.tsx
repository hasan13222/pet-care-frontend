import ProfileHeader from "@/components/page/profile/ProfileHeader";
import Userposts from "@/components/page/profile/UserPosts";
import { getUserFollowers, getUserProfile } from "@/services/userService";

export default async function page({ params }: { params: Promise<{ userProfile: string }> }) {
  const { userProfile } = await params;
  const { data: user } = await getUserProfile(userProfile);
  const followers = await getUserFollowers(user?._id);
  return (
    <main className="post__items mx-auto max-w-[632px] px-3 py-6 sm:px-4">
      <ProfileHeader
        user={user}
        followersCount={followers?.data?.length}
        followingHref={`/following/${user?._id}`}
        followersHref={`/followers/${user?._id}`}
      />
      <Userposts userId={userProfile} />
    </main>
  );
}
