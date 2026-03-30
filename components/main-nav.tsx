import Link from "next/link"
import { TooltipDemo } from "@/components/ui/tooltip-demo"

export function MainNav() {
  return (
    <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
      <TooltipDemo>
        <span className="text-sm font-medium text-gray-700 transition-colors hover:text-[#00203b] focus:text-[#00203b]">
          About Us
        </span>
      </TooltipDemo>
      <TooltipDemo>
        <span className="text-sm font-medium text-gray-700 transition-colors hover:text-[#00203b] focus:text-[#00203b]">
          Find a Lawyer
        </span>
      </TooltipDemo>
      <TooltipDemo>
        <span className="text-sm font-medium text-gray-700 transition-colors hover:text-[#00203b] focus:text-[#00203b]">
          Resources
        </span>
      </TooltipDemo>
      <TooltipDemo>
        <span className="text-sm font-medium text-gray-700 transition-colors hover:text-[#00203b] focus:text-[#00203b]">
          Get Involved
        </span>
      </TooltipDemo>
    </nav>
  )
}
