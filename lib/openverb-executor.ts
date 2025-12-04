// OpenVerb Action Executor - executes OpenVerb actions and updates app state

export interface OpenVerbAction {
  namespace: string
  verb: string
  params: any
  result?: any
}

export interface Project {
  id: number
  name: string
  description?: string
  createdAt: string
}

export interface Task {
  id: number
  projectId: number
  title: string
  description?: string
  status: "todo" | "in_progress" | "done"
  priority?: "low" | "medium" | "high"
  createdAt: string
}

export interface AppState {
  projects: Project[]
  tasks: Task[]
}

// Load state from localStorage
export function loadState(): AppState {
  if (typeof window === "undefined") {
    return { projects: [], tasks: [] }
  }

  const stored = localStorage.getItem("openverb_app_state")
  if (stored) {
    return JSON.parse(stored)
  }

  // Default state
  const defaultState: AppState = {
    projects: [
      {
        id: 1,
        name: "Website Redesign",
        description: "Modernize our company website",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Mobile App",
        description: "Build iOS and Android apps",
        createdAt: new Date().toISOString(),
      },
    ],
    tasks: [
      {
        id: 1,
        projectId: 1,
        title: "Design homepage mockups",
        status: "todo",
        priority: "high",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        projectId: 1,
        title: "Update color scheme",
        status: "in_progress",
        priority: "medium",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        projectId: 1,
        title: "Implement responsive layout",
        status: "done",
        priority: "high",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        projectId: 2,
        title: "Setup React Native project",
        status: "todo",
        priority: "high",
        createdAt: new Date().toISOString(),
      },
    ],
  }

  saveState(defaultState)
  return defaultState
}

// Save state to localStorage
export function saveState(state: AppState) {
  if (typeof window === "undefined") return
  localStorage.setItem("openverb_app_state", JSON.stringify(state))
}

// Execute an OpenVerb action
export function executeAction(action: OpenVerbAction, state: AppState): AppState {
  const newState = { ...state }

  switch (action.verb) {
    case "create_item":
      if (action.params.collection === "projects") {
        const newProject: Project = {
          id: Date.now(),
          name: action.params.data.title || action.params.data.name,
          description: action.params.data.description,
          createdAt: new Date().toISOString(),
        }
        newState.projects = [...newState.projects, newProject]
        action.result = newProject
      } else if (action.params.collection === "tasks") {
        const newTask: Task = {
          id: Date.now(),
          projectId: action.params.data.projectId || newState.projects[0]?.id || 1,
          title: action.params.data.title,
          description: action.params.data.description,
          status: action.params.data.status || "todo",
          priority: action.params.data.priority || "medium",
          createdAt: new Date().toISOString(),
        }
        newState.tasks = [...newState.tasks, newTask]
        action.result = newTask
      }
      break

    case "update_item":
      if (action.params.collection === "projects") {
        newState.projects = newState.projects.map((p) =>
          p.id === action.params.id ? { ...p, ...action.params.data } : p,
        )
        action.result = newState.projects.find((p) => p.id === action.params.id)
      } else if (action.params.collection === "tasks") {
        newState.tasks = newState.tasks.map((t) => (t.id === action.params.id ? { ...t, ...action.params.data } : t))
        action.result = newState.tasks.find((t) => t.id === action.params.id)
      }
      break

    case "delete_item":
      if (action.params.collection === "projects") {
        newState.projects = newState.projects.filter((p) => p.id !== action.params.id)
        // Also delete associated tasks
        newState.tasks = newState.tasks.filter((t) => t.projectId !== action.params.id)
        action.result = { success: true }
      } else if (action.params.collection === "tasks") {
        newState.tasks = newState.tasks.filter((t) => t.id !== action.params.id)
        action.result = { success: true }
      }
      break

    case "move_item":
      if (action.params.collection === "tasks") {
        newState.tasks = newState.tasks.map((t) => (t.id === action.params.id ? { ...t, status: action.params.to } : t))
        action.result = newState.tasks.find((t) => t.id === action.params.id)
      }
      break
  }

  saveState(newState)
  return newState
}
