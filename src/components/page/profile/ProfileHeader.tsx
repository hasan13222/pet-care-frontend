import { ReactNode } from "react";
import Link from "next/link";
import Avatar from "@/components/shared/Avatar";

type TProfileHeader = {
  user: any;
  followersCount?: number;
  followingHref: string;
  followersHref: string;
  /** Shown next to the name. */
  action?: ReactNode;
  children?: ReactNode;
};

const countLink =
  "inline-flex min-h-9 items-center gap-1.5 rounded-md bg-primary-soft px-3 text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const ProfileHeader = ({
  user,
  followersCount,
  followingHref,
  followersHref,
  action,
  children,
}: TProfileHeader) => (
  <section className="user mb-5 flex items-center gap-4 rounded-lg border border-line bg-white p-4 sm:gap-6 sm:p-6">
    <Avatar src={user?.profile_picture} size={104} alt="profile picture" />
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1">
        <h1 className="min-w-0 break-words text-xl font-semibold">{user?.name}</h1>
        {action}
      </div>
      {children}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link className={`following ${countLink}`} href={followingHref}>
          Following <span className="font-semibold tabular-nums">{user?.following?.length}</span>
        </Link>
        <Link className={`followers ${countLink}`} href={followersHref}>
          Followers <span className="font-semibold tabular-nums">{followersCount}</span>
        </Link>
      </div>
    </div>
  </section>
);

export default ProfileHeader;
