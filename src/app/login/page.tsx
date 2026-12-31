import { LoginForm } from "@/components/form/LoginForm";
import AuthLayout from "@/components/shared/AuthLayout";

const page = () => (
  <AuthLayout title="Login to PTC">
    <LoginForm />
  </AuthLayout>
);

export default page;
