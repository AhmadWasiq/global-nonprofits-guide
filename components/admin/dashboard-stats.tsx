import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Globe, Building2, AlertTriangle, Users } from "lucide-react"

export function DashboardStats() {
  return (
    <Card className="mb-6 w-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-[#00203b]">SYSTEM STATUS</CardTitle>
        </CardHeader>
        <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm w-full">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#00203b]" />
            <span className="font-medium">45 Countries Active</span>
            <span className="text-muted-foreground">| 12 Pending Review</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#00203b]" />
            <span className="font-medium">156 Entities Active</span>
            <span className="text-muted-foreground">| 8 Inactive</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <span className="font-medium">23 Warnings Active</span>
            <span className="text-muted-foreground">| 5 Countries Missing</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#00203b]" />
            <span className="font-medium">8,721 Queries</span>
            <span className="text-muted-foreground">| +23% this week</span>
          </div>
        </div>
        </CardContent>
      </Card>
  )
}
