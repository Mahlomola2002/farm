import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Building, Shield, Wrench } from "lucide-react"

export function StakeholderView() {
  return (
    <div className="space-y-6">
      <Card className="bg-white border-emerald-200">
        <CardHeader>
          <CardTitle className="text-emerald-800">Stakeholder Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="farm-owner" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="farm-owner" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Farm Owner
              </TabsTrigger>
              <TabsTrigger value="worker" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                Worker
              </TabsTrigger>
              <TabsTrigger value="insurer" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Insurer
              </TabsTrigger>
              <TabsTrigger value="vendor" className="flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Vendor
              </TabsTrigger>
            </TabsList>

            <TabsContent value="farm-owner" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Business Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Revenue This Month</span>
                        <span className="font-medium">R 45,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Operational Costs</span>
                        <span className="font-medium">R 12,500</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Efficiency Score</span>
                        <Badge variant="default">87%</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Risk Assessment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Weather Risk</span>
                        <Badge variant="secondary">Low</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Crop Health</span>
                        <Badge variant="default">Good</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Equipment Status</span>
                        <Badge variant="destructive">Attention Needed</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="worker" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Imisebenzi Yanamuhla (Today's Tasks)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                      <div>
                        <p className="font-medium text-red-800">Isidingo Samanzi - South Field B2</p>
                        <p className="text-sm text-red-600">Umhlaba womile kakhulu. Kufanele unikeze amanzi.</p>
                      </div>
                      <Badge variant="destructive">Okuphuthumayo</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div>
                        <p className="font-medium text-yellow-800">Hlola Izifuyo</p>
                        <p className="text-sm text-yellow-600">Bheka amanzi nezidlo zezifuyo ekuseni.</p>
                      </div>
                      <Badge variant="secondary">Isikhathi</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                      <div>
                        <p className="font-medium text-green-800">Vuna Amabele</p>
                        <p className="text-sm text-green-600">North Field A1 kulungele ukuvunwa.</p>
                      </div>
                      <Badge variant="default">Kulungile</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="insurer" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Risk Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Claim Probability</span>
                        <Badge variant="default">12%</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Environmental Risk</span>
                        <Badge variant="secondary">Medium</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Compliance Score</span>
                        <Badge variant="default">94%</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Policy Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Premium Status</span>
                        <Badge variant="default">Current</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Coverage</span>
                        <span className="font-medium">R 2.5M</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Next Review</span>
                        <span className="text-sm">Mar 2025</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="vendor" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Equipment Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Active Sensors</span>
                        <Badge variant="default">12/15</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Maintenance Due</span>
                        <Badge variant="destructive">3 Units</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Battery Status</span>
                        <Badge variant="secondary">Good</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Service Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Uptime</span>
                        <Badge variant="default">98.5%</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Data Quality</span>
                        <Badge variant="default">Excellent</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Support Tickets</span>
                        <span className="font-medium">2 Open</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
