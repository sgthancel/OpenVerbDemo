"use client"

import { useState } from "react"
import type { Task } from "@/components/project-board"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Plus, Trash2, StickyNote } from "lucide-react"

interface TaskDetailsModalProps {
  task: Task
  onClose: () => void
  onUpdate: (updates: Partial<Task>) => void
  onAddNote: (note: string) => void
  onDeleteNote: (index: number) => void
}

export function TaskDetailsModal({ task, onClose, onUpdate, onAddNote, onDeleteNote }: TaskDetailsModalProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [newNote, setNewNote] = useState("")

  const handleSave = () => {
    onUpdate({ title, description })
    onClose()
  }

  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote(newNote)
      setNewNote("")
    }
  }

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-background border-t sm:border border-border rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col">
        <div className="p-4 sm:p-6 border-b border-border flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">Task Details</h3>
          <Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8 sm:h-10 sm:w-10">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title..." />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="w-full min-h-[100px] px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 resize-none"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-muted-foreground" />
              <label className="text-sm font-medium text-foreground">Notes</label>
            </div>

            <div className="space-y-2">
              {task.notes.map((note, index) => (
                <div key={index} className="group flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
                  <p className="flex-1 text-sm text-foreground break-words">{note}</p>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0"
                    onClick={() => onDeleteNote(index)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-col xs:flex-row gap-2">
              <Input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
                placeholder="Add a note..."
                className="flex-1"
              />
              <Button onClick={handleAddNote} size="icon" className="w-full xs:w-auto">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 border-t border-border flex flex-col-reverse xs:flex-row justify-end gap-2">
          <Button variant="outline" onClick={onClose} className="w-full xs:w-auto bg-transparent">
            Cancel
          </Button>
          <Button onClick={handleSave} className="w-full xs:w-auto">
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
