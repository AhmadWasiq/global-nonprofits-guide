"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, Copy, Home, Check } from "lucide-react"
import Link from "next/link"

interface Report {
  id: string
  title: string
  content: string
  filename: string
  file_size: number
  upload_date: string
  file_type: string
}

interface TextViewerClientProps {
  report: Report
}

export function TextViewerClient({ report }: TextViewerClientProps) {
  const [copied, setCopied] = useState(false)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy text:', err)
    }
  }

  const handleDownload = () => {
    const element = document.createElement('a')
    const file = new Blob([report.content], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = report.filename
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
    URL.revokeObjectURL(element.href)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/chat">
                <Button variant="ghost" size="sm">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Chat
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">{report.title}</h1>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Badge variant="outline">TXT</Badge>
                    <span>{formatFileSize(report.file_size)}</span>
                    <span>•</span>
                    <span>Uploaded {formatDate(report.upload_date)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className={copied ? "text-green-600 border-green-600" : ""}
              >
                {copied ? (
                  <Check className="h-4 w-4 mr-2" />
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                {copied ? "Copied!" : "Copy Text"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
          {/* Document Header */}
          <div className="bg-gray-50 px-6 py-4 border-b">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-600" />
              <span className="font-medium text-gray-900">{report.filename}</span>
            </div>
          </div>
          
          {/* Document Content */}
          <div className="p-8">
            <div className="prose prose-lg max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed text-base bg-gray-50 p-6 rounded-lg border">
                {report.content}
              </pre>
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/chat">
            <Button variant="outline">
              <Home className="h-4 w-4 mr-2" />
              Return to Chat
            </Button>
          </Link>
          <Button
            variant="default"
            onClick={handleDownload}
            className="bg-[#00203b] hover:bg-[#003b6f]"
          >
            <Download className="h-4 w-4 mr-2" />
            Download File
          </Button>
        </div>
      </main>
    </div>
  )
} 