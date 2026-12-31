import { getUserFollowers, getUserProfile } from "@/services/userService";
import UserList from "@/components/page/profile/UserList";

export default async function page({ params }: { params: Promise<{ userFollowers: string }> }) {
  const { userFollowers } = await params;
  const { data: user } = await getUserProfile(userFollowers);
  const followers = await getUserFollowers(user?._id);
  return (
    <UserList
      title={`${user?.name}'s Followers`}
      emptyText={`${user?.name} has no followers`}
      users={followers?.data}
    />
  );
}
