"use client"

import { Code, Book, CheckCircle2 } from "lucide-react"
import { useState } from "react"
import verbLibrary from "@/lib/openverb.core.json"

interface ActionPanelProps {
  lastAction: any
}

export function ActionPanel({ lastAction }: ActionPanelProps) {
  const [view, setView] = useState<"action" | "library">("action")

  return (
    <div className="w-full h-full lg:w-96 border-l border-border bg-background flex flex-col">
      <div className="p-4 sm:p-6 border-b border-border">
        <div className="flex items-center gap-2 mb-3">
          <Code className="w-5 h-5 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">OpenVerb</h2>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView("action")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              view === "action"
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            Actions
          </button>
          <button
            onClick={() => setView("library")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              view === "library"
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            Verb Library
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6">
        {view === "action" ? (
          <>
            {lastAction ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Latest Action</p>
                  <div className="bg-background border border-border rounded-lg p-3 sm:p-4 font-mono text-[10px] sm:text-xs overflow-x-auto">
                    <pre className="whitespace-pre-wrap break-words text-foreground">
                      {JSON.stringify(lastAction, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Execution Status</p>
                  <div className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-foreground">Executed successfully</span>
                  </div>
                </div>

                {lastAction.verb && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Verb Definition</p>
                    <div className="bg-background border border-border rounded-lg p-3 text-xs space-y-1">
                      <p className="font-medium text-foreground">
                        {lastAction.namespace}.{lastAction.verb}
                      </p>
                      <p className="text-muted-foreground text-[10px]">
                        {verbLibrary.verbs.find((v) => v.name === lastAction.verb)?.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center px-4">
                <div className="text-center space-y-2 max-w-xs">
                  <Code className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground/50 mx-auto" />
                  <p className="text-xs text-muted-foreground">
                    <span>No actions yet. Interact with the app to see OpenVerb actions appear here.</span>
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Book className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">{verbLibrary.namespace}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{verbLibrary.description}</p>
              <p className="text-[10px] text-muted-foreground">Version: {verbLibrary.version}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <span>Available Verbs ({verbLibrary.verbs.length})</span>
              </p>
              {verbLibrary.verbs.map((verb) => (
                <div key={verb.name} className="bg-background border border-border rounded-lg p-3 space-y-2">
                  <div>
                    <p className="text-xs font-semibold font-mono text-primary">{verb.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{verb.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground uppercase tracking-wide">
                      {verb.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
