import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface GuideCardProps {
  title: string
  description: string
  href: string
}

export function GuideCard({ title, description, href }: GuideCardProps) {
  return (
    <Card className="bg-white text-[#00203b] border-none shadow-lg hover:shadow-xl transition-shadow duration-300 h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl md:text-2xl font-bold text-center">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow pb-6">
        <p className="text-gray-700 text-center leading-relaxed">{description}</p>
      </CardContent>
      <CardFooter className="pt-0 justify-center">
        <Link href={href} className="w-full">
          <Button 
            variant="outline" 
            size="lg"
            className="w-full border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white transition-colors duration-200"
          >
            START HERE
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
