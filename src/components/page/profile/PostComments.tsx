"use client";
import Image from "next/image";
import ReactHTMLParser from "html-react-parser";
import avatar from "@/assets/images/man.png";
import EditorDialog from "@/components/shared/EditorDialog";
import { formatDateTime } from "@/lib/text";
import { useInteractPost } from "@/hooks/post.hooks";
import { useGetMyProfile } from "@/hooks/user.hooks";
import CommentReply from "./CommentReply";

const PostComments = ({ postInfo }: any) => {

  const { data: userData } = useGetMyProfile();

  const { mutate: interactPost, isPending } = useInteractPost(postInfo._id);

  const handleDeleteComment = (newInteraction: any) => {
    interactPost({
      postBody: newInteraction,
      query: { updateComment: "delete" },
    });
  };

  return (
    <>
      <div className="comments my-2">
        {postInfo.comments.length > 0 && <h2 className="text-base font-medium">Comments</h2>}
        {postInfo.comments.map((comment: any) => (
          <div key={comment._id} className="comment_single border-b my-2">
            <div className="comment_header">
              <div className="user flex items-start gap-2">
                <Image
                  className="rounded-full border-2 border-secondary cursor-pointer"
                  src={comment?.userId?.profile_picture || avatar}
                  width={35}
                  height={35}
                  alt="profile picture"
                />
                <div className="flex-1">
                  <div className="user_details bg-gray-400/10 rounded-md mb-2 py-2 px-3">
                    <h3 className="text-sm font-medium">
                      {comment.userId?.name || "Anonymous"} <span className="font-normal text-[10px]">{formatDateTime(comment.createdAt)}</span>
                    </h3>

                    <div className="comment_body text-sm">
                      {ReactHTMLParser(comment.comment)}
                    </div>

                    <div className="comment_footer flex gap-2">
                      <EditorDialog
                        trigger={
                          <button className="text-sm text-orange-300 hover:text-gray-800">
                            Reply
                          </button>
                        }
                        title="Write a reply"
                        submitLabel="Reply"
                        isPending={isPending}
                        onSubmit={(reply, close) =>
                          interactPost(
                            {
                              postBody: { replies: { reply, commentId: comment._id } } as any,
                              query: {},
                            },
                            { onSuccess: close }
                          )
                        }
                      />
                      {comment.userId?._id === userData?.data._id && (
                        <>
                          <EditorDialog
                            trigger={
                              <button className="text-sm border-l pl-2 text-orange-300 hover:text-gray-800">
                                Edit
                              </button>
                            }
                            title="Edit comment"
                            submitLabel="Update"
                            initialValue={comment.comment}
                            isPending={isPending}
                            onSubmit={(text, close) =>
                              interactPost(
                                {
                                  postBody: { comments: { comment: text, _id: comment._id } } as any,
                                  query: { updateComment: "edit" },
                                },
                                { onSuccess: close }
                              )
                            }
                          />
                          <button
                            onClick={() =>
                              handleDeleteComment({
                                comments: {
                                  _id: comment?._id,
                                },
                              })
                            }
                            className="text-sm border-l pl-2 text-red-400 hover:text-gray-800"
                          >
                            Delete
                          </button>
                        </>

                      )}
                    </div>
                  </div>
                  {postInfo?.replies?.filter((item: any) => comment?._id === item?.commentId).map((item: any, index: number) => (
                    <CommentReply key={item?._id ?? index} reply={item} postId={postInfo?._id} commentId={comment?._id} />
                  ))}
                </div>

              </div>
            </div>

          </div>
        ))}
      </div>
    </>
  );
};

export default PostComments;
