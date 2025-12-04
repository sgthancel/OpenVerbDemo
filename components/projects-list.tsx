"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Folder, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { loadState, executeAction, type Project } from "@/lib/openverb-executor"

interface ProjectsListProps {
  onSelectProject: (id: number) => void
  onActionGenerated: (action: any) => void
}

export function ProjectsList({ onSelectProject, onActionGenerated }: ProjectsListProps) {
  const [projects, setProjects] = useState<Project[]>([])
  const [newProjectName, setNewProjectName] = useState("")
  const [newProjectDesc, setNewProjectDesc] = useState("")
  const [showNewProject, setShowNewProject] = useState(false)

  useEffect(() => {
    const loadProjects = () => {
      const state = loadState()
      setProjects(state.projects)
    }

    loadProjects()

    window.addEventListener("openverb-state-changed", loadProjects)

    return () => {
      window.removeEventListener("openverb-state-changed", loadProjects)
    }
  }, [])

  const getTaskCount = (projectId: number) => {
    const state = loadState()
    return state.tasks.filter((t) => t.projectId === projectId).length
  }

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return

    const action = {
      namespace: "openverb.core",
      verb: "create_item",
      params: {
        collection: "projects",
        data: {
          name: newProjectName,
          description: newProjectDesc || undefined,
        },
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    setProjects(newState.projects)

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
      result: action.result,
    })

    setNewProjectName("")
    setNewProjectDesc("")
    setShowNewProject(false)

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  const handleDeleteProject = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()

    const action = {
      namespace: "openverb.core",
      verb: "delete_item",
      params: {
        collection: "projects",
        id: id,
      },
    }

    const state = loadState()
    const newState = executeAction(action, state)
    setProjects(newState.projects)

    onActionGenerated({
      ...action,
      timestamp: new Date().toISOString(),
      result: action.result,
    })

    window.dispatchEvent(new Event("openverb-state-changed"))
  }

  const getProjectColor = (id: number) => {
    const colors = [
      "from-blue-500 to-cyan-500",
      "from-purple-500 to-pink-500",
      "from-orange-500 to-red-500",
      "from-green-500 to-emerald-500",
      "from-indigo-500 to-purple-500",
      "from-rose-500 to-pink-500",
    ]
    return colors[id % colors.length]
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-foreground">Projects</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage your projects and tasks</p>
          </div>
          <Button onClick={() => setShowNewProject(!showNewProject)} className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        </div>

        {showNewProject && (
          <Card className="p-4">
            <div className="space-y-3">
              <Input
                placeholder="Project name..."
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleCreateProject()}
                autoFocus
              />
              <Input
                placeholder="Description (optional)..."
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleCreateProject()}
              />
              <div className="flex flex-col xs:flex-row gap-2">
                <Button onClick={handleCreateProject} className="w-full xs:flex-1">
                  Create
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowNewProject(false)
                    setNewProjectName("")
                    setNewProjectDesc("")
                  }}
                  className="w-full xs:flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="group cursor-pointer transition-all hover:shadow-md active:scale-95"
              onClick={() => onSelectProject(project.id)}
            >
              <div className="p-5 sm:p-6 space-y-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getProjectColor(project.id)} flex items-center justify-center`}
                >
                  <Folder className="w-6 h-6 text-white" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {project.name}
                    </h3>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0"
                      onClick={(e) => handleDeleteProject(project.id, e)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  {project.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="px-2 py-1 bg-muted rounded-md">{getTaskCount(project.id)} tasks</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {projects.length === 0 && !showNewProject && (
          <div className="text-center py-12">
            <Folder className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-muted-foreground">No projects yet. Create your first project to get started.</p>
          </div>
        )}
      </div>
    </div>
  )
}
