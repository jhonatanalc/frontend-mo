"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  AlertTriangle,
  CheckCircle,
  Target,
  BarChart3,
  Shield,
  History,
  Eye,
} from "lucide-react"

interface BusinessRule {
  id: number
  lineOfBusiness: "Property" | "Financial Lines" | "Marine"
  subLine?: string
  parameter: string
  acceptableRange: {
    min?: number
    max?: number
    values?: string[]
  }
  weight: number
  exclusionRule: boolean
  toleranceLevel: {
    excellent: number
    good: number
    poor: number
  }
  created_by: string
  created_at: string
  updated_at: string
  version: number
  isActive: boolean
}

interface AppetiteConfiguration {
  id: number
  lineOfBusiness: "Property" | "Financial Lines" | "Marine"
  isActive: boolean
  thresholds: {
    autoApproval: number
    priorityReview: number
    suggestedDecline: number
  }
  created_by: string
  created_at: string
  updated_at: string
  version: number
}

const mockRules: BusinessRule[] = [
  {
    id: 1,
    lineOfBusiness: "Property",
    parameter: "Sum Insured (USD)",
    acceptableRange: { min: 100000, max: 10000000 },
    weight: 85,
    exclusionRule: false,
    toleranceLevel: { excellent: 90, good: 70, poor: 50 },
    created_by: "Joss Martinez",
    created_at: "2024-01-15",
    updated_at: "2024-01-20",
    version: 2,
    isActive: true,
  },
  {
    id: 2,
    lineOfBusiness: "Property",
    parameter: "Geographic Location",
    acceptableRange: { values: ["North America", "Europe", "Australia", "Chile"] },
    weight: 75,
    exclusionRule: false,
    toleranceLevel: { excellent: 95, good: 80, poor: 60 },
    created_by: "Lalo Rodriguez",
    created_at: "2024-01-10",
    updated_at: "2024-01-18",
    version: 1,
    isActive: true,
  },
  {
    id: 3,
    lineOfBusiness: "Marine",
    parameter: "Vessel Age (Years)",
    acceptableRange: { min: 0, max: 25 },
    weight: 70,
    exclusionRule: false,
    toleranceLevel: { excellent: 85, good: 65, poor: 45 },
    created_by: "Joss Martinez",
    created_at: "2024-01-12",
    updated_at: "2024-01-22",
    version: 3,
    isActive: true,
  },
  {
    id: 4,
    lineOfBusiness: "Financial Lines",
    parameter: "Annual Revenue (USD)",
    acceptableRange: { min: 1000000, max: 500000000 },
    weight: 90,
    exclusionRule: false,
    toleranceLevel: { excellent: 92, good: 75, poor: 55 },
    created_by: "Lalo Rodriguez",
    created_at: "2024-01-08",
    updated_at: "2024-01-25",
    version: 1,
    isActive: true,
  },
]

const mockConfigurations: AppetiteConfiguration[] = [
  {
    id: 1,
    lineOfBusiness: "Property",
    isActive: true,
    thresholds: { autoApproval: 90, priorityReview: 70, suggestedDecline: 50 },
    created_by: "Joss Martinez",
    created_at: "2024-01-15",
    updated_at: "2024-01-20",
    version: 2,
  },
  {
    id: 2,
    lineOfBusiness: "Marine",
    isActive: true,
    thresholds: { autoApproval: 85, priorityReview: 65, suggestedDecline: 45 },
    created_by: "Lalo Rodriguez",
    created_at: "2024-01-12",
    updated_at: "2024-01-18",
    version: 1,
  },
  {
    id: 3,
    lineOfBusiness: "Financial Lines",
    isActive: true,
    thresholds: { autoApproval: 88, priorityReview: 72, suggestedDecline: 52 },
    created_by: "Joss Martinez",
    created_at: "2024-01-10",
    updated_at: "2024-01-22",
    version: 1,
  },
]

