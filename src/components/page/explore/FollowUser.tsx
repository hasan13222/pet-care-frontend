"use client"
import { Button } from "@/components/ui/button"
import { useFollowUser, useGetMyProfile, useUnFollowUser } from "@/hooks/user.hooks";
import { cn } from "@/lib/utils";

export default function FollowUser({ userId, userName }: { userId: string, userName: string }) {

    const { data: userData } = useGetMyProfile();
    const { mutate: follow, isPending: isFollowPending } = useFollowUser(userData?.data._id);
    const { mutate: unfollow, isPending: isUnfollowPending } = useUnFollowUser(userData?.data._id);

    const isUserFollowing = userData?.data.following.some(
        (item: any) => item._id === userId
    );
    const label = isUserFollowing ? "Unfollow" : "Follow";

    return (
        <Button
            onClick={() => (isUserFollowing ? unfollow : follow)({ following: userId })}
            disabled={isFollowPending || isUnfollowPending}
            size="sm"
            variant={isUserFollowing ? "outline" : "default"}
            aria-label={`${label} ${userName}`}
            // Until the profile has loaded, it is not known which label is right.
            className={cn("shrink-0", !userData && "invisible")}
        >
            {label}
        </Button>
    )
}
