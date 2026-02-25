"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Plus, Edit, Trash2, Users, Tractor, Sprout } from "lucide-react"

// Mock farm management data
const farmSections = [
  {
    id: "section-a",
    name: "Section A - Corn Field",
    area: 25.5,
    crop: "Corn",
    planted_date: "2024-01-15",
    expected_harvest: "2024-06-15",
    sensors: 8,
    status: "healthy",
    notes: "Regular irrigation schedule, good growth progress",
  },
  {
    id: "section-b",
    name: "Section B - Wheat Field",
    area: 18.2,
    crop: "Wheat",
    planted_date: "2024-02-01",
    expected_harvest: "2024-07-01",
    sensors: 6,
    status: "attention",
    notes: "Monitor soil moisture levels closely",
  },
  {
    id: "greenhouse-1",
    name: "Greenhouse 1 - Tomatoes",
    area: 5.0,
    crop: "Tomatoes",
    planted_date: "2024-01-10",
    expected_harvest: "2024-04-10",
    sensors: 4,
    status: "healthy",
    notes: "Climate controlled environment, optimal conditions",
  },
]

const livestock = [
  {
    id: "cattle-1",
    type: "Cattle",
    count: 45,
    breed: "Holstein",
    location: "Paddock A",
    health_status: "healthy",
    last_checkup: "2024-01-20",
    notes: "Regular feeding schedule, good body condition",
  },
  {
    id: "sheep-1",
    type: "Sheep",
    count: 120,
    breed: "Merino",
    location: "Paddock B",
    health_status: "healthy",
    last_checkup: "2024-01-18",
    notes: "Wool quality excellent, ready for shearing",
  },
]

const equipment = [
  {
    id: "tractor-1",
    name: "John Deere 6120M",
    type: "Tractor",
    status: "operational",
    last_maintenance: "2024-01-10",
    next_maintenance: "2024-04-10",
    location: "Equipment Shed A",
    notes: "Regular service completed, all systems operational",
  },
  {
    id: "harvester-1",
    name: "Case IH Axial-Flow 250",
    type: "Harvester",
    status: "maintenance",
    last_maintenance: "2024-01-05",
    next_maintenance: "2024-02-05",
    location: "Equipment Shed B",
    notes: "Scheduled maintenance in progress",
  },
]

export default function FarmManagementPage() {
  const [activeTab, setActiveTab] = useState("sections")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "healthy":
      case "operational":
        return <Badge className="bg-green-600/20 text-green-400 border-green-600/30">Healthy</Badge>
      case "attention":
        return <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">Attention</Badge>
      case "maintenance":
        return <Badge className="bg-blue-600/20 text-blue-400 border-blue-600/30">Maintenance</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Farm Management</h1>
          <p className="text-muted-foreground">Manage farm sections, livestock, and equipment</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="section">Farm Section</SelectItem>
                    <SelectItem value="livestock">Livestock</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Enter name" />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Additional notes" />
              </div>
              <Button onClick={() => setIsAddDialogOpen(false)} className="w-full">
                Add Item
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Farm Sections</p>
                <p className="text-2xl font-bold text-foreground">{farmSections.length}</p>
                <p className="text-sm text-muted-foreground">48.7 hectares total</p>
              </div>
              <MapPin className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Livestock</p>
                <p className="text-2xl font-bold text-foreground">165</p>
                <p className="text-sm text-muted-foreground">2 groups</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Equipment</p>
                <p className="text-2xl font-bold text-foreground">{equipment.length}</p>
                <p className="text-sm text-muted-foreground">1 in maintenance</p>
              </div>
              <Tractor className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-400">Active Crops</p>
                <p className="text-2xl font-bold text-foreground">3</p>
                <p className="text-sm text-muted-foreground">Growing season</p>
              </div>
              <Sprout className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sections">Farm Sections</TabsTrigger>
          <TabsTrigger value="livestock">Livestock</TabsTrigger>
          <TabsTrigger value="equipment">Equipment</TabsTrigger>
        </TabsList>

        <TabsContent value="sections" className="space-y-4">
          <div className="grid gap-4">
            {farmSections.map((section) => (
              <Card key={section.id} className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-foreground">{section.name}</h3>
                        {getStatusBadge(section.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Area</p>
                          <p className="font-medium text-foreground">{section.area} hectares</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Crop</p>
                          <p className="font-medium text-foreground">{section.crop}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Planted</p>
                          <p className="font-medium text-foreground">
                            {new Date(section.planted_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Sensors</p>
                          <p className="font-medium text-foreground">{section.sensors} active</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{section.notes}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="livestock" className="space-y-4">
          <div className="grid gap-4">
            {livestock.map((animal) => (
              <Card key={animal.id} className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-foreground">
                          {animal.type} - {animal.breed}
                        </h3>
                        {getStatusBadge(animal.health_status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Count</p>
                          <p className="font-medium text-foreground">{animal.count} animals</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Location</p>
                          <p className="font-medium text-foreground">{animal.location}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Last Checkup</p>
                          <p className="font-medium text-foreground">
                            {new Date(animal.last_checkup).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Health</p>
                          <p className="font-medium text-foreground">{animal.health_status}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{animal.notes}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="equipment" className="space-y-4">
          <div className="grid gap-4">
            {equipment.map((item) => (
              <Card key={item.id} className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-foreground">{item.name}</h3>
                        {getStatusBadge(item.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Type</p>
                          <p className="font-medium text-foreground">{item.type}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Location</p>
                          <p className="font-medium text-foreground">{item.location}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Last Service</p>
                          <p className="font-medium text-foreground">
                            {new Date(item.last_maintenance).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Next Service</p>
                          <p className="font-medium text-foreground">
                            {new Date(item.next_maintenance).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.notes}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