export default function BusinessRulesPage() {
  const [rules, setRules] = useState<BusinessRule[]>(mockRules)
  const [configurations, setConfigurations] = useState<AppetiteConfiguration[]>(mockConfigurations)
  const [selectedLineOfBusiness, setSelectedLineOfBusiness] = useState<string>("all")
  const [showCreateRuleDialog, setShowCreateRuleDialog] = useState(false)
  const [showCreateConfigDialog, setShowCreateConfigDialog] = useState(false)

  const filteredRules =
    selectedLineOfBusiness === "all" ? rules : rules.filter((rule) => rule.lineOfBusiness === selectedLineOfBusiness)

  const getLineOfBusinessColor = (lob: string) => {
    switch (lob) {
      case "Property":
        return "bg-blue-100 text-blue-800"
      case "Marine":
        return "bg-green-100 text-green-800"
      case "Financial Lines":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getThresholdColor = (value: number, type: "auto" | "priority" | "decline") => {
    if (type === "auto") return value >= 85 ? "text-green-600" : "text-yellow-600"
    if (type === "priority") return value >= 70 ? "text-blue-600" : "text-orange-600"
    return value <= 55 ? "text-red-600" : "text-gray-600"
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">Business Rules & Appetite Configuration</h2>
          <p className="text-muted-foreground">
            Configure risk appetite parameters and automated decision logic for intelligent underwriting
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <History className="mr-2 h-4 w-4" />
            Version History
          </Button>
          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Business Rules</TabsTrigger>
          <TabsTrigger value="appetite">Appetite Configuration</TabsTrigger>
          <TabsTrigger value="dashboard">Appetite Dashboard</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        {/* Business Rules Tab */}
        <TabsContent value="rules" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Select value={selectedLineOfBusiness} onValueChange={setSelectedLineOfBusiness}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by Line of Business" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Lines of Business</SelectItem>
                  <SelectItem value="Property">Property</SelectItem>
                  <SelectItem value="Marine">Marine</SelectItem>
                  <SelectItem value="Financial Lines">Financial Lines</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={showCreateRuleDialog} onOpenChange={setShowCreateRuleDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Rule
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Business Rule</DialogTitle>
                </DialogHeader>
                <CreateRuleForm onClose={() => setShowCreateRuleDialog(false)} />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {filteredRules.map((rule) => (
              <Card key={rule.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold">{rule.parameter}</h3>
                        <Badge className={getLineOfBusinessColor(rule.lineOfBusiness)}>{rule.lineOfBusiness}</Badge>
                        <Badge variant={rule.isActive ? "default" : "secondary"}>
                          {rule.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {rule.exclusionRule && (
                          <Badge variant="destructive">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Exclusion Rule
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-muted-foreground">Acceptable Range</p>
                          <p className="mt-1">
                            {rule.acceptableRange.min !== undefined && rule.acceptableRange.max !== undefined
                              ? `${rule.acceptableRange.min.toLocaleString()} - ${rule.acceptableRange.max.toLocaleString()}`
                              : rule.acceptableRange.values?.join(", ") || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Weight</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${rule.weight}%` }} />
                            </div>
                            <span className="text-sm font-medium">{rule.weight}%</span>
                          </div>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Tolerance Levels</p>
                          <div className="flex items-center space-x-2 mt-1 text-xs">
                            <span className="text-green-600">Excellent: {rule.toleranceLevel.excellent}%</span>
                            <span className="text-yellow-600">Good: {rule.toleranceLevel.good}%</span>
                            <span className="text-red-600">Poor: {rule.toleranceLevel.poor}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span>Created by {rule.created_by}</span>
                        <span>Version {rule.version}</span>
                        <span>Updated {rule.updated_at}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button variant="outline" size="sm">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="mr-2 h-4 w-4" />
                        History
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Appetite Configuration Tab */}
        <TabsContent value="appetite" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">Configure decision thresholds for each line of business</p>
            <Dialog open={showCreateConfigDialog} onOpenChange={setShowCreateConfigDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  New Configuration
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Appetite Configuration</DialogTitle>
                </DialogHeader>
                <CreateConfigForm onClose={() => setShowCreateConfigDialog(false)} />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {configurations.map((config) => (
              <Card key={config.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      <span>{config.lineOfBusiness}</span>
                    </CardTitle>
                    <Badge variant={config.isActive ? "default" : "secondary"}>
                      {config.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <CardDescription>Decision thresholds and automation rules</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Auto Approval</span>
                      <span
                        className={`text-sm font-bold ${getThresholdColor(config.thresholds.autoApproval, "auto")}`}
                      >
                        ≥{config.thresholds.autoApproval}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Priority Review</span>
                      <span
                        className={`text-sm font-bold ${getThresholdColor(config.thresholds.priorityReview, "priority")}`}
                      >
                        {config.thresholds.priorityReview}% - {config.thresholds.autoApproval - 1}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Suggested Decline</span>
                      <span
                        className={`text-sm font-bold ${getThresholdColor(config.thresholds.suggestedDecline, "decline")}`}
                      >
                        &lt;{config.thresholds.suggestedDecline}%
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Version {config.version}</span>
                      <span>Updated {config.updated_at}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Edit className="mr-2 h-3 w-3" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <History className="mr-2 h-3 w-3" />
                        History
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Appetite Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  <span>Overall Appetite Health</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">92%</div>
                  <p className="text-sm text-muted-foreground">Rules are properly configured and active</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  <span>Active Rules</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Property</span>
                    <span className="text-sm font-medium">8 rules</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Marine</span>
                    <span className="text-sm font-medium">6 rules</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Financial Lines</span>
                    <span className="text-sm font-medium">5 rules</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-purple-600" />
                  <span>Recent Changes</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="font-medium">Property thresholds updated</p>
                    <p className="text-muted-foreground">2 hours ago by Joss Martinez</p>
                  </div>
                  <div>
                    <p className="font-medium">Marine rule added</p>
                    <p className="text-muted-foreground">1 day ago by Lalo Rodriguez</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Appetite Configuration Overview</CardTitle>
              <CardDescription>Visual representation of current risk appetite across all lines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {configurations.map((config) => (
                  <div key={config.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{config.lineOfBusiness}</h4>
                      <Badge variant={config.isActive ? "default" : "secondary"}>
                        {config.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="relative">
                      <div className="flex h-8 rounded-lg overflow-hidden">
                        <div
                          className="bg-red-200 flex items-center justify-center text-xs font-medium text-red-800"
                          style={{ width: `${config.thresholds.suggestedDecline}%` }}
                        >
                          Decline
                        </div>
                        <div
                          className="bg-yellow-200 flex items-center justify-center text-xs font-medium text-yellow-800"
                          style={{ width: `${config.thresholds.priorityReview - config.thresholds.suggestedDecline}%` }}
                        >
                          Review
                        </div>
                        <div
                          className="bg-green-200 flex items-center justify-center text-xs font-medium text-green-800"
                          style={{ width: `${100 - config.thresholds.autoApproval}%` }}
                        >
                          Auto Approve
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>0%</span>
                        <span>{config.thresholds.suggestedDecline}%</span>
                        <span>{config.thresholds.priorityReview}%</span>
                        <span>{config.thresholds.autoApproval}%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <History className="h-5 w-5 text-gray-600" />
                <span>Change Audit Log</span>
              </CardTitle>
              <CardDescription>
                Complete history of all changes to business rules and appetite configuration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    action: "Updated Property auto-approval threshold",
                    user: "Joss Martinez",
                    timestamp: "2024-01-25 14:30:00",
                    details: "Changed from 85% to 90%",
                    type: "threshold_update",
                  },
                  {
                    id: 2,
                    action: "Created new Marine vessel age rule",
                    user: "Lalo Rodriguez",
                    timestamp: "2024-01-24 09:15:00",
                    details: "Max age: 25 years, Weight: 70%",
                    type: "rule_creation",
                  },
                  {
                    id: 3,
                    action: "Deactivated Financial Lines revenue rule",
                    user: "Joss Martinez",
                    timestamp: "2024-01-23 16:45:00",
                    details: "Temporarily disabled for review",
                    type: "rule_deactivation",
                  },
                  {
                    id: 4,
                    action: "Updated Property geographic exclusions",
                    user: "Lalo Rodriguez",
                    timestamp: "2024-01-22 11:20:00",
                    details: "Added high-risk zones to exclusion list",
                    type: "rule_update",
                  },
                ].map((log) => (
                  <div key={log.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                    <div
                      className={`p-2 rounded-full ${
                        log.type === "rule_creation"
                          ? "bg-green-100"
                          : log.type === "rule_update"
                            ? "bg-blue-100"
                            : log.type === "rule_deactivation"
                              ? "bg-red-100"
                              : "bg-yellow-100"
                      }`}
                    >
                      {log.type === "rule_creation" ? (
                        <Plus className="h-4 w-4 text-green-600" />
                      ) : log.type === "rule_update" ? (
                        <Edit className="h-4 w-4 text-blue-600" />
                      ) : log.type === "rule_deactivation" ? (
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                      ) : (
                        <Settings className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{log.action}</h4>
                        <span className="text-sm text-muted-foreground">{log.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                      <p className="text-xs text-muted-foreground mt-2">by {log.user}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {/* Padding at the bottom for better scroll experience */}
      <div className="pb-6"></div>
    </div>
  )
}

// Create Rule Form Component
function CreateRuleForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    lineOfBusiness: "",
    parameter: "",
    rangeType: "numeric",
    minValue: "",
    maxValue: "",
    values: "",
    weight: [75],
    exclusionRule: false,
    excellent: [90],
    good: [70],
    poor: [50],
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lineOfBusiness">Line of Business</Label>
          <Select
            value={formData.lineOfBusiness}
            onValueChange={(value) => setFormData({ ...formData, lineOfBusiness: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select line of business" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Property">Property</SelectItem>
              <SelectItem value="Marine">Marine</SelectItem>
              <SelectItem value="Financial Lines">Financial Lines</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="parameter">Parameter Name</Label>
          <Input
            id="parameter"
            placeholder="e.g., Sum Insured (USD)"
            value={formData.parameter}
            onChange={(e) => setFormData({ ...formData, parameter: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Range Type</Label>
        <Select value={formData.rangeType} onValueChange={(value) => setFormData({ ...formData, rangeType: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="numeric">Numeric Range</SelectItem>
            <SelectItem value="categorical">Categorical Values</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.rangeType === "numeric" ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="minValue">Minimum Value</Label>
            <Input
              id="minValue"
              type="number"
              placeholder="0"
              value={formData.minValue}
              onChange={(e) => setFormData({ ...formData, minValue: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxValue">Maximum Value</Label>
            <Input
              id="maxValue"
              type="number"
              placeholder="1000000"
              value={formData.maxValue}
              onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="values">Acceptable Values</Label>
          <Textarea
            id="values"
            placeholder="Enter comma-separated values (e.g., North America, Europe, Australia)"
            value={formData.values}
            onChange={(e) => setFormData({ ...formData, values: e.target.value })}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Weight: {formData.weight[0]}%</Label>
        <Slider
          value={formData.weight}
          onValueChange={(value) => setFormData({ ...formData, weight: value })}
          max={100}
          step={5}
          className="w-full"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="exclusionRule"
          checked={formData.exclusionRule}
          onCheckedChange={(checked) => setFormData({ ...formData, exclusionRule: checked })}
        />
        <Label htmlFor="exclusionRule">This is an exclusion rule (automatic decline)</Label>
      </div>

      <div className="space-y-4">
        <Label>Tolerance Levels</Label>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-sm">Excellent: {formData.excellent[0]}%</Label>
            <Slider
              value={formData.excellent}
              onValueChange={(value) => setFormData({ ...formData, excellent: value })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm">Good: {formData.good[0]}%</Label>
            <Slider
              value={formData.good}
              onValueChange={(value) => setFormData({ ...formData, good: value })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm">Poor: {formData.poor[0]}%</Label>
            <Slider
              value={formData.poor}
              onValueChange={(value) => setFormData({ ...formData, poor: value })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onClose}>Create Rule</Button>
      </div>
    </div>
  )
}

// Create Config Form Component
function CreateConfigForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    lineOfBusiness: "",
    autoApproval: [90],
    priorityReview: [70],
    suggestedDecline: [50],
  })

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="lineOfBusiness">Line of Business</Label>
        <Select
          value={formData.lineOfBusiness}
          onValueChange={(value) => setFormData({ ...formData, lineOfBusiness: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select line of business" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Property">Property</SelectItem>
            <SelectItem value="Marine">Marine</SelectItem>
            <SelectItem value="Financial Lines">Financial Lines</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <Label>Decision Thresholds</Label>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm text-green-600">Auto Approval Threshold: ≥{formData.autoApproval[0]}%</Label>
            <Slider
              value={formData.autoApproval}
              onValueChange={(value) => setFormData({ ...formData, autoApproval: value })}
              min={80}
              max={100}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Submissions scoring above this threshold will be automatically approved
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-blue-600">
              Priority Review Threshold: {formData.priorityReview[0]}% - {formData.autoApproval[0] - 1}%
            </Label>
            <Slider
              value={formData.priorityReview}
              onValueChange={(value) => setFormData({ ...formData, priorityReview: value })}
              min={60}
              max={85}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">Submissions in this range require human review</p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-red-600">
              Suggested Decline Threshold: &lt;{formData.suggestedDecline[0]}%
            </Label>
            <Slider
              value={formData.suggestedDecline}
              onValueChange={(value) => setFormData({ ...formData, suggestedDecline: value })}
              min={30}
              max={70}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Submissions below this threshold will be suggested for decline
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium mb-2">Preview</h4>
        <div className="relative">
          <div className="flex h-6 rounded overflow-hidden">
            <div
              className="bg-red-200 flex items-center justify-center text-xs font-medium text-red-800"
              style={{ width: `${formData.suggestedDecline[0]}%` }}
            >
              Decline
            </div>
            <div
              className="bg-yellow-200 flex items-center justify-center text-xs font-medium text-yellow-800"
              style={{ width: `${formData.priorityReview[0] - formData.suggestedDecline[0]}%` }}
            >
              Review
            </div>
            <div
              className="bg-green-200 flex items-center justify-center text-xs font-medium text-green-800"
              style={{ width: `${100 - formData.autoApproval[0]}%` }}
            >
              Auto Approve
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onClose}>Create Configuration</Button>
      </div>
    </div>
  )
}
