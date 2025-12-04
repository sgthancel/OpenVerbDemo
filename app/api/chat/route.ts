import { type NextRequest, NextResponse } from "next/server"
import { logDemoExecution } from "@/lib/db"

export async function POST(req: NextRequest) {
  const startTime = Date.now()

  try {
    const { message, provider, apiKey, sessionId } = await req.json()

    if (!message || !provider || !apiKey) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const demoSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const verbLibrary = {
      namespace: "openverb.core",
      verbs: ["create_item", "update_item", "delete_item", "navigate", "move_item"],
    }

    const systemPrompt = `You are an AI assistant that translates natural language commands into OpenVerb actions.

OpenVerb is a specification for structured actions that apps can execute. You must respond with valid JSON actions.

Available verbs in openverb.core namespace:
- create_item: Create a new item (project, task, etc.)
- update_item: Update an existing item
- delete_item: Delete an item
- move_item: Move an item between categories
- navigate: Navigate to different views

Example action format:
{
  "actions": [
    {
      "namespace": "openverb.core",
      "verb": "create_item",
      "params": {
        "collection": "tasks",
        "data": {
          "title": "Task title",
          "description": "Task description",
          "status": "todo",
          "priority": "medium"
        }
      }
    }
  ]
}

Collections available:
- "projects": For creating/managing projects
- "tasks": For creating/managing tasks

Task statuses: "todo", "in_progress", "done"
Task priorities: "low", "medium", "high"

When a user gives a command, analyze it and return ONLY a JSON object with an "actions" array containing the OpenVerb actions needed. Do not include any other text.`

    let response

    if (provider === "openai") {
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.3,
        }),
      })
    } else if (provider === "anthropic") {
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1024,
          messages: [{ role: "user", content: systemPrompt + "\n\nUser command: " + message }],
        }),
      })
    } else if (provider === "grok") {
      response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-beta",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.3,
        }),
      })
    } else {
      return NextResponse.json({ error: "Unsupported provider" }, { status: 400 })
    }

    if (!response.ok) {
      const error = await response.text()

      const executionTime = Date.now() - startTime
      await logDemoExecution({
        session_id: demoSessionId,
        user_command: message,
        provider,
        actions: {},
        status: "error",
        error: `AI API error: ${error}`,
        execution_time_ms: executionTime,
        user_agent: req.headers.get("user-agent") || undefined,
        ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined,
      })

      return NextResponse.json({ error: `AI API error: ${error}` }, { status: response.status })
    }

    const data = await response.json()

    let actions
    if (provider === "openai" || provider === "grok") {
      const content = data.choices[0].message.content
      actions = JSON.parse(content)
    } else if (provider === "anthropic") {
      const content = data.content[0].text
      actions = JSON.parse(content)
    }

    const executionTime = Date.now() - startTime
    await logDemoExecution({
      session_id: demoSessionId,
      user_command: message,
      provider,
      actions,
      status: "success",
      execution_time_ms: executionTime,
      user_agent: req.headers.get("user-agent") || undefined,
      ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined,
    })

    return NextResponse.json({ ...actions, sessionId: demoSessionId })
  } catch (error: any) {
    console.error("[v0] Chat API error:", error)

    const executionTime = Date.now() - startTime
    const body = await req.json().catch(() => ({}))
    await logDemoExecution({
      session_id: body.sessionId || `session_error_${Date.now()}`,
      user_command: body.message || "unknown",
      provider: body.provider || "unknown",
      actions: {},
      status: "error",
      error: error.message || "Internal server error",
      execution_time_ms: executionTime,
      user_agent: req.headers.get("user-agent") || undefined,
      ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined,
    })

    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
