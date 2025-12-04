# OpenVerb Demo - Mini Project Dashboard

A fully functional demo application showcasing the OpenVerb specification for AI-powered action execution with real AI integration and database logging.

## Features

- **Real AI Integration**: Connect your own OpenAI, Anthropic, or Grok API key
- **OpenVerb Action Execution**: Natural language commands → structured actions → real state changes
- **Projects Management**: Create, view, and delete projects via AI or UI
- **Task Board**: Kanban-style board with drag-and-drop functionality
- **Task Details**: Rich task editing with notes support
- **Database Logging**: All demo executions logged to Neon database for analytics
- **OpenVerb Actions Panel**: Real-time visualization of OpenVerb-formatted actions
- **Mobile Responsive**: Works seamlessly on all device sizes

## Getting Started

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Set Up Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Then edit `.env.local` and add your Neon database URL:

\`\`\`
DEMO_DATABASE_URL="postgresql://your-neon-connection-string"
\`\`\`

### 3. Create Database Table

Run the SQL script to create the demo_executions table in your Neon database. Copy the SQL from `scripts/create-demo-executions-table.sql` and run it in your Neon SQL Editor.

### 4. Run the App

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Configure AI Settings

Click the settings icon in the chat panel and add your AI provider API key:
- **OpenAI**: Get key from [platform.openai.com](https://platform.openai.com)
- **Anthropic**: Get key from [console.anthropic.com](https://console.anthropic.com)
- **Grok**: Get key from [x.ai](https://x.ai)

## How It Works

1. **User types command**: "Create a project called Website Redesign"
2. **AI generates OpenVerb action**: Structured JSON with namespace, verb, and params
3. **Executor runs action**: App state updates in real-time
4. **Database logs execution**: Command, actions, and results saved to Neon
5. **Action panel displays**: OpenVerb JSON shown in right panel

## Example Commands

Try these natural language commands:

- "Create a new project called Website Redesign"
- "Add a task called Design homepage to Todo"
- "Move the API Integration task to Done"
- "Update the login bug priority to high"
- "Create three tasks: Write tests, Review PR, Deploy to staging"

## Architecture

This demo app is structured for easy OpenVerb integration:

- **Left Panel**: Projects list and AI command interface
- **Center**: Interactive Kanban task board
- **Right Panel**: Live OpenVerb action stream and verb library

## OpenVerb Actions Implemented

The demo generates and executes the following action types:

- `create_item` - Create projects/tasks
- `update_item` - Update task status/details/priority
- `delete_item` - Delete projects/tasks
- `move_item` - Move tasks between columns
- `add_note` - Add notes to tasks
- `delete_note` - Remove notes from tasks

## Tech Stack

- **Next.js 16** with App Router
- **React 19.2** with Server Components
- **TypeScript**
- **Neon Database** (PostgreSQL) via @neondatabase/serverless
- **Tailwind CSS v4** with shadcn/ui components
- **OpenVerb** AI action specification

## Project Structure

\`\`\`
app/
├── api/chat/          # AI integration endpoint
├── page.tsx           # Main app component
├── layout.tsx         # Root layout
components/
├── action-panel.tsx   # OpenVerb action viewer
├── chat-input.tsx     # AI command interface
├── project-board.tsx  # Kanban board
├── projects-list.tsx  # Projects sidebar
├── settings-modal.tsx # AI configuration
├── task-column.tsx    # Drag-drop columns
├── task-details-modal.tsx # Task editing
lib/
├── db.ts              # Neon database integration
├── openverb-executor.ts # Action execution engine
├── openverb.core.json # Verb library definition
scripts/
└── create-demo-executions-table.sql # Database schema
\`\`\`

## Database Schema

The `demo_executions` table tracks all AI interactions:

- `session_id`: Unique session identifier per user
- `user_command`: Original natural language input
- `provider`: AI provider used (openai, anthropic, grok)
- `actions`: Generated OpenVerb JSON actions
- `execution_results`: Action execution outcomes
- `status`: success or error
- `execution_time_ms`: Performance metrics
- `user_agent`, `ip_address`: Analytics data

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add `DEMO_DATABASE_URL` environment variable in project settings
4. Deploy

### Other Platforms

Ensure your platform supports:
- Next.js 16+
- Node.js 18+
- Environment variables
- PostgreSQL connection (Neon)

## Demo Features

✅ Real AI integration with multiple providers
✅ Projects list with color-coded cards
✅ Kanban task board with drag & drop
✅ Task details modal with notes
✅ OpenVerb action visualization
✅ Database logging for analytics
✅ Session tracking
✅ Clean, minimal design suitable for product demos
✅ Fully responsive mobile layout
✅ Live action execution

Perfect for showcasing how OpenVerb enables AI to control your application!

## Learn More

- [OpenVerb Website](https://open-verb-website.vercel.app/)
- [OpenVerb GitHub](https://github.com/sgthancel/openverb)
- [OpenVerb Specification](https://open-verb-website.vercel.app/)

## License

MIT
