"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SendIcon, User2, ExternalLink, Database } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/lib/auth/auth-context"
import Image from "next/image"

// Enhanced markdown renderer with citation links
const renderMarkdownWithCitations = (text: string, citations: any[] = []) => {
  // First, handle citations to preserve them during other transformations
  let formattedText = text
  
  // Handle citation numbers like [1], [2], [1][2], etc. BEFORE other processing
  if (citations && citations.length > 0) {
    // Match citation patterns like [1], [2], [1][2][3], etc.
    formattedText = formattedText.replace(/(\[(\d+)\])+/g, (match) => {
      // Extract all numbers from the match
      const numbers = match.match(/\d+/g) || []
      
      return numbers.map(num => {
        const index = parseInt(num) - 1 // Convert to 0-based index
        const citation = citations[index]
        
        if (citation) {
          // Handle both string citations and object citations
          let citationUrl = ''
          let citationText = ''
          
          if (typeof citation === 'string') {
            citationUrl = citation
            citationText = citation
          } else {
            citationUrl = citation.url || citation.text || citation
            citationText = citation.text || citation.url || citation
          }
          
          return `<a href="${citationUrl}" target="_blank" rel="noopener noreferrer" class="citation-link text-blue-600 hover:text-blue-800 font-medium underline decoration-blue-300 hover:decoration-blue-500 underline-offset-2 transition-all duration-200" title="${citationText}" data-citation="${num}">[${num}]</a>`
        }
        
        return `[${num}]` // Return as-is if no matching citation
      }).join('')
    })
  }

  // Now process markdown formatting
  formattedText = formattedText
    // Headers (process before other formatting)
    .replace(/### (.*?)(\n|$)/g, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
    .replace(/## (.*?)(\n|$)/g, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
    .replace(/# (.*?)(\n|$)/g, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
    
    // Tables - detect and process complete table blocks
    .replace(/(\|[^\n]*\|(?:\n\|[^\n]*\|)*)/g, (match) => {
      const lines = match.trim().split('\n')
      if (lines.length < 2) return match
      
      // Filter out separator lines and empty lines
      const dataLines = lines.filter(line => {
        const trimmed = line.trim()
        return trimmed.length > 0 && 
               trimmed.includes('|') && 
               !trimmed.match(/^\|[\s-|]*\|$/) // Skip separator lines like |---|---|
      })
      
      if (dataLines.length < 2) return match
      
      let tableHtml = '<table class="w-full border-collapse border border-gray-300 my-4 text-sm bg-white">'
      let isFirstRow = true
      
      dataLines.forEach((line) => {
        // Extract cells from |cell1|cell2| format
        let cells = line.split('|')
        
        // Remove empty cells from start/end if line starts/ends with |
        if (cells.length > 0 && cells[0].trim() === '') cells = cells.slice(1)
        if (cells.length > 0 && cells[cells.length - 1].trim() === '') cells = cells.slice(0, -1)
        
        // Clean and filter cells
        cells = cells.map((cell: string) => cell.trim()).filter((cell: string) => cell.length > 0)
        
        if (cells.length === 0) return
        
        if (isFirstRow) {
          // First row is header
          const headerCells = cells.map((cell: string) => 
            `<th class="border border-gray-300 px-4 py-3 bg-gray-50 font-semibold text-left">${cell}</th>`
          ).join('')
          tableHtml += `<thead><tr>${headerCells}</tr></thead><tbody>`
          isFirstRow = false
        } else {
          // Data rows
          const dataCells = cells.map((cell: string) => 
            `<td class="border border-gray-300 px-4 py-3">${cell}</td>`
          ).join('')
          tableHtml += `<tr>${dataCells}</tr>`
        }
      })
      
      tableHtml += '</tbody></table>'
      return tableHtml
    })
    
    // Bold and italic (process before lists to avoid conflicts)
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
    
    // Code blocks and inline code
    .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
    
    // List items with dashes (handle before line breaks)
    .replace(/^- (.+)$/gm, '<li class="ml-4 mb-1">• $1</li>')
    
    // Wrap consecutive list items in ul tags
    .replace(/(<li class="ml-4 mb-1">[\s\S]*?<\/li>)(\s*<li class="ml-4 mb-1">[\s\S]*?<\/li>)*/g, (match) => {
      return `<ul class="my-2">${match}</ul>`
    })
    
    // Line breaks (process last to avoid interfering with other formatting)
    .replace(/\n/g, '<br>')

  return formattedText
}

interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
  citations?: string[]
}

export function ChatInterface() {
  const [searchMode, setSearchMode] = useState<'web_search' | 'rag'>('rag')
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hello! I'm your nonprofit legal guide assistant.\n\n📚 **GNG Database**: I can help you find information from our curated nonprofit reports and documents.",
      role: "assistant",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const { user } = useAuth()
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom function
  const scrollToBottom = (force: boolean = false) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: force ? 'auto' : 'smooth',
        block: 'end',
        inline: 'nearest'
      })
    }
  }

  // Auto-scroll when messages update or streaming
  useEffect(() => {
    scrollToBottom()
  }, [messages, isStreaming])

  const handleSend = async () => {
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      role: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Force immediate scroll to bottom for new user message
    setTimeout(() => scrollToBottom(true), 10)

    // Call the chat API with streaming
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
          userId: user?.id || null,
          searchMode: searchMode,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      // Create initial assistant message
      const assistantMessageId = (Date.now() + 1).toString()
      const initialMessage: Message = {
        id: assistantMessageId,
        content: "",
        role: "assistant",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, initialMessage])
      setIsLoading(false)
      setIsStreaming(true)

      // Handle streaming response
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ""

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.type === 'token') {
                // Update the message content with new token
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, content: msg.content + data.content }
                      : msg
                  )
                )
              } else if (data.type === 'done') {
                // Add citations when streaming is complete
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, citations: data.citations }
                      : msg
                  )
                )
                setIsStreaming(false)
              } else if (data.type === 'error') {
                setMessages((prev) => 
                  prev.map((msg) => 
                    msg.id === assistantMessageId 
                      ? { ...msg, content: data.message }
                      : msg
                  )
                )
                setIsStreaming(false)
              }
            } catch (parseError) {
              console.error("Error parsing streaming data:", parseError)
            }
          }
        }
      }
    } catch (error) {
      console.error("Error getting AI response:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I apologize, but I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
        role: "assistant",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
      setIsLoading(false)
      setIsStreaming(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 min-h-[calc(100vh-5rem)]">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-6 pb-24">
        
        {/* Chat Messages */}
        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div 
                key={message.id} 
                className={`flex animate-in fade-in-50 slide-in-from-bottom-4 duration-500 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`flex gap-4 max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                  <Avatar className={`shadow-lg ring-2 ring-white relative overflow-hidden ${
                    message.role === "assistant" 
                      ? "bg-gradient-to-br from-[#064373] to-[#00203b]" 
                      : "bg-gradient-to-br from-blue-500 to-blue-600"
                  }`}>
                    <AvatarFallback className="text-white font-semibold">
                      {message.role === "assistant" ? (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <Image
                            src="/logo_transparent.png"
                            alt="GNG Assistant"
                            width={32}
                            height={32}
                            className="w-8 h-8 object-contain filter drop-shadow-sm"
                          />
                        </div>
                      ) : (
                        <User2 className="h-5 w-5" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div
                    className={`rounded-2xl px-6 py-4 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-xl ${
                      message.role === "user" 
                        ? "bg-gradient-to-br from-[#064373] to-[#00203b] text-white" 
                        : "bg-white/90 text-gray-800 border border-white/20"
                    }`}
                  >
                    <div 
                      className="whitespace-pre-wrap leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: renderMarkdownWithCitations(message.content, message.citations) }}
                    />
                    
                    {message.citations && message.citations.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200/50">
                        <p className="text-xs font-medium mb-3 text-gray-600 flex items-center gap-2">
                          <ExternalLink className="h-3 w-3" />
                          Sources:
                        </p>
                        <div className="space-y-2">
                          {message.citations.map((citation, index) => {
                            // Handle both string citations (legacy/web search) and object citations (RAG)
                            if (typeof citation === 'string') {
                              // Legacy string citation - check if it's a URL
                              const isUrl = citation.startsWith('http') || citation.startsWith('/')
                              
                              if (isUrl) {
                                return (
                                  <a
                                    key={index}
                                    href={citation}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-xs bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-all duration-200 hover:shadow-md"
                                  >
                                    <ExternalLink className="h-3 w-3 flex-shrink-0 text-blue-600" />
                                    <span className="truncate text-blue-700">{citation}</span>
                                  </a>
                                )
                              } else {
                                // Clean up database citation - remove technical file info
                                const cleanCitation = citation.replace(/\s*\(.*?\.\w+\)\s*$/g, '').trim()
                                return (
                                  <div
                                    key={index}
                                    className="flex items-center gap-2 text-xs bg-green-50 px-3 py-2 rounded-lg"
                                  >
                                    <Database className="h-3 w-3 flex-shrink-0 text-green-600" />
                                    <span className="truncate text-green-700">{cleanCitation || 'GNG Database'}</span>
                                  </div>
                                )
                              }
                            } else {
                              // New object citation format
                              const citationObj = citation as { text: string; url: string | null; type: string }
                              
                              if (citationObj.url) {
                                return (
                                  <a
                                    key={index}
                                    href={citationObj.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer ${
                                      citationObj.type === 'document' 
                                        ? 'bg-green-50 hover:bg-green-100' 
                                        : 'bg-blue-50 hover:bg-blue-100'
                                    }`}
                                  >
                                    {citationObj.type === 'document' ? (
                                      <Database className="h-3 w-3 flex-shrink-0 text-green-600" />
                                    ) : (
                                      <ExternalLink className="h-3 w-3 flex-shrink-0 text-blue-600" />
                                    )}
                                    <span className={`truncate ${
                                      citationObj.type === 'document' ? 'text-green-700' : 'text-blue-700'
                                    }`}>
                                      {citationObj.text}
                                    </span>
                                  </a>
                                )
                                                              } else {
                                  // Clean up database citation text - remove technical file info
                                  const cleanText = citationObj.text.replace(/\s*\(.*?\.\w+\)\s*$/g, '').trim()
                                  return (
                                    <div
                                      key={index}
                                      className="flex items-center gap-2 text-xs bg-green-50 px-3 py-2 rounded-lg"
                                    >
                                      <Database className="h-3 w-3 flex-shrink-0 text-green-600" />
                                      <span className="truncate text-green-700">{cleanText || 'GNG Database'}</span>
                                    </div>
                                  )
                                }
                            }
                          })}
                        </div>
                      </div>
                    )}
                    
                    {/* Improved time styling - only show for short messages, inline for longer ones */}
                    {message.content.length < 20 ? (
                      <p className="text-[9px] opacity-40 mt-1 leading-none">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    ) : (
                      <p className="text-[10px] opacity-50 mt-2 leading-none text-right">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {(isLoading || isStreaming) && (
              <div className="flex justify-start animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                <div className="flex gap-4 max-w-[85%]">
                  <Avatar className="bg-gradient-to-br from-[#064373] to-[#00203b] shadow-lg ring-2 ring-white relative overflow-hidden">
                    <AvatarFallback className="text-white">
                      <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                          src="/logo_transparent.png"
                          alt="GNG Assistant"
                          width={32}
                          height={32}
                          className="w-8 h-8 object-contain filter drop-shadow-sm"
                        />
                      </div>
                    </AvatarFallback>
                  </Avatar>
                  <div className="rounded-2xl px-6 py-4 bg-white/90 shadow-lg backdrop-blur-sm border border-white/20">
                    {isLoading ? (
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-1">
                          <div className="h-1.5 w-1.5 bg-[#064373] rounded-full animate-bounce"></div>
                          <div className="h-1.5 w-1.5 bg-[#064373] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          <div className="h-1.5 w-1.5 bg-[#064373] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                        <span className="text-sm text-gray-600">Thinking...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3">
                        <div className="h-2 w-2 bg-[#064373] rounded-full animate-pulse"></div>
                        <span className="text-sm text-gray-600">Generating response...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Invisible element to scroll to - with padding to ensure full scroll */}
          <div ref={messagesEndRef} className="h-32" />
        </ScrollArea>
      </div>
      
      {/* Fixed Input Area */}
      <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white/95 to-transparent pt-4 pb-6">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Input
                placeholder="Search from GNG reports and documents..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                className="pl-4 pr-4 py-4 text-base bg-white/60 backdrop-blur-sm border-gray-200/50 focus:border-[#064373] focus:ring-2 focus:ring-[#064373]/20 rounded-xl transition-all duration-300 placeholder:text-gray-500"
              />
            </div>
            
            <Button
              onClick={handleSend}
              disabled={isLoading || isStreaming || !input.trim()}
              className="px-6 py-4 bg-gradient-to-r from-[#064373] to-[#00203b] hover:from-[#053a66] hover:to-[#001a33] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl transform hover:scale-105 active:scale-95"
            >
              <SendIcon className="h-5 w-5" />
              <span className="sr-only">Send</span>
            </Button>
          </div>
          </div>
        </div>
      </div>
    </div>
  )
}
