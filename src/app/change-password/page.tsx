import { ChangePasswordForm } from "@/components/form/ChangePassword";
import AuthLayout from "@/components/shared/AuthLayout";

const page = () => (
  <AuthLayout title="Change your password">
    <ChangePasswordForm />
  </AuthLayout>
);

export default page;
