"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { CheckCircle, Clock, AlertTriangle, MapPin, Calendar } from "lucide-react"

interface WorkerDashboardProps {
  tasks: Array<{
    id: string
    title: string
    description: string
    priority: string
    location: string
    estimated_time: number
    completed: boolean
  }>
  alerts: Array<{
    id: string
    severity: string
    title: string
    location: string
    description: string
  }>
  language: string
}

export function WorkerDashboard({ tasks, alerts, language }: WorkerDashboardProps) {
  const completedTasks = tasks.filter((task) => task.completed).length
  const totalTasks = tasks.length
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  const getTaskText = (key: string) => {
    const translations: any = {
      en: {
        todaysTasks: "Today's Tasks",
        tasksCompleted: "Tasks Completed",
        urgentAlerts: "Urgent Alerts",
        taskList: "Task List",
        priorityAreas: "Priority Areas",
        highPriority: "High Priority",
        mediumPriority: "Medium Priority",
        lowPriority: "Low Priority",
        completed: "Completed",
        pending: "Pending",
        location: "Location",
        estimatedTime: "Est. Time",
        minutes: "min",
        markComplete: "Mark Complete",
        requiresAttention: "Requires Attention",
      },
      zu: {
        todaysTasks: "Imisebenzi Yanamuhla",
        tasksCompleted: "Imisebenzi Eqediwe",
        urgentAlerts: "Izexwayiso Eziphuthumayo",
        taskList: "Uhlu Lwemisebenzi",
        priorityAreas: "Izindawo Ezibalulekile",
        highPriority: "Okubaluleke Kakhulu",
        mediumPriority: "Okubaluleke Kancane",
        lowPriority: "Okungabalulekile",
        completed: "Kuqediwe",
        pending: "Kulindile",
        location: "Indawo",
        estimatedTime: "Isikhathi",
        minutes: "amaminithi",
        markComplete: "Maka Kuqedile",
        requiresAttention: "Kudinga Ukunakwa",
      },
      xh: {
        todaysTasks: "Imisebenzi Yanamhlanje",
        tasksCompleted: "Imisebenzi Egqityiweyo",
        urgentAlerts: "Izilumkiso Ezikhawulezayo",
        taskList: "Uluhlu Lwemisebenzi",
        priorityAreas: "Iindawo Ezibalulekileyo",
        highPriority: "Okubaluleke Kakhulu",
        mediumPriority: "Okubaluleke Kancinci",
        lowPriority: "Okungabalulekanga",
        completed: "Kugqityiwe",
        pending: "Kulindile",
        location: "Indawo",
        estimatedTime: "Ixesha",
        minutes: "imizuzu",
        markComplete: "Phawula Njengokugqityiweyo",
        requiresAttention: "Kufuna Ingqalelo",
      },
      af: {
        todaysTasks: "Vandag se Take",
        tasksCompleted: "Take Voltooi",
        urgentAlerts: "Dringende Waarskuwings",
        taskList: "Taak Lys",
        priorityAreas: "Prioriteit Areas",
        highPriority: "Hoë Prioriteit",
        mediumPriority: "Medium Prioriteit",
        lowPriority: "Lae Prioriteit",
        completed: "Voltooi",
        pending: "Hangend",
        location: "Ligging",
        estimatedTime: "Geskatte Tyd",
        minutes: "min",
        markComplete: "Merk as Voltooi",
        requiresAttention: "Vereis Aandag",
      },
    }
    return translations[language]?.[key] || translations.en[key]
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <div className="space-y-6">
      {/* Daily Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{getTaskText("todaysTasks")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
            <div className="text-xs text-muted-foreground">
              {completedTasks} {getTaskText("completed").toLowerCase()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{getTaskText("tasksCompleted")}</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(0)}%</div>
            <div className="text-xs text-muted-foreground">
              {completedTasks} / {totalTasks}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{getTaskText("urgentAlerts")}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <div className="text-xs text-muted-foreground">
              {alerts.length > 0 ? getTaskText("requiresAttention") : "All Clear"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task List */}
      <Card>
        <CardHeader>
          <CardTitle>{getTaskText("taskList")}</CardTitle>
          <CardDescription>
            {getTaskText("priorityAreas")} - {new Date().toLocaleDateString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className={`p-4 border rounded-lg ${task.completed ? "bg-muted/50" : ""}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Checkbox checked={task.completed} className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                          {task.title}
                        </h4>
                        <Badge variant={getPriorityColor(task.priority)}>
                          {task.priority === "high"
                            ? getTaskText("highPriority")
                            : task.priority === "medium"
                              ? getTaskText("mediumPriority")
                              : getTaskText("lowPriority")}
                        </Badge>
                      </div>
                      <p className={`text-sm mb-2 ${task.completed ? "text-muted-foreground" : ""}`}>
                        {task.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span>{task.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>
                            {task.estimated_time} {getTaskText("minutes")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {!task.completed && (
                    <Button size="sm" variant="outline">
                      {getTaskText("markComplete")}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Priority Alerts */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              {getTaskText("urgentAlerts")}
            </CardTitle>
            <CardDescription>{getTaskText("requiresAttention")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="p-3 border rounded-lg border-orange-200 bg-orange-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                      <div>
                        <h4 className="font-medium">{alert.title}</h4>
                        <p className="text-sm text-muted-foreground mb-1">{alert.description}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{alert.location}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="destructive">{alert.severity}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
