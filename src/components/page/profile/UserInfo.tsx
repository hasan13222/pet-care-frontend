import ProfileEditComp from "@/components/page/profile/ProfileEditComp";
import ProfileHeader from "@/components/page/profile/ProfileHeader";
import CreatePostCard from "@/components/shared/CreatePostCard";
import { axiosSecure } from "@/lib/axiosInstance";
import { throwOrLogin } from "@/lib/endedSession";
import { profileText } from "@/lib/text";
import { getUserFollowers } from "@/services/userService";

const UserInfo = async () => {
  const { data: user } = await axiosSecure.get("/api/users/me").catch(throwOrLogin);
  const followers = await getUserFollowers(user?.data?._id);
  const details = [user?.data?.phone, user?.data?.address].map(profileText).filter(Boolean);
  return (
    <>
      <ProfileHeader
        user={user?.data}
        followersCount={followers?.data?.length}
        followingHref="/following"
        followersHref="/followers"
        action={<ProfileEditComp userInfo={user?.data} />}
      >
        {details.map((text, index) => (
          <p key={index} className="break-words text-sm text-muted">{text}</p>
        ))}
      </ProfileHeader>
      <CreatePostCard />
    </>
  );
};

export default UserInfo;
