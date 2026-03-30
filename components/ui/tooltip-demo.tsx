"use client"

import React, { useState } from "react"

interface TooltipDemoProps {
  children: React.ReactNode
  message?: string
  className?: string
}

export function TooltipDemo({ children, message = "This page has not been implemented yet", className = "" }: TooltipDemoProps) {
  const [isVisible, setIsVisible] = useState(false)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    alert(message)
  }

  return (
    <div 
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={handleClick}
    >
      <div className="cursor-pointer">
        {children}
      </div>
      {isVisible && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm text-white bg-gray-800 rounded-lg shadow-lg whitespace-nowrap z-50">
          {message}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </div>
  )
} 