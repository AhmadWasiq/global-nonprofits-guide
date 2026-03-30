"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface ComparisonData {
  category: string
  items: {
    name: string
    countries: {
      [key: string]: {
        requirement: string
        status: "required" | "optional" | "prohibited" | "varies"
      }
    }
  }[]
}

export function CompareForm() {
  const [countries, setCountries] = useState<string[]>([])
  const [entityType, setEntityType] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [comparisonData, setComparisonData] = useState<ComparisonData[] | null>(null)

  const availableCountries = [
    { id: "us", name: "United States" },
    { id: "ca", name: "Canada" },
    { id: "uk", name: "United Kingdom" },
    { id: "au", name: "Australia" },
    { id: "fr", name: "France" },
    { id: "de", name: "Germany" },
  ]

  const handleCountryToggle = (countryId: string) => {
    setCountries((prev) => (prev.includes(countryId) ? prev.filter((id) => id !== countryId) : [...prev, countryId]))
  }

  const handleSubmit = () => {
    if (countries.length < 2 || !entityType) return

    setIsLoading(true)

    // Simulate API call to RAG system
    setTimeout(() => {
      setComparisonData([
        {
          category: "Registration Requirements",
          items: [
            {
              name: "Government Registration",
              countries: {
                us: { requirement: "Federal and state filing required", status: "required" },
                ca: { requirement: "Federal and provincial filing required", status: "required" },
                uk: { requirement: "Registration with Charity Commission", status: "required" },
              },
            },
            {
              name: "Minimum Board Members",
              countries: {
                us: { requirement: "At least 3 directors required", status: "required" },
                ca: { requirement: "At least 3 directors required", status: "required" },
                uk: { requirement: "At least 1 trustee required", status: "required" },
              },
            },
            {
              name: "Initial Capital Requirement",
              countries: {
                us: { requirement: "No minimum", status: "optional" },
                ca: { requirement: "No minimum", status: "optional" },
                uk: { requirement: "No minimum", status: "optional" },
              },
            },
          ],
        },
        {
          category: "Reporting Requirements",
          items: [
            {
              name: "Annual Financial Reports",
              countries: {
                us: { requirement: "Form 990 series", status: "required" },
                ca: { requirement: "T3010 Information Return", status: "required" },
                uk: { requirement: "Annual Return and Accounts", status: "required" },
              },
            },
            {
              name: "Public Disclosure",
              countries: {
                us: { requirement: "Form 990 publicly available", status: "required" },
                ca: { requirement: "T3010 publicly available", status: "required" },
                uk: { requirement: "Annual accounts publicly available", status: "required" },
              },
            },
          ],
        },
      ])
      setIsLoading(false)
    }, 1500)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "required":
        return "text-green-600"
      case "optional":
        return "text-blue-600"
      case "prohibited":
        return "text-red-600"
      case "varies":
        return "text-amber-600"
      default:
        return ""
    }
  }

  return (
    <Card className="border-[#00203b]/20">
      <CardContent className="p-6">
        <div className="space-y-6">
          <div>
            <Label className="text-base">Select Countries to Compare (minimum 2)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
              {availableCountries.map((country) => (
                <div key={country.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`country-${country.id}`}
                    checked={countries.includes(country.id)}
                    onCheckedChange={() => handleCountryToggle(country.id)}
                  />
                  <Label htmlFor={`country-${country.id}`}>{country.name}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="entity-type">Entity Type</Label>
            <Select value={entityType} onValueChange={setEntityType}>
              <SelectTrigger id="entity-type">
                <SelectValue placeholder="Select an entity type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="501c3">501(c)(3) Public Charity</SelectItem>
                <SelectItem value="501c4">501(c)(4) Social Welfare</SelectItem>
                <SelectItem value="foundation">Private Foundation</SelectItem>
                <SelectItem value="association">Association</SelectItem>
                <SelectItem value="trust">Charitable Trust</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={countries.length < 2 || !entityType || isLoading}
            className="w-full bg-[#00203b] hover:bg-[#003b6f]"
          >
            {isLoading ? "Loading..." : "Compare Legal Requirements"}
          </Button>
        </div>

        {comparisonData && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-[#00203b] mb-4">Comparison Results</h2>

            {comparisonData.map((category, categoryIndex) => (
              <div key={categoryIndex} className="mb-8">
                <h3 className="text-xl font-semibold text-[#00203b] mb-3">{category.category}</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Requirement</TableHead>
                        {countries.map((countryId) => {
                          const country = availableCountries.find((c) => c.id === countryId)
                          return <TableHead key={countryId}>{country?.name}</TableHead>
                        })}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {category.items.map((item, itemIndex) => (
                        <TableRow key={itemIndex}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          {countries.map((countryId) => {
                            const countryData = item.countries[countryId]
                            return (
                              <TableCell key={countryId}>
                                {countryData ? (
                                  <>
                                    <div>{countryData.requirement}</div>
                                    <div className={`text-sm font-medium ${getStatusColor(countryData.status)}`}>
                                      {countryData.status.charAt(0).toUpperCase() + countryData.status.slice(1)}
                                    </div>
                                  </>
                                ) : (
                                  "Data not available"
                                )}
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
