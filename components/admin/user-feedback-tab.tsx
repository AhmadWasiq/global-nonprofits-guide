"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Globe, Plus, MessageSquare, TrendingUp, Users } from "lucide-react"

interface CountryRequest {
  id: string
  country: string
  requests: number
  last_requested: string
  priority: 'high' | 'medium' | 'low'
}

interface FeedbackItem {
  id: string
  type: 'bug' | 'feature' | 'content' | 'other'
  title: string
  description: string
  upvotes: number
  created_at: string
  status: 'new' | 'in_progress' | 'resolved'
}

export function UserFeedbackTab() {
  const [countryRequests, setCountryRequests] = useState<CountryRequest[]>([
    {
      id: "1",
      country: "Brazil",
      requests: 12,
      last_requested: "2024-01-15",
      priority: "high"
    },
    {
      id: "2",
      country: "South Korea",
      requests: 8,
      last_requested: "2024-01-14",
      priority: "medium"
    },
    {
      id: "3",
      country: "Mexico",
      requests: 5,
      last_requested: "2024-01-12",
      priority: "medium"
    },
    {
      id: "4",
      country: "India",
      requests: 15,
      last_requested: "2024-01-16",
      priority: "high"
    },
    {
      id: "5",
      country: "Japan",
      requests: 3,
      last_requested: "2024-01-10",
      priority: "low"
    }
  ])

  const [feedback, setFeedback] = useState<FeedbackItem[]>([
    {
      id: "1",
      type: "feature",
      title: "Add comparison tool for entity types",
      description: "Users want to compare different entity types side by side",
      upvotes: 23,
      created_at: "2024-01-15",
      status: "new"
    },
    {
      id: "2",
      type: "content",
      title: "More detailed tax information",
      description: "Request for more comprehensive tax implications for each entity type",
      upvotes: 18,
      created_at: "2024-01-14",
      status: "in_progress"
    },
    {
      id: "3",
      type: "bug",
      title: "Search not working on mobile",
      description: "Search functionality is not responsive on mobile devices",
      upvotes: 9,
      created_at: "2024-01-13",
      status: "resolved"
    }
  ])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-destructive'
      case 'medium':
        return 'text-[#00203b]'
      case 'low':
        return 'text-muted-foreground'
      default:
        return 'text-muted-foreground'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug':
        return <MessageSquare className="h-4 w-4 text-destructive" />
      case 'feature':
        return <Plus className="h-4 w-4 text-[#00203b]" />
      case 'content':
        return <Globe className="h-4 w-4 text-[#00203b]" />
      default:
        return <MessageSquare className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-[#00203b]/10 text-[#00203b]'
      case 'in_progress':
        return 'bg-muted text-muted-foreground'
      case 'resolved':
        return 'bg-secondary text-secondary-foreground'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  const handleAddCountry = (countryName: string) => {
    // This would typically open a modal or navigate to add country page
    console.log(`Adding country: ${countryName}`)
  }

  return (
    <div className="w-full space-y-6">
      {/* Top Row - Feedback Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-xl sm:text-2xl font-bold text-[#00203b]">
                  {countryRequests.reduce((sum, req) => sum + req.requests, 0)}
                </p>
              </div>
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-[#00203b]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Countries Requested</p>
                <p className="text-xl sm:text-2xl font-bold text-[#00203b]">
                  {countryRequests.length}
                </p>
              </div>
              <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-[#00203b]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Feedback</p>
                <p className="text-xl sm:text-2xl font-bold text-[#00203b]">
                  {feedback.filter(f => f.status !== 'resolved').length}
                </p>
              </div>
              <MessageSquare className="h-6 w-6 sm:h-8 sm:w-8 text-[#00203b]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Upvotes</p>
                <p className="text-xl sm:text-2xl font-bold text-[#00203b]">
                  {feedback.reduce((sum, item) => sum + item.upvotes, 0)}
                </p>
              </div>
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-[#00203b]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - Missing Countries Requests */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-base font-medium text-[#00203b]">Missing Countries Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {countryRequests
              .sort((a, b) => b.requests - a.requests)
              .map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-[#00203b]" />
                    <div>
                      <span className="font-medium">{request.country}</span>
                      <div className="text-sm text-muted-foreground">
                        Last requested: {new Date(request.last_requested).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className={`font-semibold ${getPriorityColor(request.priority)}`}>
                        {request.requests} requests
                      </span>
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-[#00203b] hover:bg-[#003b6f] h-8 px-3"
                      onClick={() => handleAddCountry(request.country)}
                    >
                      Add Country
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 