"use client"

import { Button } from "@/components/ui/button"
import { Bell, Info } from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"

interface AdminHeaderProps {
  title: string
}

export function AdminHeader({ title }: AdminHeaderProps) {
  const { user } = useAuth()

  return (
    <header className="border-b w-full bg-white">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 w-full max-w-none">
        <h1 className="text-xl sm:text-2xl font-bold truncate">{title}</h1>
        <div className="flex items-center gap-2 sm:gap-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Info className="h-3 w-3" />
                  <span className="sr-only">Information</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p>This admin panel displays mock data for demo purposes. Only the Reports section contains real, functional data.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button variant="outline" size="icon" className="h-8 w-8">
            <Bell className="h-3 w-3" />
            <span className="sr-only">Notifications</span>
          </Button>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full flex items-center justify-center text-white bg-[#00203b] text-xs sm:text-sm">
              A
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium">
                Admin User
              </p>
              <p className="text-xs text-gray-500">
                {user?.email || 'admin@globalnonprofitsguide.org'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
