#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const CHATWORK_API_BASE = "https://api.chatwork.com/v2";

function getApiToken(): string {
  const token = process.env.CHATWORK_API_TOKEN;
  if (!token) {
    throw new Error(
      "CHATWORK_API_TOKEN environment variable is required. " +
        "Get your token from: https://www.chatwork.com/service/packages/chatwork/subpackages/api/token.php"
    );
  }
  return token;
}

async function chatworkRequest(
  path: string,
  options: {
    method?: string;
    body?: Record<string, string>;
    query?: Record<string, string>;
  } = {}
): Promise<unknown> {
  const { method = "GET", body, query } = options;
  const token = getApiToken();

  let url = `${CHATWORK_API_BASE}${path}`;
  if (query) {
    const params = new URLSearchParams(query);
    url += `?${params.toString()}`;
  }

  const headers: Record<string, string> = {
    "X-ChatWorkToken": token,
    Accept: "application/json",
  };

  const fetchOptions: RequestInit = { method, headers };

  if (body) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    fetchOptions.body = new URLSearchParams(body).toString();
  }

  const response = await fetch(url, fetchOptions);

  if (response.status === 204) {
    return { message: "No content" };
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Chatwork API error ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

const server = new McpServer({
  name: "mcp-chatwork",
  version: "1.0.0",
});

// ===== /me =====
server.tool("chatwork_get_me", "Get my account information", {}, async () => {
  const data = await chatworkRequest("/me");
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
});

// ===== /my/status =====
server.tool(
  "chatwork_get_my_status",
  "Get my unread/unfinished counts",
  {},
  async () => {
    const data = await chatworkRequest("/my/status");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== /my/tasks =====
server.tool(
  "chatwork_get_my_tasks",
  "Get my task list across all rooms",
  {
    assigned_by_account_id: z
      .number()
      .optional()
      .describe("Filter by assigner account ID"),
    status: z
      .enum(["open", "done"])
      .optional()
      .describe("Filter by task status: open or done"),
  },
  async (params) => {
    const query: Record<string, string> = {};
    if (params.assigned_by_account_id)
      query.assigned_by_account_id = String(params.assigned_by_account_id);
    if (params.status) query.status = params.status;
    const data = await chatworkRequest("/my/tasks", { query });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== /contacts =====
server.tool(
  "chatwork_get_contacts",
  "Get your contact list",
  {},
  async () => {
    const data = await chatworkRequest("/contacts");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== /rooms =====
server.tool(
  "chatwork_get_rooms",
  "Get chat room list",
  {},
  async () => {
    const data = await chatworkRequest("/rooms");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== /rooms/{room_id} =====
server.tool(
  "chatwork_get_room",
  "Get chat room details",
  {
    room_id: z.number().describe("Room ID"),
  },
  async (params) => {
    const data = await chatworkRequest(`/rooms/${params.room_id}`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== /rooms/{room_id}/members =====
server.tool(
  "chatwork_get_room_members",
  "Get members of a chat room",
  {
    room_id: z.number().describe("Room ID"),
  },
  async (params) => {
    const data = await chatworkRequest(`/rooms/${params.room_id}/members`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/messages =====
server.tool(
  "chatwork_get_messages",
  "Get messages from a chat room (up to 100)",
  {
    room_id: z.number().describe("Room ID"),
    force: z
      .boolean()
      .optional()
      .describe(
        "Set true to force fetch latest 100 messages. Default fetches only new messages since last request."
      ),
  },
  async (params) => {
    const query: Record<string, string> = {};
    if (params.force) query.force = "1";
    const data = await chatworkRequest(`/rooms/${params.room_id}/messages`, {
      query,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== POST /rooms/{room_id}/messages =====
server.tool(
  "chatwork_send_message",
  "Send a message to a chat room",
  {
    room_id: z.number().describe("Room ID"),
    body: z.string().min(1).max(65535).describe("Message body"),
    self_unread: z
      .boolean()
      .optional()
      .describe("Mark as unread for yourself (default: false)"),
  },
  async (params) => {
    const body: Record<string, string> = { body: params.body };
    if (params.self_unread) body.self_unread = "1";
    const data = await chatworkRequest(`/rooms/${params.room_id}/messages`, {
      method: "POST",
      body,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/messages/{message_id} =====
server.tool(
  "chatwork_get_message",
  "Get a specific message from a chat room",
  {
    room_id: z.number().describe("Room ID"),
    message_id: z.string().describe("Message ID"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/messages/${params.message_id}`
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== PUT /rooms/{room_id}/messages/{message_id} =====
server.tool(
  "chatwork_update_message",
  "Update an existing message",
  {
    room_id: z.number().describe("Room ID"),
    message_id: z.string().describe("Message ID"),
    body: z.string().min(1).max(65535).describe("New message body"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/messages/${params.message_id}`,
      { method: "PUT", body: { body: params.body } }
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== DELETE /rooms/{room_id}/messages/{message_id} =====
server.tool(
  "chatwork_delete_message",
  "Delete a message from a chat room",
  {
    room_id: z.number().describe("Room ID"),
    message_id: z.string().describe("Message ID"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/messages/${params.message_id}`,
      { method: "DELETE" }
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/tasks =====
server.tool(
  "chatwork_get_room_tasks",
  "Get tasks in a chat room",
  {
    room_id: z.number().describe("Room ID"),
    account_id: z
      .number()
      .optional()
      .describe("Filter by assigned account ID"),
    assigned_by_account_id: z
      .number()
      .optional()
      .describe("Filter by assigner account ID"),
    status: z
      .enum(["open", "done"])
      .optional()
      .describe("Filter by status: open or done"),
  },
  async (params) => {
    const query: Record<string, string> = {};
    if (params.account_id) query.account_id = String(params.account_id);
    if (params.assigned_by_account_id)
      query.assigned_by_account_id = String(params.assigned_by_account_id);
    if (params.status) query.status = params.status;
    const data = await chatworkRequest(`/rooms/${params.room_id}/tasks`, {
      query,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== POST /rooms/{room_id}/tasks =====
server.tool(
  "chatwork_create_task",
  "Create a task in a chat room",
  {
    room_id: z.number().describe("Room ID"),
    body: z.string().min(1).describe("Task description"),
    to_ids: z
      .string()
      .describe("Comma-separated account IDs to assign the task to"),
    limit: z
      .number()
      .optional()
      .describe("Task deadline as Unix timestamp"),
    limit_type: z
      .enum(["none", "date", "time"])
      .optional()
      .describe("Deadline type: none, date, or time"),
  },
  async (params) => {
    const body: Record<string, string> = {
      body: params.body,
      to_ids: params.to_ids,
    };
    if (params.limit) body.limit = String(params.limit);
    if (params.limit_type) body.limit_type = params.limit_type;
    const data = await chatworkRequest(`/rooms/${params.room_id}/tasks`, {
      method: "POST",
      body,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/tasks/{task_id} =====
server.tool(
  "chatwork_get_room_task",
  "Get a specific task in a chat room",
  {
    room_id: z.number().describe("Room ID"),
    task_id: z.number().describe("Task ID"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/tasks/${params.task_id}`
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== PUT /rooms/{room_id}/tasks/{task_id}/status =====
server.tool(
  "chatwork_update_task_status",
  "Update task completion status",
  {
    room_id: z.number().describe("Room ID"),
    task_id: z.number().describe("Task ID"),
    body: z
      .enum(["open", "done"])
      .describe("New task status: open or done"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/tasks/${params.task_id}/status`,
      { method: "PUT", body: { body: params.body } }
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/files =====
server.tool(
  "chatwork_get_room_files",
  "Get files in a chat room",
  {
    room_id: z.number().describe("Room ID"),
    account_id: z
      .number()
      .optional()
      .describe("Filter by uploader account ID"),
  },
  async (params) => {
    const query: Record<string, string> = {};
    if (params.account_id) query.account_id = String(params.account_id);
    const data = await chatworkRequest(`/rooms/${params.room_id}/files`, {
      query,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/files/{file_id} =====
server.tool(
  "chatwork_get_room_file",
  "Get details of a specific file including download URL",
  {
    room_id: z.number().describe("Room ID"),
    file_id: z.number().describe("File ID"),
    create_download_url: z
      .boolean()
      .optional()
      .describe("Generate a 30-second download URL (default: false)"),
  },
  async (params) => {
    const query: Record<string, string> = {};
    if (params.create_download_url) query.create_download_url = "1";
    const data = await chatworkRequest(
      `/rooms/${params.room_id}/files/${params.file_id}`,
      { query }
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /rooms/{room_id}/link =====
server.tool(
  "chatwork_get_room_link",
  "Get invitation link for a chat room",
  {
    room_id: z.number().describe("Room ID"),
  },
  async (params) => {
    const data = await chatworkRequest(`/rooms/${params.room_id}/link`);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== POST /rooms =====
server.tool(
  "chatwork_create_room",
  "Create a new group chat room",
  {
    name: z.string().min(1).describe("Room name"),
    description: z.string().optional().describe("Room description"),
    icon_preset: z
      .enum([
        "group",
        "check",
        "document",
        "meeting",
        "event",
        "project",
        "business",
        "study",
        "security",
        "star",
        "idea",
        "heart",
        "magcup",
        "beer",
        "music",
        "sports",
        "travel",
      ])
      .optional()
      .describe("Room icon preset"),
    members_admin_ids: z
      .string()
      .describe("Comma-separated account IDs for admin role (must include yourself)"),
    members_member_ids: z
      .string()
      .optional()
      .describe("Comma-separated account IDs for member role"),
    members_readonly_ids: z
      .string()
      .optional()
      .describe("Comma-separated account IDs for readonly role"),
  },
  async (params) => {
    const body: Record<string, string> = {
      name: params.name,
      members_admin_ids: params.members_admin_ids,
    };
    if (params.description) body.description = params.description;
    if (params.icon_preset) body.icon_preset = params.icon_preset;
    if (params.members_member_ids)
      body.members_member_ids = params.members_member_ids;
    if (params.members_readonly_ids)
      body.members_readonly_ids = params.members_readonly_ids;
    const data = await chatworkRequest("/rooms", { method: "POST", body });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== GET /incoming_requests =====
server.tool(
  "chatwork_get_incoming_requests",
  "Get pending contact approval requests",
  {},
  async () => {
    const data = await chatworkRequest("/incoming_requests");
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// ===== PUT /incoming_requests/{request_id} =====
server.tool(
  "chatwork_approve_incoming_request",
  "Approve a contact request",
  {
    request_id: z.number().describe("Request ID"),
  },
  async (params) => {
    const data = await chatworkRequest(
      `/incoming_requests/${params.request_id}`,
      { method: "PUT" }
    );
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Chatwork MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
