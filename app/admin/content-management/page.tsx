import { AdminHeader } from "@/components/admin/admin-header"
import { ContentManagementTab } from "@/components/admin/content-management-tab"

export default function ContentManagementPage() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Content Management" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-none">
          <ContentManagementTab />
        </div>
      </main>
    </div>
  )
} 