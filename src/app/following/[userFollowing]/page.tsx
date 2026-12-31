import { getUserProfile } from "@/services/userService";
import UserList from "@/components/page/profile/UserList";

export default async function page({ params }: { params: Promise<{ userFollowing: string }> }) {
  const { userFollowing } = await params;
  const { data: user } = await getUserProfile(userFollowing);
  return (
    <UserList
      title={`${user?.name} is following`}
      emptyText={`${user?.name} is not following anyone`}
      users={user?.following}
    />
  );
}
