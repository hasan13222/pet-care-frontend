import { axiosSecure } from "@/lib/axiosInstance";
import { throwOrLogin } from "@/lib/endedSession";
import { getAllUsers } from "@/services/userService";
import FollowUser from "@/components/page/explore/FollowUser";
import VisitUserProfile from "@/components/page/explore/VisitUserProfile";
import Avatar from "@/components/shared/Avatar";
import moment from "moment";

type TExploreUsers = {
    /** Show only the first users. */
    limit?: number;
    heading?: "h1" | "h2";
};

export default async function ExploreUsers({ limit, heading: Heading = "h2" }: TExploreUsers) {
    const { data: user } = await axiosSecure.get("/api/users/me").catch(throwOrLogin);
    const userFollowing = user?.data?.following?.map((item: any) => item._id);
    const alluser = await getAllUsers();
    const users = alluser?.data
        ?.filter((item: any) => !userFollowing.includes(item._id) && user?.data?._id !== item._id)
        .slice(0, limit);
    return (
        <div className="explore__users">
            <Heading className="mb-2 text-lg font-semibold">You May Follow</Heading>
            {users?.length === 0 && <p className="text-sm text-muted">No Available Users to follow</p>}
            <ul className="divide-y divide-line">
                {users?.map((item: any) => (
                    <li key={item._id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Avatar src={item.profile_picture} size={36} />
                            <div className="min-w-0 break-words">
                                <VisitUserProfile userName={item.name} userId={item._id} />
                                <p className="text-xs text-muted">
                                    joined on {moment(item.createdAt).format("Do MMM, YYYY")}
                                </p>
                            </div>
                        </div>
                        <FollowUser userId={item._id} userName={item.name} />
                    </li>
                ))}
            </ul>
        </div>
    )
}
