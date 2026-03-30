"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ReviewForm() {
  const [country, setCountry] = useState<string>("")
  const [entityType, setEntityType] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<null | {
    requirements: string[]
    compliance: string[]
    governance: string[]
  }>(null)

  const handleSubmit = () => {
    if (!country || !entityType) return

    setIsLoading(true)

    // Simulate API call to RAG system
    setTimeout(() => {
      setResults({
        requirements: [
          "Registration with the national registry within 30 days of formation",
          "Annual financial reporting to tax authorities",
          "Minimum of 3 board members required",
          "Articles of incorporation must specify charitable purpose",
        ],
        compliance: [
          "Annual tax filings due by March 31st",
          "Public disclosure of financial information",
          "Restrictions on political activities",
          "Donor acknowledgment requirements",
        ],
        governance: [
          "Board must meet at least quarterly",
          "Conflict of interest policy required",
          "Executive compensation must be reasonable and documented",
          "Records retention policy recommended",
        ],
      })
      setIsLoading(false)
    }, 1500)
  }

  return (
    <Card className="border-[#00203b]/20">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="country">
                <SelectValue placeholder="Select a country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="us">United States</SelectItem>
                <SelectItem value="ca">Canada</SelectItem>
                <SelectItem value="uk">United Kingdom</SelectItem>
                <SelectItem value="au">Australia</SelectItem>
                <SelectItem value="fr">France</SelectItem>
                <SelectItem value="de">Germany</SelectItem>
              </SelectContent>
            </Select>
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
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!country || !entityType || isLoading}
          className="w-full bg-[#00203b] hover:bg-[#003b6f]"
        >
          {isLoading ? "Loading..." : "Review Legal Requirements"}
        </Button>

        {results && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-[#00203b] mb-4">Legal Requirements</h2>
            <Tabs defaultValue="requirements" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="requirements">Requirements</TabsTrigger>
                <TabsTrigger value="compliance">Compliance</TabsTrigger>
                <TabsTrigger value="governance">Governance</TabsTrigger>
              </TabsList>
              <TabsContent value="requirements" className="mt-4">
                <ul className="list-disc pl-5 space-y-2">
                  {results.requirements.map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="compliance" className="mt-4">
                <ul className="list-disc pl-5 space-y-2">
                  {results.compliance.map((comp, index) => (
                    <li key={index}>{comp}</li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="governance" className="mt-4">
                <ul className="list-disc pl-5 space-y-2">
                  {results.governance.map((gov, index) => (
                    <li key={index}>{gov}</li>
                  ))}
                </ul>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
