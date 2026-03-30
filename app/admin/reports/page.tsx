"use client"

import { useState, useEffect, useRef } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import TextareaAutosize from 'react-textarea-autosize'
import { 
  Upload, 
  File, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertCircle,
  FileText,
  Edit3,
  Save,
  X,
  Calendar,
  HardDrive,
  FileType
} from "lucide-react"
import { getSupabaseClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth/auth-context"

interface Report {
  id: string
  title: string
  filename: string
  file_size: number
  file_type: string
  upload_date: string
  status: 'processing' | 'completed' | 'failed'
  uploaded_by: string | null
  upload_link_id: string | null
  is_confirmed: boolean
  confirmed_by: string | null
  confirmed_at: string | null
}

interface UploadLink {
  id: string
  token: string
  title: string
  description: string | null
  created_by: string
  expires_at: string
  max_uploads: number
  current_uploads: number
  is_active: boolean
  created_at: string
  reports?: Report[]
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [uploadLinks, setUploadLinks] = useState<UploadLink[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'links' | 'pending' | 'confirmed'>('links')
  const [isCreateLinkDialogOpen, setIsCreateLinkDialogOpen] = useState(false)
  
  // Create link form state
  const [linkTitle, setLinkTitle] = useState("")
  const [linkDescription, setLinkDescription] = useState("")
  const [linkExpiresIn, setLinkExpiresIn] = useState(7)
  const [linkMaxUploads, setLinkMaxUploads] = useState(10)
  const [isCreatingLink, setIsCreatingLink] = useState(false)
  
  // Delete confirmation state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [linkToDelete, setLinkToDelete] = useState<{id: string, title: string} | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  
  const { user, isLoading: authLoading } = useAuth()

  useEffect(() => {
    // Don't fetch until auth has finished loading
    if (authLoading) {
      return
    }
    fetchData()
  }, [authLoading])

  const fetchData = async () => {
    try {
      setError("")
      const supabase = getSupabaseClient()
      
      // Fetch reports
      const { data: reportsData, error: reportsError } = await supabase
        .from('reports')
        .select('*')
        .order('upload_date', { ascending: false })

      if (reportsError) throw reportsError
      setReports(reportsData || [])

      // Fetch upload links
      const response = await fetch('/api/admin/reports/upload-links')
      const linksData = await response.json()
      
      if (!response.ok) throw new Error(linksData.error)
      setUploadLinks(linksData.uploadLinks || [])
      
    } catch (error) {
      console.error('Error fetching data:', error)
      setError('Failed to fetch data. Please try refreshing the page.')
    } finally {
      setIsLoading(false)
    }
  }

  const createUploadLink = async () => {
    if (!linkTitle.trim()) {
      setError('Please enter a title for the upload link')
      return
    }

    setIsCreatingLink(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch('/api/admin/reports/upload-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: linkTitle.trim(),
          description: linkDescription.trim() || null,
          expiresIn: linkExpiresIn,
          maxUploads: linkMaxUploads,
          createdBy: user?.id || 'admin'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create upload link')
      }

      setSuccess(`Upload link created successfully! Share this link: ${data.uploadUrl}`)
      
      // Reset form
      setLinkTitle("")
      setLinkDescription("")
      setLinkExpiresIn(7)
      setLinkMaxUploads(10)
      setIsCreateLinkDialogOpen(false)
      
      // Refresh data
      fetchData()
      
    } catch (error) {
      console.error('Error creating upload link:', error)
      setError(error instanceof Error ? error.message : 'Failed to create upload link')
    } finally {
      setIsCreatingLink(false)
    }
  }

  const toggleLinkStatus = async (linkId: string, isActive: boolean) => {
    try {
      const response = await fetch('/api/admin/reports/upload-links', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: linkId,
          isActive: !isActive
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update upload link')
      }

      setSuccess(data.message)
      fetchData()
      
    } catch (error) {
      console.error('Error toggling link status:', error)
      setError(error instanceof Error ? error.message : 'Failed to update link status')
    }
  }

  const deleteUploadLink = (linkId: string, linkTitle: string) => {
    setLinkToDelete({ id: linkId, title: linkTitle })
    setIsDeleteDialogOpen(true)
  }

  const confirmDeleteUploadLink = async () => {
    if (!linkToDelete) return

    setIsDeleting(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(`/api/admin/reports/upload-links?id=${linkToDelete.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.hasAssociatedReports) {
          setError('Cannot delete upload link with associated reports. Deactivate it instead.')
        } else {
          throw new Error(data.error || 'Failed to delete upload link')
        }
        return
      }

      setSuccess('Upload link deleted successfully!')
      fetchData()
      setIsDeleteDialogOpen(false)
      setLinkToDelete(null)
      
    } catch (error) {
      console.error('Error deleting upload link:', error)
      setError(error instanceof Error ? error.message : 'Failed to delete upload link')
    } finally {
      setIsDeleting(false)
    }
  }

  const confirmReport = async (reportId: string) => {
    try {
      const response = await fetch('/api/admin/reports/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportId,
          confirmedBy: user?.id || 'admin'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to confirm report')
      }

      setSuccess('Report confirmed successfully!')
      fetchData()
      
    } catch (error) {
      console.error('Error confirming report:', error)
      setError(error instanceof Error ? error.message : 'Failed to confirm report')
    }
  }

  const rejectReport = async (reportId: string) => {
    if (!confirm('Are you sure you want to reject and delete this report? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch('/api/admin/reports/confirm', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reportId })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reject report')
      }

      setSuccess('Report rejected and deleted successfully!')
      fetchData()
      
    } catch (error) {
      console.error('Error rejecting report:', error)
      setError(error instanceof Error ? error.message : 'Failed to reject report')
    }
  }

  const handleDelete = async (reportId: string) => {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete report')
      }

      setSuccess('Report deleted successfully')
      fetchData()
      
      // Clear success message after a few seconds
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error('Delete error:', error)
      setError('Failed to delete report')
    }
  }

  const getStatusIcon = (status: Report['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: Report['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getFileExtension = (filename: string) => {
    return filename.split('.').pop()?.toUpperCase() || 'FILE'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const pendingReports = reports.filter(report => !report.is_confirmed)
  const confirmedReports = reports.filter(report => report.is_confirmed)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setSuccess('Link copied to clipboard!')
    setTimeout(() => setSuccess(''), 3000)
  }

  return (
    <div className="flex flex-col min-h-screen w-full">
      <AdminHeader title="Reports Management" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <div className="w-full max-w-none">
          <div className="space-y-6">
            {/* Error/Success Messages */}
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">{success}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Reports Management</h2>
                <p className="text-muted-foreground">
                  Create upload links and manage document submissions
                </p>
              </div>
              <Dialog open={isCreateLinkDialogOpen} onOpenChange={setIsCreateLinkDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#00203b] hover:bg-[#003b6f]">
                    <Upload className="mr-2 h-4 w-4" />
                    Create Upload Link
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create Upload Link</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="linkTitle">Title</Label>
                      <Input
                        id="linkTitle"
                        value={linkTitle}
                        onChange={(e) => setLinkTitle(e.target.value)}
                        placeholder="e.g., Q1 Financial Reports"
                      />
                    </div>
                    <div>
                      <Label htmlFor="linkDescription">Description (Optional)</Label>
                      <Input
                        id="linkDescription"
                        value={linkDescription}
                        onChange={(e) => setLinkDescription(e.target.value)}
                        placeholder="Additional instructions..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiresIn">Expires In (Days)</Label>
                        <Input
                          id="expiresIn"
                          type="number"
                          value={linkExpiresIn}
                          onChange={(e) => setLinkExpiresIn(parseInt(e.target.value) || 7)}
                          min="1"
                          max="90"
                        />
                      </div>
                      <div>
                        <Label htmlFor="maxUploads">Max Uploads</Label>
                        <Input
                          id="maxUploads"
                          type="number"
                          value={linkMaxUploads}
                          onChange={(e) => setLinkMaxUploads(parseInt(e.target.value) || 10)}
                          min="1"
                          max="100"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreateLinkDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={createUploadLink}
                        disabled={!linkTitle.trim() || isCreatingLink}
                        className="bg-[#00203b] hover:bg-[#003b6f]"
                      >
                        {isCreatingLink ? 'Creating...' : 'Create Link'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    Delete Upload Link
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="text-sm text-gray-600">
                    Are you sure you want to delete the upload link{' '}
                    <span className="font-medium text-gray-900">"{linkToDelete?.title}"</span>?
                  </div>
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    <strong>Warning:</strong> This action cannot be undone. The link will be permanently removed and can no longer be used for uploads.
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsDeleteDialogOpen(false)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="destructive"
                      onClick={confirmDeleteUploadLink}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Link
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Tabs */}
            <div className="border-b">
              <nav className="-mb-px flex space-x-8">
                {[
                  { key: 'links', label: 'Upload Links', count: uploadLinks.length },
                  { key: 'pending', label: 'Pending Confirmation', count: pendingReports.length },
                  { key: 'confirmed', label: 'Confirmed Reports', count: confirmedReports.length }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                      activeTab === tab.key
                        ? 'border-[#00203b] text-[#00203b]'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'links' && (
              <Card>
                <CardHeader>
                  <CardTitle>Upload Links</CardTitle>
                  <CardDescription>
                    Manage upload links that external users can use to submit documents
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                      ))}
                    </div>
                  ) : uploadLinks.length === 0 ? (
                    <div className="text-center py-8">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No upload links created</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Create your first upload link to start receiving documents.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {uploadLinks.map((link) => (
                        <div key={link.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">{link.title}</h3>
                                <Badge variant={link.is_active ? "default" : "secondary"}>
                                  {link.is_active ? 'Active' : 'Inactive'}
                                </Badge>
                              </div>
                              {link.description && (
                                <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                              )}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 text-sm text-gray-500">
                                <div>Uploads: {link.current_uploads}/{link.max_uploads}</div>
                                <div>Expires: {formatDate(link.expires_at)}</div>
                                <div>Created: {formatDate(link.created_at)}</div>
                                <div>Reports: {link.reports?.length || 0}</div>
                              </div>
                              <div className="mt-2">
                                <code className="text-xs bg-gray-100 p-1 rounded">
                                  {window.location.origin}/upload/{link.token}
                                </code>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyToClipboard(`${window.location.origin}/upload/${link.token}`)}
                              >
                                Copy Link
                              </Button>
                              <Button
                                size="sm"
                                variant={link.is_active ? "secondary" : "default"}
                                onClick={() => toggleLinkStatus(link.id, link.is_active)}
                              >
                                {link.is_active ? 'Deactivate' : 'Activate'}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => deleteUploadLink(link.id, link.title)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === 'pending' && (
              <Card>
                <CardHeader>
                  <CardTitle>Pending Confirmation</CardTitle>
                  <CardDescription>
                    Review and approve documents submitted through upload links
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {pendingReports.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No pending reports</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        All submitted reports have been reviewed.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingReports.map((report) => (
                        <div key={report.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">{report.title}</h3>
                                <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                                  Pending Review
                                </Badge>
                                {getStatusIcon(report.status)}
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 text-sm text-gray-500">
                                <div>File: {report.filename}</div>
                                <div>Size: {formatFileSize(report.file_size)}</div>
                                <div>Type: {getFileExtension(report.filename)}</div>
                                <div>Uploaded: {formatDate(report.upload_date)}</div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => confirmReport(report.id)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => rejectReport(report.id)}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === 'confirmed' && (
              <Card>
                <CardHeader>
                  <CardTitle>Confirmed Reports</CardTitle>
                  <CardDescription>
                    Approved documents that are now available in the system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {confirmedReports.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No confirmed reports</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Approved reports will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {confirmedReports.map((report) => (
                        <div key={report.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">{report.title}</h3>
                                <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                                  Confirmed
                                </Badge>
                                {getStatusIcon(report.status)}
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 text-sm text-gray-500">
                                <div>File: {report.filename}</div>
                                <div>Size: {formatFileSize(report.file_size)}</div>
                                <div>Uploaded: {formatDate(report.upload_date)}</div>
                                <div>Confirmed: {report.confirmed_at && formatDate(report.confirmed_at)}</div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => handleDelete(report.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
} 