"use client"

import { useState, useEffect } from "react"
import { ProjectsList } from "@/components/projects-list"
import { ProjectBoard } from "@/components/project-board"
import { ChatInput } from "@/components/chat-input"
import { ActionPanel } from "@/components/action-panel"
import { SettingsModal } from "@/components/settings-modal"
import { Menu, X, Code2, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null)
  const [lastAction, setLastAction] = useState<any>(null)
  const [showChatPanel, setShowChatPanel] = useState(false)
  const [showActionPanel, setShowActionPanel] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const handleStateChange = () => {
      setRefreshKey((prev) => prev + 1)
    }

    window.addEventListener("openverb-state-changed", handleStateChange)

    return () => {
      window.removeEventListener("openverb-state-changed", handleStateChange)
    }
  }, [])

  const handleActionsExecuted = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b border-border p-3 flex items-center justify-between">
        <Button size="sm" variant="outline" onClick={() => setShowChatPanel(!showChatPanel)} className="gap-2">
          <Menu className="w-4 h-4" />
          <span>Chat</span>
        </Button>
        <h1 className="text-sm font-semibold">OpenVerb Demo</h1>
        <Button size="sm" variant="outline" onClick={() => setShowActionPanel(!showActionPanel)} className="gap-2">
          <Code2 className="w-4 h-4" />
          <span>Actions</span>
        </Button>
      </div>

      {/* Left Side: Chat Input */}
      <div
        className={`
          ${showChatPanel ? "fixed inset-0 z-40" : "hidden"} 
          lg:relative lg:flex lg:w-80 
          border-r border-border flex-col bg-background
        `}
      >
        <div className="lg:hidden absolute top-4 right-4 z-10">
          <Button size="icon" variant="ghost" onClick={() => setShowChatPanel(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">OpenVerb Demo</h1>
            <p className="text-sm text-muted-foreground mt-1">AI Action Execution</p>
          </div>
          <Button size="icon" variant="ghost" onClick={() => setShowSettings(true)} className="h-8 w-8">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
        <ChatInput onActionGenerated={setLastAction} onActionsExecuted={handleActionsExecuted} />
      </div>

      {/* Center: Projects or Task Board */}
      <div className="flex-1 overflow-auto pt-16 lg:pt-0" key={refreshKey}>
        {selectedProjectId === null ? (
          <ProjectsList onSelectProject={setSelectedProjectId} onActionGenerated={setLastAction} />
        ) : (
          <ProjectBoard
            projectId={selectedProjectId}
            onBack={() => setSelectedProjectId(null)}
            onActionGenerated={setLastAction}
          />
        )}
      </div>

      {/* Right Side: OpenVerb Action Panel */}
      <div
        className={`
          ${showActionPanel ? "fixed inset-0 z-40" : "hidden"}
          lg:relative lg:flex lg:w-96
        `}
      >
        <div className="lg:hidden absolute top-4 right-4 z-10">
          <Button size="icon" variant="ghost" onClick={() => setShowActionPanel(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <ActionPanel lastAction={lastAction} />
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  )
}
