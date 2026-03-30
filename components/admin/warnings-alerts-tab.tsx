"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Edit, Trash2, Eye, Plus } from "lucide-react"

interface Warning {
  id: string
  country: string
  title: string
  description: string
  severity: 'high' | 'medium' | 'low'
  created_at: string
  status: 'active' | 'resolved'
}

export function WarningsAlertsTab() {
  const [warnings, setWarnings] = useState<Warning[]>([
    {
      id: "1",
      country: "Germany",
      title: "New GDPR Updates",
      description: "Updated data protection requirements for nonprofit organizations",
      severity: "high",
      created_at: "2024-01-15",
      status: "active"
    },
    {
      id: "2",
      country: "France",
      title: "Data Retention Changes",
      description: "New requirements for data retention periods in nonprofit sector",
      severity: "medium",
      created_at: "2024-01-10",
      status: "active"
    },
    {
      id: "3",
      country: "United Kingdom",
      title: "Charity Commission Updates",
      description: "Updated reporting requirements for registered charities",
      severity: "medium",
      created_at: "2024-01-08",
      status: "active"
    },
    {
      id: "4",
      country: "Netherlands",
      title: "Tax Law Amendments",
      description: "Changes to tax-exempt status requirements for NGOs",
      severity: "high",
      created_at: "2024-01-05",
      status: "active"
    }
  ])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/20'
      case 'medium':
        return 'bg-[#00203b]/10 text-[#00203b] border-[#00203b]/20'
      case 'low':
        return 'bg-muted text-muted-foreground border-border'
      default:
        return 'bg-muted text-muted-foreground border-border'
    }
  }

  const getSeverityIcon = (severity: string) => {
    const baseClasses = "h-4 w-4"
    switch (severity) {
      case 'high':
        return <AlertTriangle className={`${baseClasses} text-destructive`} />
      case 'medium':
        return <AlertTriangle className={`${baseClasses} text-[#00203b]`} />
      case 'low':
        return <AlertTriangle className={`${baseClasses} text-muted-foreground`} />
      default:
        return <AlertTriangle className={`${baseClasses} text-muted-foreground`} />
    }
  }

  const handleDeleteWarning = (id: string) => {
    if (confirm("Are you sure you want to remove this warning?")) {
      setWarnings(warnings.filter(warning => warning.id !== id))
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Top Row - Warning Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Priority</p>
                <p className="text-xl sm:text-2xl font-bold text-destructive">
                  {warnings.filter(w => w.severity === 'high').length}
                </p>
              </div>
              <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Medium Priority</p>
                <p className="text-xl sm:text-2xl font-bold text-[#00203b]">
                  {warnings.filter(w => w.severity === 'medium').length}
                </p>
              </div>
              <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-[#00203b]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Priority</p>
                <p className="text-xl sm:text-2xl font-bold text-muted-foreground">
                  {warnings.filter(w => w.severity === 'low').length}
                </p>
              </div>
              <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-center">
            <Button className="bg-[#00203b] hover:bg-[#003b6f] w-full flex items-center justify-center">
              <Plus className="mr-2 h-4 w-4" />
              Add New Warning
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Active Warnings */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-base font-medium text-[#00203b]">Active Warnings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {warnings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No active warnings
              </div>
            ) : (
              warnings.map((warning) => (
                <div key={warning.id} className="border rounded-lg p-4 hover:bg-accent/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <AlertTriangle className={`h-5 w-5 mt-0.5 ${getSeverityColor(warning.severity)}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{warning.title}</span>
                          <Badge className={getSeverityColor(warning.severity)}>
                            {warning.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {warning.description}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          Created: {warning.created_at}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button variant="outline" size="sm" className="h-8 px-3">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 px-3">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive hover:text-white h-8 px-3">
                        <Trash2 className="h-3 w-3 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>


    </div>
  )
} 