"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Key, Check, AlertCircle } from "lucide-react"

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [mounted, setMounted] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [provider, setProvider] = useState("openai")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Load saved API key from localStorage only after mount
    const savedKey = localStorage.getItem("openverb_api_key")
    const savedProvider = localStorage.getItem("openverb_ai_provider")
    if (savedKey) setApiKey(savedKey)
    if (savedProvider) setProvider(savedProvider)
  }, [])

  const handleSave = () => {
    localStorage.setItem("openverb_api_key", apiKey)
    localStorage.setItem("openverb_ai_provider", provider)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)

    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event("openverb-settings-changed"))
  }

  const handleClear = () => {
    localStorage.removeItem("openverb_api_key")
    localStorage.removeItem("openverb_ai_provider")
    setApiKey("")
    setProvider("openai")

    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event("openverb-settings-changed"))
  }

  if (!mounted || !isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background rounded-2xl shadow-xl w-full max-w-md border border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">AI Settings</h2>
              <p className="text-xs text-muted-foreground">Configure your AI provider</p>
            </div>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Provider Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">AI Provider</label>
            <div className="grid grid-cols-3 gap-2">
              {["openai", "anthropic", "grok"].map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={`
                    px-4 py-2.5 rounded-lg text-sm font-medium border transition-all
                    ${
                      provider === p
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/30 text-muted-foreground border-border hover:bg-muted/50"
                    }
                  `}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* API Key Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">API Key</label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={`Enter your ${provider} API key`}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground flex items-start gap-1.5 leading-relaxed">
              <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
              Your API key is stored locally in your browser and never sent to our servers
            </p>
          </div>

          {/* Status */}
          {saved && (
            <div className="flex items-center gap-2 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600 font-medium">Settings saved successfully</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex gap-3">
          <Button variant="outline" onClick={handleClear} className="flex-1 bg-transparent">
            Clear
          </Button>
          <Button onClick={handleSave} disabled={!apiKey.trim()} className="flex-1">
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  )
}
