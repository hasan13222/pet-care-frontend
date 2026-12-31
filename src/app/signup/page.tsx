import { SignupForm } from "@/components/form/SignupForm";
import AuthLayout from "@/components/shared/AuthLayout";

const page = () => (
  <AuthLayout title="Create your account">
    <SignupForm />
  </AuthLayout>
);

export default page;
