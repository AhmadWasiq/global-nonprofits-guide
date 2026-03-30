"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Globe, Building2, Plus, Search, BarChart3 } from "lucide-react"
import { getSupabaseClient } from "@/lib/supabase/client"
import type { Country } from "@/lib/services/database-service"

type Status = 'active' | 'inactive' | 'editable'

interface ExtendedCountry extends Omit<Country, 'status'> {
  status: Status
}

interface Entity {
  id: string
  name: string
  type: string
  status: Status
  country_id: string
  description?: string
}

type FilterType = 'all' | 'active' | 'inactive' | 'editable'
type ContentType = 'all' | 'countries' | 'entities'

interface ConfirmationDialog {
  isOpen: boolean
  title: string
  description: string
  onConfirm: () => void
  onCancel: () => void
}

interface NewCountryForm {
  name: string
  code: string
  status: Status
}

interface NewEntityForm {
  name: string
  type: string
  description: string
  country_id: string
  status: Status
}

export function ContentManagementTab() {
  const [countries, setCountries] = useState<ExtendedCountry[]>([])
  const [entities, setEntities] = useState<Entity[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<FilterType>("all")
  const [contentFilter, setContentFilter] = useState<ContentType>("all")
  const [isLoading, setIsLoading] = useState(true)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmationDialog>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {},
    onCancel: () => {}
  })

  // New dialogs state
  const [showCountryDialog, setShowCountryDialog] = useState(false)
  const [showEntityDialog, setShowEntityDialog] = useState(false)
  const [newCountryForm, setNewCountryForm] = useState<NewCountryForm>({
    name: '',
    code: '',
    status: 'active'
  })
  const [newEntityForm, setNewEntityForm] = useState<NewEntityForm>({
    name: '',
    type: '',
    description: '',
    country_id: '',
    status: 'active'
  })

  const supabase = getSupabaseClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      // Fetch countries
      const { data: countriesData, error: countriesError } = await supabase
        .from("countries")
        .select("*")
        .order("name")

      // Create extended countries with status
      const extendedCountries: ExtendedCountry[] = (countriesData || []).map((country, index) => ({
        ...country,
        status: ['active', 'inactive', 'editable'][index % 3] as Status
      }))

      // Create consistent mock entities that actually belong to the countries
      const mockEntities: Entity[] = []
      extendedCountries.forEach((country, countryIndex) => {
        // Different non-profit types based on country (more realistic for non-profit guide)
        const entitySets = [
          [ // US-style non-profits
            { name: "501(c)(3)", type: "Charitable Organization", description: "Tax-exempt charitable organization" },
            { name: "501(c)(4)", type: "Social Welfare Organization", description: "Civic leagues and social welfare groups" },
            { name: "Private Foundation", type: "Private Foundation", description: "Grant-making foundation" },
            { name: "501(c)(6)", type: "Business League", description: "Trade associations and chambers of commerce" }
          ],
          [ // UK-style non-profits
            { name: "Charitable Trust", type: "Charitable Trust", description: "Trust established for charitable purposes" },
            { name: "CIO", type: "Charitable Incorporated Organisation", description: "Modern charitable structure" },
            { name: "CIC", type: "Community Interest Company", description: "Social enterprise for community benefit" }
          ],
          [ // German-style non-profits
            { name: "Gemeinnütziger Verein", type: "Non-profit Association", description: "Registered non-profit association" },
            { name: "Stiftung", type: "Foundation", description: "German charitable foundation" },
            { name: "gGmbH", type: "Non-profit Limited Company", description: "Non-profit limited liability company" }
          ],
          [ // French-style non-profits
            { name: "Association loi 1901", type: "Non-profit Association", description: "French non-profit association" },
            { name: "Fondation", type: "Foundation", description: "French charitable foundation" },
            { name: "ESUS", type: "Social Utility Enterprise", description: "Social and solidarity economy enterprise" }
          ]
        ]

        const entitySet = entitySets[countryIndex % entitySets.length]
        entitySet.forEach((entityTemplate, entityIndex) => {
          mockEntities.push({
            id: `${country.id}-${entityIndex + 1}`,
            name: entityTemplate.name,
            type: entityTemplate.type,
            description: entityTemplate.description,
            status: ['active', 'inactive', 'editable'][entityIndex % 3] as Status,
            country_id: country.id
          })
        })
      })

      if (!countriesError) {
        setCountries(extendedCountries)
      }
      setEntities(mockEntities)
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const closeConfirmDialog = () => {
    setConfirmDialog({
      isOpen: false,
      title: '',
      description: '',
      onConfirm: () => {},
      onCancel: () => {}
    })
  }

  const showConfirmDialog = (title: string, description: string, onConfirm: () => void) => {
    setConfirmDialog({
      isOpen: true,
      title,
      description,
      onConfirm: () => {
        onConfirm()
        closeConfirmDialog()
      },
      onCancel: closeConfirmDialog
    })
  }

  const handleCreateCountry = () => {
    if (!newCountryForm.name.trim() || !newCountryForm.code.trim()) {
      return
    }

    showConfirmDialog(
      "Create New Country",
      `Are you sure you want to create "${newCountryForm.name}" with status "${newCountryForm.status}"?`,
      () => {
        const newCountry: ExtendedCountry = {
          id: `new-country-${Date.now()}`,
          name: newCountryForm.name.trim(),
          code: newCountryForm.code.trim().toUpperCase(),
          region: 'Other', // Default region for new countries
          status: newCountryForm.status,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        setCountries(prev => [...prev, newCountry])
        setShowCountryDialog(false)
        setNewCountryForm({ name: '', code: '', status: 'active' })
      }
    )
  }

  const handleCreateEntity = () => {
    if (!newEntityForm.name.trim() || !newEntityForm.type.trim() || !newEntityForm.country_id) {
      return
    }

    const country = countries.find(c => c.id === newEntityForm.country_id)
    if (!country) return

    showConfirmDialog(
      "Create New Entity",
      `Are you sure you want to create "${newEntityForm.name}" in ${country.name} with status "${newEntityForm.status}"?`,
      () => {
        const newEntity: Entity = {
          id: `new-entity-${Date.now()}`,
          name: newEntityForm.name.trim(),
          type: newEntityForm.type.trim(),
          description: newEntityForm.description.trim(),
          country_id: newEntityForm.country_id,
          status: newEntityForm.status
        }

        setEntities(prev => [...prev, newEntity])
        setShowEntityDialog(false)
        setNewEntityForm({ name: '', type: '', description: '', country_id: '', status: 'active' })
      }
    )
  }

  const updateCountryStatus = (countryId: string, newStatus: Status) => {
    const country = countries.find(c => c.id === countryId)
    if (!country) return

    const statusMessages = {
      active: {
        title: "Activate Country",
        description: `Are you sure you want to activate "${country.name}"? This will make it available for users.`
      },
      inactive: {
        title: "Deactivate Country", 
        description: `Are you sure you want to deactivate "${country.name}"? This will hide it from users.`
      },
      editable: {
        title: "Mark Country as Editable",
        description: `Are you sure you want to mark "${country.name}" as editable? This indicates it's currently being modified.`
      }
    }

    const message = statusMessages[newStatus]
    
    showConfirmDialog(
      message.title,
      message.description,
      () => {
        setCountries(prev => prev.map(c => 
          c.id === countryId ? { ...c, status: newStatus } : c
        ))
      }
    )
  }

  const updateEntityStatus = (entityId: string, newStatus: Status) => {
    const entity = entities.find(e => e.id === entityId)
    const country = entity ? countries.find(c => c.id === entity.country_id) : null
    if (!entity || !country) return

    const statusMessages = {
      active: {
        title: "Activate Entity",
        description: `Are you sure you want to activate "${entity.name}" in ${country.name}? This will make it available for users.`
      },
      inactive: {
        title: "Deactivate Entity",
        description: `Are you sure you want to deactivate "${entity.name}" in ${country.name}? This will hide it from users.`
      },
      editable: {
        title: "Mark Entity as Editable", 
        description: `Are you sure you want to mark "${entity.name}" in ${country.name} as editable? This indicates it's currently being modified.`
      }
    }

    const message = statusMessages[newStatus]
    
    showConfirmDialog(
      message.title,
      message.description,
      () => {
        setEntities(prev => prev.map(e => 
          e.id === entityId ? { ...e, status: newStatus } : e
        ))
      }
    )
  }

  const filteredCountries = countries.filter(country => {
    const matchesSearch = country.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || country.status === statusFilter
    const matchesContent = contentFilter === "all" || contentFilter === "countries"
    return matchesSearch && matchesStatus && matchesContent
  })

  const filteredEntities = entities.filter(entity => {
    const country = countries.find(c => c.id === entity.country_id)
    const matchesSearch = entity.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         entity.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (country?.name.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    const matchesStatus = statusFilter === "all" || entity.status === statusFilter
    const matchesContent = contentFilter === "all" || contentFilter === "entities"
    return matchesSearch && matchesStatus && matchesContent
  })

  // Statistics
  const countryStats = {
    total: countries.length,
    active: countries.filter(c => c.status === 'active').length,
    inactive: countries.filter(c => c.status === 'inactive').length,
    editable: countries.filter(c => c.status === 'editable').length,
  }

  const entityStats = {
    total: entities.length,
    active: entities.filter(e => e.status === 'active').length,
    inactive: entities.filter(e => e.status === 'inactive').length,
    editable: entities.filter(e => e.status === 'editable').length,
  }

  const handleStatClick = (status: FilterType, content: ContentType) => {
    setStatusFilter(status)
    setContentFilter(content)
  }

  const getStatusBadgeVariant = (status: Status) => {
    switch (status) {
      case 'active':
        return 'default'
      case 'inactive':
        return 'secondary'
      case 'editable':
        return 'outline'
      default:
        return 'secondary'
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.isOpen} onOpenChange={closeConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirmDialog.title}</DialogTitle>
            <DialogDescription>{confirmDialog.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={confirmDialog.onCancel}>
              Cancel
            </Button>
            <Button onClick={confirmDialog.onConfirm} className="bg-[#00203b] hover:bg-[#00203b]/90">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Country Dialog */}
      <Dialog open={showCountryDialog} onOpenChange={setShowCountryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Country</DialogTitle>
            <DialogDescription>
              Create a new country to add non-profit organization types for.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="country-name">Country Name</Label>
              <Input
                id="country-name"
                placeholder="Enter country name..."
                value={newCountryForm.name}
                onChange={(e) => setNewCountryForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country-code">Country Code</Label>
              <Input
                id="country-code"
                placeholder="e.g., US, UK, DE..."
                value={newCountryForm.code}
                onChange={(e) => setNewCountryForm(prev => ({ ...prev, code: e.target.value }))}
                maxLength={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country-status">Initial Status</Label>
              <Select 
                value={newCountryForm.status} 
                onValueChange={(value: Status) => setNewCountryForm(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="editable">Editable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCountryDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateCountry}
              disabled={!newCountryForm.name.trim() || !newCountryForm.code.trim()}
              className="bg-[#00203b] hover:bg-[#00203b]/90"
            >
              Create Country
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Entity Dialog */}
      <Dialog open={showEntityDialog} onOpenChange={setShowEntityDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Non-Profit Entity</DialogTitle>
            <DialogDescription>
              Create a new non-profit organization type for a specific country.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="entity-country">Country</Label>
              <Select 
                value={newEntityForm.country_id} 
                onValueChange={(value) => setNewEntityForm(prev => ({ ...prev, country_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a country..." />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-name">Entity Name</Label>
              <Input
                id="entity-name"
                placeholder="e.g., 501(c)(3), Charitable Trust..."
                value={newEntityForm.name}
                onChange={(e) => setNewEntityForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-type">Entity Type</Label>
              <Input
                id="entity-type"
                placeholder="e.g., Charitable Organization, Foundation..."
                value={newEntityForm.type}
                onChange={(e) => setNewEntityForm(prev => ({ ...prev, type: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-description">Description</Label>
              <Input
                id="entity-description"
                placeholder="Brief description of this entity type..."
                value={newEntityForm.description}
                onChange={(e) => setNewEntityForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-status">Initial Status</Label>
              <Select 
                value={newEntityForm.status} 
                onValueChange={(value: Status) => setNewEntityForm(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="editable">Editable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEntityDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateEntity}
              disabled={!newEntityForm.name.trim() || !newEntityForm.type.trim() || !newEntityForm.country_id}
              className="bg-[#00203b] hover:bg-[#00203b]/90"
            >
              Create Entity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Global Search */}
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search countries, entities, or types..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>
              {searchTerm && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSearchTerm("")}
                  className="text-xs whitespace-nowrap"
                >
                  Clear
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" className="bg-[#00203b] hover:bg-[#00203b]/90" onClick={() => setShowCountryDialog(true)}>
                <Plus className="mr-1 h-4 w-4" />
                Country
              </Button>
              <Button size="sm" variant="outline" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white" onClick={() => setShowEntityDialog(true)}>
                <Plus className="mr-1 h-4 w-4" />
                Entity
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compact Overview with Statistics */}
      <Card className="w-full">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-5 w-5 text-[#00203b]" />
            <CardTitle className="text-lg font-semibold text-[#00203b]">Content Overview</CardTitle>
            {(statusFilter !== "all" || contentFilter !== "all") && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setStatusFilter("all")
                  setContentFilter("all")
                }}
                className="text-xs ml-auto"
              >
                View All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Countries Stats */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Globe className="h-4 w-4 text-[#00203b]" />
                Countries
              </div>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleStatClick("all", "countries")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "all" && contentFilter === "countries" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View all countries"
                >
                  <div className="font-bold text-lg">{countryStats.total}</div>
                  <div className="text-xs opacity-80">Total</div>
                </button>
                <button
                  onClick={() => handleStatClick("active", "countries")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "active" && contentFilter === "countries" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View active countries"
                >
                  <div className="font-bold text-lg">{countryStats.active}</div>
                  <div className="text-xs opacity-80">Active</div>
                </button>
                <button
                  onClick={() => handleStatClick("inactive", "countries")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "inactive" && contentFilter === "countries" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View inactive countries"
                >
                  <div className="font-bold text-lg">{countryStats.inactive}</div>
                  <div className="text-xs opacity-80">Inactive</div>
                </button>
                <button
                  onClick={() => handleStatClick("editable", "countries")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "editable" && contentFilter === "countries" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View editable countries"
                >
                  <div className="font-bold text-lg">{countryStats.editable}</div>
                  <div className="text-xs opacity-80">Editable</div>
                </button>
              </div>
            </div>

            {/* Entities Stats */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Building2 className="h-4 w-4 text-[#00203b]" />
                Entities
              </div>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleStatClick("all", "entities")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "all" && contentFilter === "entities" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View all entities"
                >
                  <div className="font-bold text-lg">{entityStats.total}</div>
                  <div className="text-xs opacity-80">Total</div>
                </button>
                <button
                  onClick={() => handleStatClick("active", "entities")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "active" && contentFilter === "entities" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View active entities"
                >
                  <div className="font-bold text-lg">{entityStats.active}</div>
                  <div className="text-xs opacity-80">Active</div>
                </button>
                <button
                  onClick={() => handleStatClick("inactive", "entities")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "inactive" && contentFilter === "entities" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View inactive entities"
                >
                  <div className="font-bold text-lg">{entityStats.inactive}</div>
                  <div className="text-xs opacity-80">Inactive</div>
                </button>
                <button
                  onClick={() => handleStatClick("editable", "entities")}
                  className={`p-2 rounded-md border text-center hover:shadow-sm transition-all text-xs ${
                    statusFilter === "editable" && contentFilter === "entities" 
                      ? "ring-2 ring-[#00203b] bg-[#00203b] text-white" 
                      : "hover:bg-gray-50"
                  }`}
                  title="View editable entities"
                >
                  <div className="font-bold text-lg">{entityStats.editable}</div>
                  <div className="text-xs opacity-80">Editable</div>
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card className="w-full">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-medium text-[#00203b]">
            {contentFilter === "countries" ? "Countries" : 
             contentFilter === "entities" ? "Entities" : "Countries & Entities"}
            {statusFilter !== "all" && ` - ${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Countries List */}
          {(contentFilter === "all" || contentFilter === "countries") && (
            <div className="space-y-2 w-full mb-6">
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : filteredCountries.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No countries found</div>
              ) : (
                <>
                  {contentFilter === "all" && (
                    <div className="flex items-center gap-2 mb-3">
                      <Globe className="h-4 w-4 text-[#00203b]" />
                      <h3 className="text-sm font-medium">Countries ({filteredCountries.length})</h3>
                    </div>
                  )}
                  {filteredCountries.map((country) => (
                    <div key={country.id} className="border rounded-lg">
                      <div className="flex items-center justify-between p-3 hover:bg-accent/50">
                        <div className="flex items-center gap-3">
                          <Globe className="h-4 w-4 text-[#00203b]" />
                          <span className="font-medium text-sm">{country.name}</span>
                          <Badge variant={getStatusBadgeVariant(country.status)}>
                            {country.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select 
                            value={country.status} 
                            onValueChange={(value: Status) => updateCountryStatus(country.id, value)}
                          >
                            <SelectTrigger className="w-28 h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="editable">Editable</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* Entities-Only View */}
          {contentFilter === "entities" && (
            <div className="space-y-2 w-full">
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : filteredEntities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No entities found</div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-3">
                    <Building2 className="h-4 w-4 text-[#00203b]" />
                    <h3 className="text-sm font-medium">Entities ({filteredEntities.length})</h3>
                  </div>
                  {filteredEntities.map((entity) => {
                    const country = countries.find(c => c.id === entity.country_id)
                    return (
                      <div key={entity.id} className="border rounded-lg p-3 hover:bg-accent/50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <Building2 className="h-4 w-4 text-[#00203b]" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm">{entity.name}</span>
                                <Badge variant={getStatusBadgeVariant(entity.status)}>
                                  {entity.status}
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground">{entity.type}</div>
                              <div className="text-xs text-muted-foreground">Country: {country?.name}</div>
                              {entity.description && (
                                <div className="text-xs text-muted-foreground mt-1">{entity.description}</div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Select 
                              value={entity.status} 
                              onValueChange={(value: Status) => updateEntityStatus(entity.id, value)}
                            >
                              <SelectTrigger className="w-28 h-7 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                                <SelectItem value="editable">Editable</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
} 