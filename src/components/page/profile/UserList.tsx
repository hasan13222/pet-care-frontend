import Link from "next/link";
import FollowUser from "@/components/page/explore/FollowUser";
import Avatar from "@/components/shared/Avatar";

type TUserList = {
  title: string;
  emptyText: string;
  users?: { name: string; profile_picture: string; _id: string }[];
  canFollow?: boolean;
};

/** The followers of a user, or the users they follow. */
const UserList = ({ title, emptyText, users, canFollow = true }: TUserList) => (
  <main className="mx-auto max-w-[600px] px-3 py-6 sm:px-4">
    <div className="rounded-lg border border-line bg-white p-5">
      <h1 className="mb-2 break-words text-xl font-semibold">{title}</h1>
      {users?.length === 0 && <p className="text-muted">{emptyText}</p>}
      <ul className="divide-y divide-line">
        {users?.map((item) => (
          <li key={item._id} className="flex items-center justify-between gap-3 py-3">
            <Link
              className="flex min-w-0 items-center gap-3 rounded font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={`/profile/${item._id}`}
            >
              <Avatar src={item.profile_picture} size={40} />
              <span className="min-w-0 break-words">{item.name}</span>
            </Link>
            {canFollow && <FollowUser userId={item._id} userName={item.name} />}
          </li>
        ))}
      </ul>
    </div>
  </main>
);

export default UserList;
