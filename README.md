# canvas-mcp

An MCP (Model Context Protocol) server that connects Claude to your school's Canvas LMS. Ask Claude about your courses, assignments, modules, announcements, and upcoming due dates.

## What you can ask Claude

- "What courses am I enrolled in?"
- "What assignments do I have due this week?"
- "Show me the details for my CS101 final project"
- "What modules are in my Biology course?"
- "Any recent announcements in my Math class?"
- "What's coming up on my Canvas calendar?"

## Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- [Claude Desktop](https://claude.ai/download)
- A Canvas account with API access (available at most universities)

## Setup

### 1. Get your Canvas API token

1. Log into your school's Canvas (e.g. `https://canvas.yourschool.edu`)
2. Go to **Account → Settings**
3. Scroll to **Approved Integrations** and click **+ New Access Token**
4. Give it a name, set an expiry if you like, and click **Generate Token**
5. Copy the token — you won't be able to see it again

### 2. Clone and build

```bash
git clone https://github.com/ADA110/canvas-mcp.git
cd canvas-mcp
npm install
npm run build
```

### 3. Configure Claude Desktop

Open your Claude Desktop config file:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the `canvas` entry under `mcpServers`:

```json
{
  "mcpServers": {
    "canvas": {
      "command": "node",
      "args": ["/absolute/path/to/canvas-mcp/dist/index.js"],
      "env": {
        "CANVAS_BASE_URL": "https://canvas.yourschool.edu",
        "CANVAS_API_TOKEN": "your-token-here"
      }
    }
  }
}
```

Replace:
- `/absolute/path/to/canvas-mcp` with the actual path where you cloned the repo
- `canvas.yourschool.edu` with your school's Canvas domain
- `your-token-here` with the token from Step 1

### 4. Restart Claude Desktop

Quit and reopen Claude Desktop. You should see a hammer icon in the chat input — that confirms the MCP server is connected.

## Available tools

| Tool | Description |
|------|-------------|
| `list_courses` | Lists all active courses you're enrolled in |
| `list_assignments` | Lists assignments for a course |
| `get_assignment` | Gets full details and description for an assignment |
| `list_modules` | Lists all modules in a course |
| `list_module_items` | Lists items inside a module |
| `list_announcements` | Lists recent announcements for a course |
| `list_upcoming_events` | Lists upcoming due dates across all courses |

## Finding your Canvas URL

Your school's Canvas URL is typically one of:
- `https://canvas.yourschool.edu`
- `https://yourschool.instructure.com`
- `https://elearning.yourschool.edu`

Check your school's IT or LMS support page if you're unsure.
