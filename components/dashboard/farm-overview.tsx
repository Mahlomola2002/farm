import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Wheat, Cog as Cow } from "lucide-react"
import type { Farm } from "@/lib/mock-data"

interface FarmOverviewProps {
  farm: Farm
}

export function FarmOverview({ farm }: FarmOverviewProps) {
  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200">
      <CardHeader>
        <CardTitle className="text-emerald-800 flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          {farm.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Wheat className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-800">Crops</span>
            </div>
            <p className="text-sm text-gray-600">{farm.crop_type}</p>
            <Badge variant="secondary">{farm.size_hectares} hectares</Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Cow className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-800">Livestock</span>
            </div>
            <p className="text-sm text-gray-600">{farm.livestock_count} animals</p>
            <Badge variant="default">Active</Badge>
          </div>
        </div>
        <div className="pt-2 border-t border-emerald-200">
          <p className="text-xs text-gray-500">{farm.location}</p>
        </div>
      </CardContent>
    </Card>
  )
}
