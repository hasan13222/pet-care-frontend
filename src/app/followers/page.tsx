import { axiosSecure } from "@/lib/axiosInstance";
import { throwOrLogin } from "@/lib/endedSession";
import { getUserFollowers } from "@/services/userService";
import UserList from "@/components/page/profile/UserList";

export default async function page() {
  const { data: user } = await axiosSecure.get("/api/users/me").catch(throwOrLogin);
  const followers = await getUserFollowers(user?.data?._id);
  return (
    <UserList
      title="Your Followers"
      emptyText="You have no followers"
      users={followers?.data}
      canFollow={false}
    />
  );
}
