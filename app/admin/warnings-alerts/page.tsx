import { AdminHeader } from "@/components/admin/admin-header"
import { WarningsAlertsTab } from "@/components/admin/warnings-alerts-tab"

export default function WarningsAlertsPage() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Warnings & Alerts" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-none">
          <WarningsAlertsTab />
        </div>
      </main>
    </div>
  )
} 