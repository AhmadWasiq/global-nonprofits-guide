"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminHeader } from "@/components/admin/admin-header"
import { DashboardStats } from "@/components/admin/dashboard-stats"
import { RecentQueries } from "@/components/admin/recent-queries"
import { PopularTopics } from "@/components/admin/popular-topics"

export default function AdminDashboard() {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Dashboard" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-none">
          <DashboardStats />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-4 sm:mt-6 w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Recent Queries</CardTitle>
                <CardDescription>Latest user interactions with the AI assistant</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentQueries />
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader>
                <CardTitle>Popular Topics</CardTitle>
                <CardDescription>Most frequently requested information</CardDescription>
              </CardHeader>
              <CardContent>
                <PopularTopics />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
