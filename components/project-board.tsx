"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { TaskColumn } from "@/components/task-column"
import { TaskDetailsModal } from "@/components/task-details-modal"
import { loadState, executeAction } from "@/lib/openverb-executor"

export interface Task {
  id: number
  title: string
  description?: string
  status: "todo" | "in_progress" | "done"
  priority?: "low" | "medium" | "high"
  notes?: string[]
}

interface ProjectBoardProps {
  projectId: number
  onBack: () => void
  onActionGenerated: (action: any) => void
}

export function ProjectBoard({ projectId, onBack, onActionGenerated }: ProjectBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [projectName, setProjectName] = useState("")
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  useEffect(() => {
    const loadTasks = () => {
      const state = loadState()
      const project = state.projects.find((p) => p.id === projectId)
      setProjectName(project?.name || "Project")

      const projectTasks = state.tasks
        .filter((t) => t.projectId === projectId)
        .map((t) => ({
          ...t,
          notes: [],
        }))
      setTasks(projectTasks)
    }

    loadTasks()

    window.addEventListener("openverb-state-changed", loadTasks)

    return () => {
      window.removeEventListener("openverb-state-changed", loadTasks)
    }
  }, [projectId])

  const handleStatusChange = (taskId: number, newStatus: "todo" | "in_progress" | "done") => {
    const oldTask = tasks.find((t) => t.id === taskId)

    const action = {
      namespace: "openverb.core",
      verb: "move_item",
      params: {
        collection: "tasks",
        id: taskId,
        from: oldTask?.status,
        to: newStatus,
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    const projectTasks = newState.tasks.filter((t) => t.projectId === projectId).map((t) => ({ ...t, notes: [] }))
    setTasks(projectTasks)

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
    })

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  const handleAddTask = (status: "todo" | "in_progress" | "done") => {
    const action = {
      namespace: "openverb.core",
      verb: "create_item",
      params: {
        collection: "tasks",
        data: {
          projectId,
          title: "New Task",
          description: "",
          status,
          priority: "medium",
        },
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    const projectTasks = newState.tasks.filter((t) => t.projectId === projectId).map((t) => ({ ...t, notes: [] }))
    setTasks(projectTasks)

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
      result: action.result,
    })

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  const handleDeleteTask = (taskId: number) => {
    const action = {
      namespace: "openverb.core",
      verb: "delete_item",
      params: {
        collection: "tasks",
        id: taskId,
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    const projectTasks = newState.tasks.filter((t) => t.projectId === projectId).map((t) => ({ ...t, notes: [] }))
    setTasks(projectTasks)

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
      result: action.result,
    })

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  const handleUpdateTask = (taskId: number, updates: Partial<Task>) => {
    const action = {
      namespace: "openverb.core",
      verb: "update_item",
      params: {
        collection: "tasks",
        id: taskId,
        data: updates,
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    const projectTasks = newState.tasks.filter((t) => t.projectId === projectId).map((t) => ({ ...t, notes: [] }))
    setTasks(projectTasks)

    // Update selected task if it's the one being updated
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, ...updates })
    }

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
      result: action.result,
    })

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  // Note: Notes functionality is placeholder for now since it's not in the core state
  const handleAddNote = (taskId: number, note: string) => {
    setTasks(tasks.map((task) => (task.id === taskId ? { ...task, notes: [...(task.notes || []), note] } : task)))
  }

  const handleDeleteNote = (taskId: number, noteIndex: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, notes: (task.notes || []).filter((_, i) => i !== noteIndex) } : task,
      ),
    )
  }

  return (
    <>
      <div className="h-full flex flex-col bg-background">
        <div className="p-4 sm:p-6 border-b border-border">
          <Button variant="ghost" onClick={onBack} className="gap-2 -ml-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </Button>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mt-4">{projectName}</h2>
          <p className="text-sm text-muted-foreground mt-1">Organize and track your tasks</p>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <div className="p-4 sm:p-6 min-w-max">
            <div className="flex gap-3 sm:gap-6">
              <TaskColumn
                title="To Do"
                status="todo"
                tasks={tasks.filter((t) => t.status === "todo")}
                onTaskClick={setSelectedTask}
                onStatusChange={handleStatusChange}
                onAddTask={() => handleAddTask("todo")}
                onDeleteTask={handleDeleteTask}
              />
              <TaskColumn
                title="In Progress"
                status="in_progress"
                tasks={tasks.filter((t) => t.status === "in_progress")}
                onTaskClick={setSelectedTask}
                onStatusChange={handleStatusChange}
                onAddTask={() => handleAddTask("in_progress")}
                onDeleteTask={handleDeleteTask}
              />
              <TaskColumn
                title="Done"
                status="done"
                tasks={tasks.filter((t) => t.status === "done")}
                onTaskClick={setSelectedTask}
                onStatusChange={handleStatusChange}
                onAddTask={() => handleAddTask("done")}
                onDeleteTask={handleDeleteTask}
              />
            </div>
          </div>
        </div>
      </div>

      {selectedTask && (
        <TaskDetailsModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={(updates) => handleUpdateTask(selectedTask.id, updates)}
          onAddNote={(note) => handleAddNote(selectedTask.id, note)}
          onDeleteNote={(index) => handleDeleteNote(selectedTask.id, index)}
        />
      )}
    </>
  )
}
