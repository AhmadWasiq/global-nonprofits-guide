import { MainNav } from "@/components/main-nav"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CompareForm } from "@/components/compare-form"

export default function ComparePage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.png"
              alt="Global Nonprofits Guide Logo"
              width={200}
              height={60}
              className="h-auto w-auto"
            />
          </Link>
        </div>
        <MainNav />
        <div className="flex items-center gap-4">
          <Link href="/guide">
            <Button className="bg-[#00203b] text-white hover:bg-[#003b6f]">ACCESS THE GUIDE</Button>
          </Link>
        </div>
      </header>
      <section className="flex-1 bg-[#fefefe] py-8">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#00203b] mb-4">Compare</h1>
            <p className="text-gray-700">
              Compare nonprofit laws across different locations. Select multiple countries to see a side-by-side
              comparison of legal requirements.
            </p>
          </div>
          <CompareForm />
        </div>
      </section>
    </main>
  )
}
