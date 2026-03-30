"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"
import { getSupabaseClient } from "@/lib/supabase/client"
import type { Country } from "@/lib/services/database-service"

export function CountriesTable() {
  const [countries, setCountries] = useState<Country[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null)
  const [newCountry, setNewCountry] = useState({
    name: "",
    code: "",
    region: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const supabase = getSupabaseClient()

  useEffect(() => {
    fetchCountries()
  }, [])

  const fetchCountries = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase.from("countries").select("*").order("name")

      if (error) {
        throw error
      }

      setCountries(data || [])
    } catch (error) {
      console.error("Error fetching countries:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCountry = async () => {
    setIsSubmitting(true)
    try {
      const { data, error } = await supabase
        .from("countries")
        .insert({
          name: newCountry.name,
          code: newCountry.code,
          region: newCountry.region,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      setCountries([...countries, data])
      setNewCountry({ name: "", code: "", region: "" })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error("Error adding country:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditCountry = async () => {
    if (!selectedCountry) return

    setIsSubmitting(true)
    try {
      const { data, error } = await supabase
        .from("countries")
        .update({
          name: selectedCountry.name,
          code: selectedCountry.code,
          region: selectedCountry.region,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedCountry.id)
        .select()
        .single()

      if (error) {
        throw error
      }

      setCountries(countries.map((country) => (country.id === selectedCountry.id ? data : country)))
      setIsEditDialogOpen(false)
    } catch (error) {
      console.error("Error updating country:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCountry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this country? This action cannot be undone.")) {
      return
    }

    try {
      const { error } = await supabase.from("countries").delete().eq("id", id)

      if (error) {
        throw error
      }

      setCountries(countries.filter((country) => country.id !== id))
    } catch (error) {
      console.error("Error deleting country:", error)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div>
          <h2 className="text-xl font-bold">Countries</h2>
          <p className="text-sm text-muted-foreground">Manage countries and their legal frameworks</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#00203b] hover:bg-[#003b6f]">
              <Plus className="mr-2 h-4 w-4" /> Add Country
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Country</DialogTitle>
              <DialogDescription>Add a new country to the database. You can add entity types later.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newCountry.name}
                  onChange={(e) => setNewCountry({ ...newCountry, name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">
                  Code
                </Label>
                <Input
                  id="code"
                  value={newCountry.code}
                  onChange={(e) => setNewCountry({ ...newCountry, code: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="region" className="text-right">
                  Region
                </Label>
                <Input
                  id="region"
                  value={newCountry.region}
                  onChange={(e) => setNewCountry({ ...newCountry, region: e.target.value })}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleAddCountry} className="bg-[#00203b] hover:bg-[#003b6f]" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Country"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Country</DialogTitle>
              <DialogDescription>Update country information.</DialogDescription>
            </DialogHeader>
            {selectedCountry && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-name" className="text-right">
                    Name
                  </Label>
                  <Input
                    id="edit-name"
                    value={selectedCountry.name}
                    onChange={(e) => setSelectedCountry({ ...selectedCountry, name: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-code" className="text-right">
                    Code
                  </Label>
                  <Input
                    id="edit-code"
                    value={selectedCountry.code}
                    onChange={(e) => setSelectedCountry({ ...selectedCountry, code: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-region" className="text-right">
                    Region
                  </Label>
                  <Input
                    id="edit-region"
                    value={selectedCountry.region}
                    onChange={(e) => setSelectedCountry({ ...selectedCountry, region: e.target.value })}
                    className="col-span-3"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleEditCountry} className="bg-[#00203b] hover:bg-[#003b6f]" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Country"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Entity Types</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex justify-center items-center">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    <span>Loading countries...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : countries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  No countries found. Add a country to get started.
                </TableCell>
              </TableRow>
            ) : (
              countries.map((country) => (
                <TableRow key={country.id}>
                  <TableCell className="font-medium">{country.name}</TableCell>
                  <TableCell>{country.code}</TableCell>
                  <TableCell>{country.region}</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>{new Date(country.updated_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setSelectedCountry(country)
                          setIsEditDialogOpen(true)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleDeleteCountry(country.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
