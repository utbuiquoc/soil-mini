# Simple Data Backend Server

Một server backend nhỏ gọn dùng để quản lý dữ liệu độ ẩm từ Supabase với các trường: `id`, `created_at`, `moist`.

## Cài đặt

```bash
npm install
```

## Cấu hình Supabase

Server đã được cấu hình với:
- **Project URL**: `https://prltxschfibxpdhuosbd.supabase.co`
- **Table**: `soil`

Secret key đã được lưu trong code.

## Chạy server

```bash
npm start
```

Server sẽ chạy tại `http://localhost:3000`

## Schema Table

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `id` | int8 | ID duy nhất (Primary Key) |
| `created_at` | timestamp | Thời gian tạo (mặc định: now()) |
| `moist` | int8 | Giá trị độ ẩm |

## API Endpoints

### 1. GET - Lấy toàn bộ dữ liệu
```
GET /api/data
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "created_at": "2025-11-25T10:30:45.123Z",
      "moist": 65
    },
    {
      "id": 2,
      "created_at": "2025-11-25T10:35:20.456Z",
      "moist": 72
    }
  ],
  "count": 2,
  "message": "Lấy toàn bộ dữ liệu thành công"
}
```

### 2. GET - Lấy dữ liệu theo id
```
GET /api/data/:id
```

**Example:** `GET /api/data/1`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "created_at": "2025-11-25T10:30:45.123Z",
    "moist": 65
  },
  "message": "Lấy dữ liệu thành công"
}
```

### 3. POST - Thêm record mới
```
POST /api/data
Content-Type: application/json

{
  "moist": 68
}
```

**Response:**
```json
{
  "success": true,
  "message": "Dữ liệu được lưu thành công",
  "data": {
    "id": 3,
    "created_at": "2025-11-25T10:40:15.789Z",
    "moist": 68
  }
}
```

### 4. PUT - Cập nhật dữ liệu
```
PUT /api/data/:id
Content-Type: application/json

{
  "moist": 75
}
```

**Example:** `PUT /api/data/1`

**Response:**
```json
{
  "success": true,
  "message": "Dữ liệu được cập nhật thành công",
  "data": {
    "id": 1,
    "created_at": "2025-11-25T10:30:45.123Z",
    "moist": 75
  }
}
```

### 5. DELETE - Xóa dữ liệu
```
DELETE /api/data/:id
```

**Example:** `DELETE /api/data/1`

**Response:**
```json
{
  "success": true,
  "message": "Xóa dữ liệu với id \"1\" thành công",
  "data": {
    "id": 1,
    "created_at": "2025-11-25T10:30:45.123Z",
    "moist": 65
  }
}
```

## Ví dụ sử dụng với cURL

```bash
# Thêm dữ liệu
curl -X POST http://localhost:3000/api/data \
  -H "Content-Type: application/json" \
  -d '{"moist":68}'

# Lấy toàn bộ dữ liệu
curl http://localhost:3000/api/data

# Lấy dữ liệu theo id
curl http://localhost:3000/api/data/1

# Cập nhật dữ liệu
curl -X PUT http://localhost:3000/api/data/1 \
  -H "Content-Type: application/json" \
  -d '{"moist":75}'

# Xóa dữ liệu
curl -X DELETE http://localhost:3000/api/data/1
```

## Ví dụ sử dụng với JavaScript (Fetch API)

```javascript
// Thêm dữ liệu
fetch('http://localhost:3000/api/data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ moist: 68 })
})
.then(res => res.json())
.then(data => console.log(data));

// Lấy toàn bộ dữ liệu
fetch('http://localhost:3000/api/data')
  .then(res => res.json())
  .then(data => console.log(data));

// Lấy dữ liệu theo id
fetch('http://localhost:3000/api/data/1')
  .then(res => res.json())
  .then(data => console.log(data));

// Cập nhật dữ liệu
fetch('http://localhost:3000/api/data/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ moist: 75 })
})
.then(res => res.json())
.then(data => console.log(data));

// Xóa dữ liệu
fetch('http://localhost:3000/api/data/1', {
  method: 'DELETE'
})
.then(res => res.json())
.then(data => console.log(data));
```

## Lưu ý

- Server kết nối trực tiếp với Supabase, dữ liệu được lưu persistent
- Tất cả dữ liệu được lưu trong table `soil` trên Supabase
- Các lỗi kết nối sẽ được trả về trong response JSON
- Server mặc định chạy trên port 3000
