import { AdminHeader } from "@/components/admin/admin-header"
import { UserFeedbackTab } from "@/components/admin/user-feedback-tab"

export default function UserFeedbackPage() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="User Feedback" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-none">
          <UserFeedbackTab />
        </div>
      </main>
    </div>
  )
} 