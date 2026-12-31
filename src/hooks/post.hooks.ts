import {
  confirmPaymentPost,
  createPost,
  deletePost,
  getAllPosts,
  interactPost,
  paymentPost,
  TPost,
  updatePost,
} from "@/services/postService";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { unwrap } from "@/lib/apiResult";
import { uploadImages } from "@/lib/uploadImages";

const PAGE_SIZE = 10;

/** The feed, one page at a time. Each page is an array of posts. */
export const useGetAllPosts = () => {
  return useInfiniteQuery({
    queryKey: ["get_all_posts"],
    queryFn: async ({ pageParam }): Promise<any[]> =>
      unwrap(await getAllPosts({ limit: PAGE_SIZE, before: pageParam })).data,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length < PAGE_SIZE ? undefined : lastPage[PAGE_SIZE - 1]._id,
  });
};

type TNewPost = Omit<TPost, "image_attachments"> & { images: File[] };

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, TNewPost>({
    mutationKey: ["CREATE_POST"],
    mutationFn: async ({ images, ...post }) => {
      const image_attachments = await uploadImages(images);
      return unwrap(await createPost({ ...post, image_attachments }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get_all_posts"] });
      toast({ title: "post creation success" });
    },
    onError: (error) => {
      toast({ title: "post creation error", description: error.message });
    },
  });
};

// interface UpdatePost {
//   id: string;
//   body: Partial<TPost>
// }

export const useUpdatePost = (postId: string) => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, Partial<TPost>>({
    mutationKey: ["UPDATE_POST"],
    mutationFn: async (payload) => unwrap(await updatePost(postId, payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get_all_posts"] });
      toast({ title: "post update success" });
    },
    onError: (error) => {
      toast({ title: "post update error", description: error.message });
    },
  });
};

/** `chargeCard` pays with Stripe in the browser and throws if that fails. */
export const usePaymentPost = (
  postId: string,
  chargeCard: (clientSecret: string) => Promise<void>
) => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationKey: ["PAYMENT_POST"],
    mutationFn: async () => {
      const { data } = await paymentPost(postId).catch(() => {
        throw new Error("The payment could not be started. Please try again.");
      });
      // Set when an earlier payment went through but was never confirmed.
      if (data.hasAccess) {
        return;
      }
      await chargeCard(data.clientSecret);
      await confirmPaymentPost(postId).catch(() => {
        throw new Error(
          "You have paid, but the post is not unlocked yet. Press Pay again: you will not be charged twice."
        );
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get_all_posts"] });
      toast({ title: "post payment success" });
    },
    onError: (error) => {
      toast({ title: "post payment error", description: error.message });
    },
  });
};

interface TInteractPost {
  query: any;
  postBody: Partial<TPost>;
}
export const useInteractPost = (postId: string) => {
  const queryclient = useQueryClient();
  return useMutation<any, Error, TInteractPost>({
    mutationKey: ["INTERACT_POST"],
    mutationFn: async (payload) =>
      unwrap(await interactPost(postId, payload.postBody, payload.query)),
    onSuccess: () => {
      queryclient.invalidateQueries({ queryKey: ["get_all_posts"] });
      // toast({ title: "post interact success" });
    },
    onError: (error) => {
      toast({ title: "Something went wrong.", description: error.message });
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationKey: ["DELETE_POST"],
    mutationFn: async (postId) => unwrap(await deletePost(postId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get_all_posts"] });
      toast({ title: "post delete success" });
    },
    onError: (error) => {
      toast({ title: "post delete error", description: error.message });
    },
  });
};
