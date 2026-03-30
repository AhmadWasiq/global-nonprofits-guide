"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, Database, AlertTriangle, MessageSquare, FileText, Settings, LogOut, Globe, Menu, ChevronLeft } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/lib/auth/auth-context"
import { useRouter } from "next/navigation"

export function AdminSidebar() {
  const { signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const { state, toggleSidebar } = useSidebar()
  
  // Determine active item based on current pathname
  const getActiveItem = () => {
    if (pathname === "/admin") return "dashboard"
    if (pathname === "/admin/content-management") return "content-management"
    if (pathname === "/admin/warnings-alerts") return "warnings-alerts"
    if (pathname === "/admin/user-feedback") return "user-feedback"
    if (pathname === "/admin/reports") return "reports"
    if (pathname === "/admin/settings") return "settings"
    return "dashboard"
  }
  
  const activeItem = getActiveItem()

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3, href: "/admin" },
    { id: "content-management", label: "Content Management", icon: Database, href: "/admin/content-management" },
    { id: "warnings-alerts", label: "Warnings & Alerts", icon: AlertTriangle, href: "/admin/warnings-alerts" },
    { id: "user-feedback", label: "User Feedback", icon: MessageSquare, href: "/admin/user-feedback" },
    { id: "reports", label: "Reports", icon: FileText, href: "/admin/reports" },
    { id: "settings", label: "Settings", icon: Settings, href: "/admin/settings" },
  ]

  const handleLogout = async () => {
    await signOut()
    router.push("/")
  }

  return (
    <Sidebar collapsible="icon" className="shadow-lg border-r">
      <SidebarHeader className="border-b text-white bg-[#00203b] shadow-md">
        {state === "collapsed" ? (
          // Collapsed header - just toggle button
          <div className="flex items-center justify-center p-4">
            <button
              onClick={toggleSidebar}
              className="h-8 w-8 rounded hover:bg-white/10 flex items-center justify-center transition-all duration-300 ease-in-out"
              title="Expand sidebar"
            >
              <Menu className="h-5 w-5 transition-all duration-300 ease-in-out" />
            </button>
          </div>
        ) : (
          // Expanded header - text and toggle
          <div className="flex items-center justify-between p-4">
            <Link href="/admin" className="flex items-center">
              <span className="font-bold text-xl">
                GNG Admin
              </span>
            </Link>
            <button
              onClick={toggleSidebar}
              className="h-8 w-8 rounded hover:bg-white/10 flex items-center justify-center transition-all duration-300 ease-in-out"
              title="Collapse sidebar"
            >
              <ChevronLeft className="h-5 w-5 transition-all duration-300 ease-in-out" />
            </button>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="bg-white shadow-inner">
        <SidebarMenu className={state === "collapsed" ? "p-3 space-y-4" : "p-2"}>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.id}>
              <Link href={item.href} passHref legacyBehavior>
                <SidebarMenuButton 
                  asChild 
                  isActive={activeItem === item.id}
                  className={`w-full hover:bg-opacity-5 data-[active=true]:text-white hover:bg-[#00203b] data-[active=true]:bg-[#00203b] ${
                    state === "collapsed" 
                      ? "h-12 justify-center px-0" 
                      : "h-14 justify-start px-4"
                  }`}
                  tooltip={state === "collapsed" ? item.label : undefined}
                >
                                <a className={`flex items-center transition-all duration-300 ease-in-out ${state === "collapsed" ? "justify-center" : "gap-4"}`}>
                <item.icon className="h-6 w-6 shrink-0 transition-all duration-300 ease-in-out" />
                {state !== "collapsed" && (
                  <span className="font-medium text-base transition-all duration-300 ease-in-out">{item.label}</span>
                )}
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t bg-white shadow-inner">
        <SidebarMenu className={state === "collapsed" ? "p-3" : "p-2"}>
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              className={`hover:bg-red-50 text-red-600 hover:text-red-700 ${
                state === "collapsed" 
                  ? "h-12 justify-center px-0" 
                  : "h-14 justify-start px-4"
              }`}
              onClick={handleLogout}
              tooltip={state === "collapsed" ? "Exit Admin" : undefined}
            >
              <button className={`flex items-center w-full transition-all duration-300 ease-in-out ${state === "collapsed" ? "justify-center" : "gap-4"}`}>
                <LogOut className="h-6 w-6 shrink-0 transition-all duration-300 ease-in-out" />
                {state !== "collapsed" && (
                  <span className="font-medium text-base transition-all duration-300 ease-in-out">
                    Exit Admin
                  </span>
                )}
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
