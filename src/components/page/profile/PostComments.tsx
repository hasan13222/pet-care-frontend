"use client";
import ReactHTMLParser from "html-react-parser";
import Avatar from "@/components/shared/Avatar";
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
      <div className="comments">
        {postInfo.comments.length > 0 && <h3 className="mt-3 text-sm font-semibold">Comments</h3>}
        {postInfo.comments.map((comment: any) => (
          <div key={comment._id} className="comment_single my-3">
            <div className="comment_header">
              <div className="user flex items-start gap-2">
                <Avatar src={comment?.userId?.profile_picture} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="user_details bg-background rounded-md mb-2 py-2 px-3">
                    <h4 className="text-sm font-medium">
                      {comment.userId?.name || "Anonymous"} <span className="text-xs font-normal text-muted">{formatDateTime(comment.createdAt)}</span>
                    </h4>

                    <div className="comment_body rich-text text-sm">
                      {ReactHTMLParser(comment.comment)}
                    </div>

                    <div className="comment_footer flex gap-4">
                      <EditorDialog
                        trigger={
                          <button className="min-h-7 min-w-7 rounded text-left text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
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
                              <button className="min-h-7 min-w-7 rounded text-left text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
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
                            className="min-h-7 min-w-7 rounded text-left text-xs font-medium text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
