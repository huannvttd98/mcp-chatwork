# Hướng dẫn cấu hình MCP Chatwork cho project

## Yêu cầu

- **VS Code** phiên bản mới nhất (có hỗ trợ MCP)
- **GitHub Copilot Chat** extension đã cài đặt
- **Node.js** >= 18
- **Chatwork API Token** — lấy tại: https://www.chatwork.com/service/packages/chatwork/subpackages/api/token.php

---

## Cách 1: Cấu hình cho từng project

Tạo file `.vscode/mcp.json` trong thư mục project:

```json
{
  "mcpServers": {
    "chatwork": {
      "command": "node",
      "args": ["d:/laragon/mcp-chatwork/dist/index.js"],
      "env": {
        "CHATWORK_API_TOKEN": "<THAY_TOKEN_CỦA_BẠN_VÀO_ĐÂY>"
      }
    }
  }
}
```

> **Lưu ý:** Thêm `.vscode/mcp.json` vào `.gitignore` để không lộ token.

---

## Cách 2: Cấu hình global (dùng cho mọi project)

1. Mở VS Code
2. Nhấn `Ctrl+Shift+P` → gõ **Preferences: Open User Settings (JSON)**
3. Thêm đoạn sau vào file `settings.json`:

```json
{
  "mcp": {
    "servers": {
      "chatwork": {
        "command": "node",
        "args": ["d:/laragon/mcp-chatwork/dist/index.js"],
        "env": {
          "CHATWORK_API_TOKEN": "<THAY_TOKEN_CỦA_BẠN_VÀO_ĐÂY>"
        }
      }
    }
  }
}
```

---

## Kiểm tra kết nối

1. Mở **Copilot Chat** (`Ctrl+Shift+I`)
2. Chuyển sang chế độ **Agent** (góc trên bên trái, chọn "Agent" thay vì "Ask" hoặc "Edit")
3. Bấm icon **Tools** (hình cờ lê) → xác nhận thấy các tool `chatwork_*`
4. Thử hỏi: **"Lấy thông tin tài khoản Chatwork của tôi"**

Nếu trả về thông tin account là đã kết nối thành công.

---

## Các lệnh có thể sử dụng

Sau khi cấu hình xong, bạn có thể yêu cầu AI thực hiện các thao tác trên Chatwork bằng ngôn ngữ tự nhiên:

| Yêu cầu mẫu | Tool sử dụng |
|---|---|
| "Lấy danh sách phòng chat" | `chatwork_get_rooms` |
| "Gửi tin nhắn 'Xin chào' vào room 123456" | `chatwork_send_message` |
| "Xem tin nhắn mới nhất trong room 123456" | `chatwork_get_messages` |
| "Tạo task cho user 111111 trong room 123456" | `chatwork_create_task` |
| "Xem danh sách task của tôi" | `chatwork_get_my_tasks` |
| "Xem thành viên room 123456" | `chatwork_get_room_members` |
| "Xem danh sách file trong room 123456" | `chatwork_get_room_files` |
| "Xem danh sách liên hệ" | `chatwork_get_contacts` |

---

## Xử lý lỗi thường gặp

| Lỗi | Nguyên nhân | Cách sửa |
|-----|------------|----------|
| `CHATWORK_API_TOKEN environment variable is required` | Chưa điền token | Kiểm tra lại token trong `mcp.json` |
| `401 - Unauthorized` | Token sai hoặc hết hạn | Tạo lại token trên Chatwork |
| `403 - Forbidden` | Không có quyền truy cập room | Kiểm tra bạn đã là thành viên room chưa |
| Tool `chatwork_*` không xuất hiện | MCP chưa load | Reload VS Code: `Ctrl+Shift+P` → "Developer: Reload Window" |
| Node.js version error | Node.js < 18 | Cài đặt Node.js >= 18 |
