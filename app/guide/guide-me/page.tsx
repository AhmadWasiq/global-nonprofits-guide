import { MainNav } from "@/components/main-nav"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChatInterface } from "@/components/chat-interface"
import { UserCog, MessageSquare } from "lucide-react"

export default function GuideMePage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-16 md:h-20 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Global Nonprofits Guide Logo"
                  width={180}
                  height={54}
                  className="h-12 w-auto"
                  priority
                />
              </Link>
            </div>
            
            <div className="hidden lg:flex items-center">
              <MainNav />
            </div>
            
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/chat" className="hidden sm:block">
                <Button variant="outline" size="sm" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white">
                  <MessageSquare className="mr-2 h-4 w-4" /> 
                  <span className="hidden md:inline">Chat with AI</span>
                  <span className="md:hidden">Chat</span>
                </Button>
              </Link>
              <Link href="/guide">
                <Button size="sm" className="bg-[#00203b] text-white hover:bg-[#003b6f]">
                  <span className="hidden sm:inline">ACCESS THE GUIDE</span>
                  <span className="sm:hidden">GUIDE</span>
                </Button>
              </Link>
                              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  <UserCog className="h-4 w-4" />
                  <span className="sr-only">Admin Login</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>
      
      <section className="flex-1 bg-[#fefefe] py-8">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#00203b] mb-4">Guide Me</h1>
            <p className="text-gray-700">
              Our AI-powered assistant will help you navigate the process of starting or relocating your nonprofit. Ask
              questions about legal requirements, compliance, or any other aspect of nonprofit management.
            </p>
          </div>
          <ChatInterface />
        </div>
      </section>
    </main>
  )
}
