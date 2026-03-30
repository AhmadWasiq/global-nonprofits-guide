import { Progress } from "@/components/ui/progress"

export function PopularTopics() {
  const topics = [
    {
      id: 1,
      name: "Registration Requirements",
      percentage: 78,
    },
    {
      id: 2,
      name: "Tax Exemption",
      percentage: 65,
    },
    {
      id: 3,
      name: "Annual Reporting",
      percentage: 52,
    },
    {
      id: 4,
      name: "Board Governance",
      percentage: 45,
    },
    {
      id: 5,
      name: "International Operations",
      percentage: 38,
    },
  ]

  return (
    <div className="space-y-4">
      {topics.map((topic) => (
        <div key={topic.id} className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{topic.name}</p>
            <p className="text-sm text-muted-foreground">{topic.percentage}%</p>
          </div>
          <Progress value={topic.percentage} className="h-2" />
        </div>
      ))}
    </div>
  )
}
