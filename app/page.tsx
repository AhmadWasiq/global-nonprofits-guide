"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { MainNav } from "@/components/main-nav"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Globe, BookOpen, Users, MessageSquare, UserCog } from "lucide-react"
import { TooltipDemo } from "@/components/ui/tooltip-demo"

export default function Home() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)

  const testimonials = [
    {
      quote: "The Global Nonprofits Guide is an amazing and resourceful guide that every NGO willing to set up an organization should be able to refer to.",
      author: "Aurelie Dupont",
      title: "Accelerator Director, WeForest",
      image: "https://ext.same-assets.com/1950356194/142913517.jpeg"
    },
    {
      quote: "I have referred to the Global Nonprofits Guide on a few occasions and found it and the different tools very useful. Thank you for all of the work you are putting into this, which we and other international charities hugely appreciate.",
      author: "Roger Johnson",
      title: "Legal Counsel and Company Secretary, Princes Trust International",
      image: "https://ext.same-assets.com/1950356194/3179412255.jpeg"
    },
    {
      quote: "This is a very useful tool, we have used it at The Impact Facility to get an understanding of local laws and legal incorporation structures!",
      author: "Raluca Radu",
      title: "",
      image: "https://ext.same-assets.com/1950356194/3122394848.jpeg"
    }
  ]

  const pathways = [
    {
      title: "Guide Me",
      description: "If you don't know where to register, let us help you identify a suitable country",
      image: "https://ext.same-assets.com/1950356194/2151189272.png",
      alt: "Guide Me"
    },
    {
      title: "Review nonprofit law",
      description: "If you want to find information on a specific country, find it here",
      image: "https://ext.same-assets.com/1950356194/2535751319.png",
      alt: "Review nonprofit law"
    },
    {
      title: "Compare nonprofit laws",
      description: "If you need help with comparing laws in different countries, follow his path",
      image: "https://ext.same-assets.com/1950356194/3880557985.png",
      alt: "Compare nonprofit laws"
    }
  ]

  const partners = [
    {
      name: "ECNL",
      logo: "https://images.squarespace-cdn.com/content/v1/64872a4ca9f571449736bef3/9dbc5985-c3e3-4a35-8d97-36d95da28407/ECNL+S+logo+transparent+background.png",
      alt: "ECNL"
    },
    {
      name: "DLA Piper",
      logo: "https://images.squarespace-cdn.com/content/v1/64872a4ca9f571449736bef3/622dc0cf-d722-41b7-9138-4eb647b16f75/DLA_Piper_A4+US+Letter_Dark+Blue.png",
      alt: "DLA Piper"
    },
    {
      name: "PILnet",
      logo: "https://images.squarespace-cdn.com/content/v1/64872a4ca9f571449736bef3/ae0610c3-97c8-4eef-8660-97a9740be244/Layer_1+%281%29.png",
      alt: "PILnet"
    }
  ]

  // Auto-advance testimonials carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prevIndex) =>
        prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
      )
    }, 5000)

    return () => clearInterval(timer)
  }, [])
  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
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
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center">
              <MainNav />
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/chat" className="hidden sm:block">
                <Button variant="outline" size="sm" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white">
                  <MessageSquare className="mr-2 h-4 w-4" /> 
                  <span className="hidden md:inline">Chat with AI</span>
                  <span className="md:hidden">Chat</span>
                </Button>
              </Link>
              <TooltipDemo>
                <Button size="sm" className="bg-[#00203b] text-white hover:bg-[#003b6f]">
                  <span className="hidden sm:inline">ACCESS THE GUIDE</span>
                  <span className="sm:hidden">GUIDE</span>
                </Button>
              </TooltipDemo>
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

            {/* Hero Section */}
      <section className="bg-gray-50 py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-7xl mx-auto">
            <div className="space-y-8 text-center lg:text-left lg:pl-8">
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-[#00203b] leading-tight">
                Find a suitable country for your nonprofit
              </h1>

              <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Are you a change maker setting up a nonprofit or relocating your organization to a new country?
                Let us be your compass on the path to creating positive change. The Global Nonprofits Guide helps you
                find a suitable location and navigate the laws of your chosen country throughout the whole lifecycle of your nonprofit.
              </p>

              <div className="flex justify-center lg:justify-start">
                <TooltipDemo>
                  <Button size="lg" className="bg-[#00203b] hover:bg-[#003b6f] text-white font-semibold px-8 py-4 rounded-lg text-lg shadow-lg hover:shadow-xl">
                    START HERE
                  </Button>
                </TooltipDemo>
              </div>
            </div>
            
            <div className="flex justify-center lg:justify-center lg:pr-8">
              <img
                src="https://images.squarespace-cdn.com/content/v1/64872a4ca9f571449736bef3/1dae90db-de0e-4df2-8d08-d5890aa9a23e/BlankMap-World_tan.svg.png"
                alt="World Map"
                className="w-full max-w-4xl object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What It Is Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#00203b] mb-8">
              What it is
            </h2>

            <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
              <p>
                The Global Nonprofits Guide aims to support nonprofit organizations to strengthen operations,
                financial access and relocation by providing an easily accessible and user-friendly platform
                on nonprofit laws.
              </p>

              <p>
                The support provided through the Guide is linked with potential pro bono support by lawyers
                as well as resource materials to help organizations gain deeper understanding of the legal
                aspects covered in the Guide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#00203b] mb-8">
              How it works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 max-w-6xl mx-auto">
            {pathways.map((pathway) => (
              <div key={pathway.title} className="text-center">
                <div className="mb-6">
                  <img
                    src={pathway.image}
                    alt={pathway.alt}
                    className="w-32 h-32 mx-auto object-contain"
                  />
            </div>

                <h3 className="text-xl font-semibold text-[#00203b] mb-4">
                  {pathway.title}
                </h3>

              <p className="text-gray-600 leading-relaxed">
                  {pathway.description}
              </p>
              </div>
            ))}
          </div>

                     <div className="text-center mt-12">
             <TooltipDemo>
               <Button size="lg" className="bg-[#00203b] hover:bg-[#003b6f] text-white font-semibold px-8 py-4 rounded-lg text-lg shadow-lg hover:shadow-xl">
                 START HERE
               </Button>
             </TooltipDemo>
           </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#00203b] mb-8">
              What People Are Saying
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
              >
                {testimonials.map((testimonial) => (
                  <div key={testimonial.author} className="w-full flex-shrink-0 px-8">
                    <div className="text-center">
                      <div className="mb-6">
                        <img
                          src={testimonial.image}
                          alt={testimonial.author}
                          className="w-20 h-20 rounded-full mx-auto object-cover"
                        />
              </div>

                      <blockquote className="text-lg lg:text-xl text-gray-600 italic mb-6 leading-relaxed">
                        "{testimonial.quote}"
                      </blockquote>

                      <div className="text-[#00203b]">
                        <div className="font-semibold">{testimonial.author}</div>
                        {testimonial.title && (
                          <div className="text-sm text-gray-600">{testimonial.title}</div>
                        )}
                </div>
              </div>
            </div>
                ))}
              </div>
            </div>

            {/* Pagination dots */}
            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((testimonial, index) => (
                <button
                  key={`dot-${testimonial.author}`}
                  className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                    index === currentTestimonial ? 'bg-[#00203b]' : 'bg-gray-400'
                  }`}
                  onClick={() => setCurrentTestimonial(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center space-x-8 lg:space-x-16">
            {partners.map((partner) => (
              <div key={partner.name} className="flex-shrink-0">
                <img
                  src={partner.logo}
                  alt={partner.alt}
                  className="h-12 lg:h-16 object-contain opacity-70 hover:opacity-100 transition-opacity duration-200"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* Footer */}
      <footer className="bg-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center">
              <Image
                src="/logo.png"
                alt="Global Nonprofits Guide Logo"
                width={120}
                height={36}
                className="h-8 w-auto"
              />
            </div>
            
            <div className="flex space-x-6 text-sm text-gray-600">
              <TooltipDemo>
                <span className="hover:text-[#00203b] transition-colors cursor-pointer">
                  Privacy Policy
                </span>
              </TooltipDemo>
              <TooltipDemo>
                <span className="hover:text-[#00203b] transition-colors cursor-pointer">
                  Terms of Service
                </span>
              </TooltipDemo>
              <TooltipDemo>
                <span className="hover:text-[#00203b] transition-colors cursor-pointer">
                  Contact
                </span>
              </TooltipDemo>
            </div>
            
            <div className="text-sm text-gray-500">
              <p>&copy; {new Date().getFullYear()} Global Nonprofits Guide</p>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
