import { getPostsSummary } from "@/services/postService";

export default async function PostSummary() {
    const summary = (await getPostsSummary())?.data;
    const rows = [
        ["Total Posts", summary?.posts],
        ["Premium", summary?.premiumPosts],
        ["Regular", summary?.posts - summary?.premiumPosts],
        ["Tips", summary?.tips],
        ["Stories", summary?.posts - summary?.tips],
    ];
    return (
        <dl className="divide-y divide-line text-sm">
            {rows.map(([label, count]) => (
                <div key={label} className="flex items-center justify-between py-2">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold tabular-nums">{count}</dd>
                </div>
            ))}
        </dl>
    )
}
