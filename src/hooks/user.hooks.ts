import {
  followUser,
  getCurrentUserProfile,
  TFollow,
  unfollowUser,
  updateProfile,
} from "@/services/userService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import { AuthContext } from "@/provider/AuthProvider";
import { unwrap } from "@/lib/apiResult";
import { uploadImages } from "@/lib/uploadImages";
import { toast } from "./use-toast";

export const useGetMyProfile = () => {
  const { user } = useContext(AuthContext);
  return useQuery({
    queryKey: ["get_my_profile"],
    queryFn: async () => await getCurrentUserProfile(),
    enabled: !!user,
  });
};

export interface TUserProfile {
  name: string;
  phone: string;
  address: string;
  profile_picture: string;
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, Partial<TUserProfile> & { picture?: File }>({
    mutationKey: ["UPDATE_PROFILE"],
    mutationFn: async ({ picture, ...profile }) => {
      if (picture) {
        [profile.profile_picture] = await uploadImages([picture]);
      }
      return unwrap(await updateProfile(profile));
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get_my_profile"] });
      toast({ title: "profile update success" });
    },
    onError: (error) => {
      toast({ title: "profile update error", description: error.message });
    },
  });
};

export const useFollowUser = (userId: string) => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, TFollow>({
    mutationKey: ["user_follow"],
    mutationFn: async (payload) => unwrap(await followUser(userId, payload)),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["get_my_profile"] });
      toast({ title: "following success" });      
    },
    onError: (error) => {
      toast({ title: "following error", description: error.message });
    },
  });
};

export const useUnFollowUser = (userId: string) => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, TFollow>({
    mutationKey: ["user_unfollow"],
    mutationFn: async (payload) => unwrap(await unfollowUser(userId, payload)),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["get_my_profile"] });
      toast({ title: "unfollow success" });     
    },
    onError: (error) => {
      toast({ title: "unfollow error", description: error.message });
    },
  });
};
