#!/usr/bin/env bash
set -euo pipefail

# Check Node.js
if ! command -v node &>/dev/null; then
  echo "Error: Node.js is not installed. Install it from https://nodejs.org (v18 or later)."
  exit 1
fi

NODE_MAJOR=$(node -e "process.stdout.write(String(process.versions.node.split('.')[0]))")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Error: Node.js v18 or later is required (found v$(node --version))."
  echo "Update at https://nodejs.org"
  exit 1
fi

if ! command -v npx &>/dev/null; then
  echo "Error: npx not found. It ships with Node.js — try reinstalling from https://nodejs.org"
  exit 1
fi

echo ""
echo "=== canvas-mcp setup ==="
echo ""
echo "You'll need:"
echo "  1. Your school's Canvas URL  (e.g. https://canvas.yourschool.edu)"
echo "  2. A Canvas API token        (Canvas → Account → Settings → New Access Token)"
echo ""

# Prompt for Canvas URL
while true; do
  read -r -p "Canvas URL: " CANVAS_URL
  CANVAS_URL="${CANVAS_URL%/}"
  if [[ "$CANVAS_URL" =~ ^https?:// ]]; then
    break
  fi
  echo "  Please include https:// (e.g. https://canvas.yourschool.edu)"
done

# Prompt for API token (silent)
while true; do
  read -r -s -p "Canvas API token: " CANVAS_TOKEN
  echo ""
  if [ -n "$CANVAS_TOKEN" ]; then
    break
  fi
  echo "  Token cannot be empty."
done

# Verify credentials
echo "Verifying credentials..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: Bearer $CANVAS_TOKEN" \
  "${CANVAS_URL}/api/v1/users/self" 2>/dev/null || echo "000")

if [ "$HTTP_STATUS" = "401" ]; then
  echo "Error: Canvas returned 401 — the token appears invalid."
  exit 1
elif [ "$HTTP_STATUS" = "000" ]; then
  echo "Error: Could not reach $CANVAS_URL — check the URL and your internet connection."
  exit 1
elif [[ "$HTTP_STATUS" != 2* ]]; then
  echo "Warning: Canvas returned HTTP $HTTP_STATUS — proceeding anyway."
fi
echo "Credentials verified."

# Locate Claude Desktop config
if [[ "$OSTYPE" == "darwin"* ]]; then
  CLAUDE_CONFIG_DIR="$HOME/Library/Application Support/Claude"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
  CLAUDE_CONFIG_DIR="$APPDATA/Claude"
else
  CLAUDE_CONFIG_DIR="$HOME/.config/Claude"
fi

CLAUDE_CONFIG="$CLAUDE_CONFIG_DIR/claude_desktop_config.json"
mkdir -p "$CLAUDE_CONFIG_DIR"

# Safe JSON merge using Node
node -e "
const fs = require('fs');
const configPath = process.argv[1];
const canvasUrl = process.argv[2];
const canvasToken = process.argv[3];

let config = {};
if (fs.existsSync(configPath)) {
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (e) {
    console.error('Warning: existing config was not valid JSON — creating fresh config.');
  }
}

config.mcpServers = config.mcpServers || {};
config.mcpServers.canvas = {
  command: 'npx',
  args: ['-y', 'canvas-mcp'],
  env: {
    CANVAS_BASE_URL: canvasUrl,
    CANVAS_API_TOKEN: canvasToken
  }
};

fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
" "$CLAUDE_CONFIG" "$CANVAS_URL" "$CANVAS_TOKEN"

echo ""
echo "Done! canvas-mcp is configured."
echo ""
echo "Next steps:"
echo "  1. Quit Claude Desktop completely (Cmd+Q on Mac)"
echo "  2. Reopen Claude Desktop"
echo "  3. Look for the hammer icon in the chat input to confirm it's active"
echo ""
echo "Config written to: $CLAUDE_CONFIG"
