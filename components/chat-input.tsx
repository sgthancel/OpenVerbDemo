"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Sparkles, AlertCircle, Loader2 } from "lucide-react"

interface ChatInputProps {
  onActionGenerated: (action: any) => void
  onActionsExecuted?: () => void
}

export function ChatInput({ onActionGenerated, onActionsExecuted }: ChatInputProps) {
  const [input, setInput] = useState("")
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string>("")

  useEffect(() => {
    const checkApiKey = () => {
      const apiKey = localStorage.getItem("openverb_api_key")
      setHasApiKey(!!apiKey)
    }

    checkApiKey()

    let storedSessionId = localStorage.getItem("openverb_session_id")
    if (!storedSessionId) {
      storedSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      localStorage.setItem("openverb_session_id", storedSessionId)
    }
    setSessionId(storedSessionId)

    window.addEventListener("openverb-settings-changed", checkApiKey)

    return () => {
      window.removeEventListener("openverb-settings-changed", checkApiKey)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const provider = localStorage.getItem("openverb_ai_provider")
    const apiKey = localStorage.getItem("openverb_api_key")

    if (!provider || !apiKey) {
      setError("Please configure your AI settings first")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
          provider,
          apiKey,
          sessionId,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to process command")
      }

      const data = await response.json()

      if (data.actions && Array.isArray(data.actions)) {
        const { executeAction, loadState, saveState } = await import("@/lib/openverb-executor")

        let state = loadState()

        for (const action of data.actions) {
          state = executeAction(action, state)
          onActionGenerated(action)
        }

        if (onActionsExecuted) {
          onActionsExecuted()
        }

        window.dispatchEvent(new Event("openverb-state-changed"))
      }

      setInput("")
    } catch (err: any) {
      console.error("Chat error:", err)
      setError(err.message || "Failed to process command")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3 sm:space-y-4 max-w-xs px-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-muted/50 mx-auto flex items-center justify-center">
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">AI Command Interface</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Type natural language commands to manage projects and tasks using OpenVerb.
            </p>
          </div>
          {hasApiKey === false && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <span className="text-xs text-amber-600">Configure API key in settings</span>
            </div>
          )}
          {hasApiKey === true && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
              <span className="text-xs text-green-600">AI connected and ready</span>
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0 mt-0.5" />
              <span className="text-xs text-red-600 text-left">{error}</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Type an AI command..."
            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-11 sm:pr-12 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 transition-shadow disabled:opacity-50"
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            disabled={isLoading || !hasApiKey}
            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 h-8 w-8"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center sm:text-left">
          {hasApiKey ? "AI powered by OpenVerb" : "Configure API key to enable AI"}
        </p>
      </form>
    </div>
  )
}
