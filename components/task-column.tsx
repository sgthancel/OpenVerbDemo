"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, GripVertical, Trash2, Circle } from "lucide-react"
import type { Task } from "@/components/project-board"

interface TaskColumnProps {
  title: string
  status: "todo" | "in_progress" | "done"
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onStatusChange: (taskId: number, newStatus: "todo" | "in_progress" | "done") => void
  onAddTask: () => void
  onDeleteTask: (taskId: number) => void
}

export function TaskColumn({
  title,
  status,
  tasks,
  onTaskClick,
  onStatusChange,
  onAddTask,
  onDeleteTask,
}: TaskColumnProps) {
  const handleDragStart = (e: React.DragEvent, task: Task) => {
    e.dataTransfer.setData("taskId", task.id.toString())
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const taskId = Number.parseInt(e.dataTransfer.getData("taskId"))
    const task = tasks.find((t) => t.id === taskId)
    if (!task || task.status === status) return

    onStatusChange(taskId, status)
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-blue-600 bg-blue-50 border-blue-200"
      default:
        return "text-muted-foreground bg-muted border-border"
    }
  }

  return (
    <div className="flex-shrink-0 w-72 sm:w-80">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground text-sm sm:text-base">{title}</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{tasks.length}</span>
          </div>
          <Button size="icon" variant="ghost" onClick={onAddTask} className="h-8 w-8">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div
          className="space-y-2 min-h-[200px] p-2 bg-muted/20 rounded-lg border-2 border-dashed border-border/50"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {tasks.map((task) => (
            <Card
              key={task.id}
              draggable
              onDragStart={(e) => handleDragStart(e, task)}
              className="group cursor-move hover:shadow-sm active:shadow-md active:scale-[0.98] transition-all"
            >
              <div className="p-3 sm:p-4 space-y-2">
                <div className="flex items-start gap-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0" onClick={() => onTaskClick(task)}>
                    <h4 className="font-medium text-sm text-foreground break-words">{task.title}</h4>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2 break-words">{task.description}</p>
                    )}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteTask(task.id)
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {task.priority && (
                    <div
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs ${getPriorityColor(task.priority)}`}
                    >
                      <Circle className="w-2 h-2 fill-current" />
                      <span className="capitalize">{task.priority}</span>
                    </div>
                  )}
                  {task.notes && task.notes.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      {task.notes.length} note{task.notes.length !== 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
