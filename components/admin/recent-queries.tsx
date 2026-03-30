"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"

interface Query {
  id: string
  query_text: string
  created_at: string
  user_id: string | null
}

// Cache implementation
const CACHE_KEY = 'admin_recent_queries'
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes in milliseconds

interface CachedData {
  queries: Query[]
  timestamp: number
}

function getCachedQueries(): Query[] | null {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY)
    if (!cached) return null
    
    const { queries, timestamp }: CachedData = JSON.parse(cached)
    const now = Date.now()
    
    // Check if cache is still valid (within 5 minutes)
    if (now - timestamp < CACHE_DURATION) {
      return queries
    }
    
    // Cache expired, remove it
    sessionStorage.removeItem(CACHE_KEY)
    return null
  } catch {
    return null
  }
}

function setCachedQueries(queries: Query[]): void {
  try {
    const data: CachedData = {
      queries,
      timestamp: Date.now()
    }
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage errors
  }
}

export function RecentQueries() {
  const [queries, setQueries] = useState<Query[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const { isLoading: authLoading } = useAuth()

  const fetchQueries = async () => {
    try {
      setError("")
      
      // Try to get cached data first
      const cachedQueries = getCachedQueries()
      if (cachedQueries) {
        setQueries(cachedQueries)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      
      const response = await fetch("/api/admin/queries")
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication required")
        } else if (response.status === 403) {
          throw new Error("Admin access required")
        } else {
          throw new Error("Failed to fetch queries")
        }
      }
      
      const data = await response.json()
      setQueries(data)
      setCachedQueries(data) // Cache the new data
    } catch (error) {
      console.error("Error fetching queries:", error)
      setError(error instanceof Error ? error.message : "Failed to load queries")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Don't fetch until auth has finished loading
    if (authLoading) {
      return
    }

    fetchQueries()
  }, [authLoading])

  if (isLoading || authLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        <span>Loading recent queries...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    )
  }

  if (queries.length === 0) {
    return (
      <div className="text-center py-8">
        <p>No recent queries found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {queries.map((query) => (
        <div key={query.id} className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">
              {query.user_id ? "U" : "A"}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">{query.query_text}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(query.created_at).toLocaleString()} • {query.user_id ? "Registered User" : "Anonymous"}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
