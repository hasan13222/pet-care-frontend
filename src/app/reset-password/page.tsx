"use client"
import { ResetPasswordForm } from "@/components/form/ResetPassword";
import AuthLayout from "@/components/shared/AuthLayout";
import { useSearchParams } from "next/navigation";

const Page = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  return (
    <AuthLayout title="Choose a new password">
      <ResetPasswordForm token={token} />
    </AuthLayout>
  );
};

export default Page;
