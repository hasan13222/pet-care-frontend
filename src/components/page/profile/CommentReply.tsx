"use client"
import EditorDialog from "@/components/shared/EditorDialog";
import ReactHTMLParser from "html-react-parser";
import Avatar from "@/components/shared/Avatar";
import { useGetMyProfile } from "@/hooks/user.hooks";
import { useInteractPost } from "@/hooks/post.hooks";
import { formatDateTime } from "@/lib/text";

export default function CommentReply({ reply, postId, commentId }: any) {
    const { data: userData } = useGetMyProfile();

    const { mutate: interactPost, isPending } = useInteractPost(postId);

    const handleDeleteReply = (newInteraction: any) => {
        interactPost({
            postBody: newInteraction,
            query: { updateReply: "delete" },
        });
    };

    return (
        <div className="comment_single my-3">
            <div className="comment_header">
                <div className="user flex items-start gap-2">
                    <Avatar src={reply?.userId?.profile_picture} size={32} />
                    <div className="user_details min-w-0 bg-background rounded-md flex-1 py-2 px-3">
                        <h4 className="text-sm font-medium">
                            {reply?.userId?.name || "Anonymous"} <span className="text-xs font-normal text-muted">{formatDateTime(reply?.createdAt)}</span>
                        </h4>

                        <div className="comment_body rich-text text-sm">
                            {ReactHTMLParser(reply?.reply)}
                        </div>
                        {reply?.userId?._id === userData?.data._id && (
                            <div className="comment_footer flex gap-4">
                                <EditorDialog
                                    trigger={
                                        <button className="min-h-7 min-w-7 rounded text-left text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                            Edit
                                        </button>
                                    }
                                    title="Edit reply"
                                    submitLabel="Update"
                                    initialValue={reply?.reply}
                                    isPending={isPending}
                                    onSubmit={(text, close) =>
                                        interactPost(
                                            {
                                                postBody: { replies: { reply: text, _id: reply?._id, commentId } } as any,
                                                query: { updateReply: "edit" },
                                            },
                                            { onSuccess: close }
                                        )
                                    }
                                />
                                <button
                                    onClick={() =>
                                        handleDeleteReply({
                                            replies: {
                                                _id: reply?._id,
                                            },
                                        })
                                    }
                                    className="min-h-7 min-w-7 rounded text-left text-xs font-medium text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    )
}
