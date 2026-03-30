"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminHeader } from "@/components/admin/admin-header"
import { Settings, Construction } from "lucide-react"

export default function AdminSettings() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Settings" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="w-full">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <Settings className="h-16 w-16 text-gray-400" />
                  <Construction className="h-8 w-8 text-orange-500 absolute -bottom-1 -right-1" />
                </div>
              </div>
              <CardTitle className="text-2xl">Settings</CardTitle>
              <CardDescription className="text-lg">
                Administrative Settings and Configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-12">
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    🚧 Page Not Implemented Yet
                  </h3>
                  <p className="text-blue-700">
                    This settings page has not been implemented yet for the demo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
} 