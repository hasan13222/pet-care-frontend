import { axiosSecure } from "@/lib/axiosInstance";
import { throwOrLogin } from "@/lib/endedSession";
import UserList from "@/components/page/profile/UserList";

export default async function page() {
  const { data: user } = await axiosSecure.get("/api/users/me").catch(throwOrLogin);
  return (
    <UserList
      title="You are following"
      emptyText="You are not following anyone"
      users={user?.data?.following}
    />
  );
}
