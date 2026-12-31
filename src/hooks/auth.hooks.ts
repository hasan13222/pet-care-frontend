import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { changeUserPassword, forgetUserPassword, loginUser, logout, resetUserPassword, signupUser, TChangePassword, TForgetPassword, TLoginData, TResetPassword, TSignupData } from "@/services/authService";
import { unwrap } from "@/lib/apiResult";
import { toImageForm } from "@/lib/imageFile";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { AuthContext } from "@/provider/AuthProvider";


export const useUserLogin = () => {
  const {setUser} = useContext(AuthContext);
  const router = useRouter();
  return useMutation<any, Error, TLoginData>({
    mutationKey: ["USER_LOGIN"],
    mutationFn: async (userData) => unwrap(await loginUser(userData)),
    onSuccess: (data) => {
      toast({ title: "Login success" });
      setUser({...data.data});
      router.push('/');
    },
    onError: (error) => {
      toast({ title: "Login error", description: error.message });
    },
  });
};

export const useUserLogout = () => {
  const { setUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation<void, Error, void>({
    mutationKey: ["USER_LOGOUT"],
    mutationFn: async () => await logout(),
    onSuccess: () => {
      setUser(null);
      // The next person to log in must not see this account's data.
      queryClient.removeQueries();
      router.push("/login");
    },
    onError: (error) => {
      toast({ title: "Logout error", description: error.message });
    },
  });
};

export const useUserSignup = () => {
  return useMutation<any, Error, TSignupData & { picture?: File }>({
    mutationKey: ["USER_SIGNUP"],
    mutationFn: async ({ picture, ...userData }) =>
      unwrap(await signupUser(userData, picture && toImageForm(picture))),
    onSuccess: (data) => {
      toast({
        title: "signup success",
        description: data.pictureFailed
          ? "Your picture could not be uploaded. You can add it on your profile."
          : undefined,
      });
    },
    onError: (error) => {
      toast({ title: "signup error", description: error.message });
    },
  });
};


export const useUserChangePassword = () => {
  const router = useRouter();
  return useMutation<any, Error, TChangePassword>({
    mutationKey: ["USER_CHANGE_PASSWORD"],
    mutationFn: async (payload) => unwrap(await changeUserPassword(payload)),
    onSuccess: () => {
      router.push('/');
      toast({ title: "change password success" });
    },
    onError: (error) => {
      toast({ title: "change password error", description: error.message });
    },
  });
}

export const useUserResetPassword = () => {
  const router = useRouter();
  return useMutation<any, Error, TResetPassword>({
    mutationKey: ["USER_RESET_PASSWORD"],
    mutationFn: async (payload) => unwrap(await resetUserPassword(payload)),
    onSuccess: () => {
      router.push('/login');
      toast({ title: "reset password success" });
    },
    onError: (error) => {
      toast({ title: "reset password error", description: error.message });
    },
  });
}

export const useUserForgetPassword = () => {
  return useMutation<any, Error, TForgetPassword>({
    mutationKey: ["USER_FORGET_PASSWORD"],
    mutationFn: async (payload) => unwrap(await forgetUserPassword(payload)),
    onSuccess: () => {
      toast({ title: "Link sent to your email. Please check your email." });
    },
    onError: (error) => {
      toast({ title: "forget password error", description: error.message });
    },
  });
}