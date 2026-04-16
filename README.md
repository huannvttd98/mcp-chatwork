# mcp-chatwork

MCP (Model Context Protocol) server for Chatwork API integration. Enables AI assistants to interact with Chatwork — send messages, manage rooms, tasks, files, and more.

## Setup

### 1. Get Chatwork API Token

Go to [Chatwork API Token page](https://www.chatwork.com/service/packages/chatwork/subpackages/api/token.php) and generate your API token.

### 2. Configure Environment

Copy `.env` file and add your token:

```bash
cp .env.example .env
```

Edit `.env`:

```
CHATWORK_API_TOKEN=your-api-token-here
```

### 3. Install & Build

```bash
npm install
npm run build
```

### 4. Configure in VS Code (Copilot / Claude)

Add to your `.vscode/mcp.json` or user `settings.json`:

```json
{
  "mcpServers": {
    "chatwork": {
      "command": "node",
      "args": ["d:/laragon/mcp-chatwork/dist/index.js"],
      "env": {
        "CHATWORK_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### 5. Configure in Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "chatwork": {
      "command": "node",
      "args": ["/path/to/mcp-chatwork/dist/index.js"],
      "env": {
        "CHATWORK_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `chatwork_get_me` | Get your account information |
| `chatwork_get_my_status` | Get unread/unfinished counts |
| `chatwork_get_my_tasks` | Get your tasks across all rooms |
| `chatwork_get_contacts` | Get your contact list |
| `chatwork_get_rooms` | Get chat room list |
| `chatwork_get_room` | Get room details by ID |
| `chatwork_get_room_members` | Get members of a room |
| `chatwork_get_messages` | Get messages from a room (up to 100) |
| `chatwork_send_message` | Send a message to a room |
| `chatwork_get_message` | Get a specific message |
| `chatwork_update_message` | Update a message |
| `chatwork_delete_message` | Delete a message |
| `chatwork_get_room_tasks` | Get tasks in a room |
| `chatwork_create_task` | Create a task in a room |
| `chatwork_get_room_task` | Get a specific task |
| `chatwork_update_task_status` | Mark task as open/done |
| `chatwork_get_room_files` | List files in a room |
| `chatwork_get_room_file` | Get file details + download URL |
| `chatwork_get_room_link` | Get room invitation link |
| `chatwork_create_room` | Create a new group chat |
| `chatwork_get_incoming_requests` | Get pending contact requests |
| `chatwork_approve_incoming_request` | Approve a contact request |

## License

MIT
