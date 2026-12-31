"use client"
import EditorDialog from "@/components/shared/EditorDialog";
import ReactHTMLParser from "html-react-parser";
import Image from "next/image";
import avatar from "@/assets/images/man.png"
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
        <div className="comment_single border-b my-2">
            <div className="comment_header">
                <div className="user flex items-start gap-2">
                    <Image
                        className="rounded-full border-2 border-secondary cursor-pointer"
                        src={reply?.userId?.profile_picture || avatar}
                        width={35}
                        height={35}
                        alt="profile picture"
                    />
                    <div className="user_details bg-gray-400/10 rounded-md flex-1 mb-2 py-2 px-3">
                        <h3 className="text-sm font-medium">
                            {reply?.userId?.name || "Anonymous"} <span className="font-normal text-[10px]">{formatDateTime(reply?.createdAt)}</span>
                        </h3>

                        <div className="comment_body text-sm">
                            {ReactHTMLParser(reply?.reply)}
                        </div>
                        {reply?.userId?._id === userData?.data._id && (
                            <div className="comment_footer flex gap-2">
                                <EditorDialog
                                    trigger={
                                        <button className="text-sm text-orange-300 hover:text-gray-800">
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
                                    className="text-sm border-l pl-2 text-red-400 hover:text-gray-800"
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
