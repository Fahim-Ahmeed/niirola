import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import AccountPageContent from "@/features/auth/components/AccountPageContent";

export default function AccountPage() {
  return (
    <ProtectedRoute>
      <AccountPageContent />
    </ProtectedRoute>
  );
}
