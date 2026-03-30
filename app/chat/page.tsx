import { MainNav } from "@/components/main-nav"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChatInterface } from "@/components/chat-interface"
import { TooltipDemo } from "@/components/ui/tooltip-demo"
import { UserCog, MessageSquare } from "lucide-react"

export default function ChatPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-24 md:h-28 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Global Nonprofits Guide Logo"
                  width={200}
                  height={60}
                  className="h-16 w-auto"
                  priority
                />
              </Link>
            </div>
            
            <div className="hidden lg:flex items-center">
              <MainNav />
            </div>
            
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/chat" className="hidden sm:block">
                <Button variant="outline" size="sm" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white transition-all duration-300">
                  <MessageSquare className="mr-2 h-4 w-4" /> 
                  <span className="hidden md:inline">Chat with AI</span>
                  <span className="md:hidden">Chat</span>
                </Button>
              </Link>
              <TooltipDemo>
                <Button size="sm" className="bg-[#00203b] text-white hover:bg-[#003b6f] transition-all duration-300">
                  <span className="hidden sm:inline">ACCESS THE GUIDE</span>
                  <span className="sm:hidden">GUIDE</span>
                </Button>
              </TooltipDemo>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm" className="hover:bg-gray-100 transition-all duration-300">
                  <UserCog className="h-4 w-4" />
                  <span className="sr-only">Admin Login</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>
      
      <ChatInterface />
    </main>
  )
}
