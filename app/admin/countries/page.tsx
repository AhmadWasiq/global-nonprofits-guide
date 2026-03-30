import { AdminHeader } from "@/components/admin/admin-header"
import { CountriesTable } from "@/components/admin/countries-table"

export default function CountriesPage() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Countries Management" />
      <main className="flex-1 p-6 w-full max-w-none">
        <div className="w-full">
        <CountriesTable />
        </div>
      </main>
    </div>
  )
}
