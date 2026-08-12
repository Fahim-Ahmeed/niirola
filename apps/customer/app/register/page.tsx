import AuthLayout from "@/features/auth/components/AuthLayout";
import RegisterForm from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      description="Join Niirola and make your beauty journey more personal."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
