# canvas-mcp

An MCP (Model Context Protocol) server that connects Claude to your school's Canvas LMS. Ask Claude about your courses, assignments, modules, announcements, and upcoming due dates.

## Quick install

### Step 1 — Get your Canvas API token

1. Log into your school's Canvas (e.g. `https://canvas.yourschool.edu`)
2. Go to **Account → Settings → Approved Integrations → + New Access Token**
3. Copy the token — you won't see it again

### Step 2 — Run the setup script

**Requires [Node.js](https://nodejs.org) v18+.**

```bash
curl -fsSL https://raw.githubusercontent.com/ADA110/canvas-mcp/main/setup.sh | bash
```

The script will ask for your Canvas URL and API token, verify they work, and write the Claude Desktop config automatically. Then quit and reopen Claude Desktop — done.

---

## What you can ask Claude

- "What courses am I enrolled in?"
- "What assignments do I have due this week?"
- "Show me the details for my CS101 final project"
- "What modules are in my Biology course?"
- "Any recent announcements in my Math class?"
- "What's coming up on my Canvas calendar?"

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

---

<details>
<summary>Manual configuration (advanced)</summary>

If you prefer to configure manually, open your Claude Desktop config file:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the `canvas` entry under `mcpServers`:

```json
{
  "mcpServers": {
    "canvas": {
      "command": "npx",
      "args": ["-y", "canvas-mcp"],
      "env": {
        "CANVAS_BASE_URL": "https://canvas.yourschool.edu",
        "CANVAS_API_TOKEN": "your-token-here"
      }
    }
  }
}
```

Restart Claude Desktop after saving.

</details>
