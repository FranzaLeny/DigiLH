## 1. Create Presigned URL

**Endpoint**: `POST /storage/{entity}/presigned`  
**Description**: Generate a presigned POST URL for direct file upload to S3/R2.  
**Auth**: Requires `storage: create` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON or missing/invalid fields (e.g. file size exceeding limits, disallowed content types).
  - `params` → invalid route parameters (entity not allowed).
- `401 Unauthorized`: Session expired or invalid token.
- `403 Forbidden`: User lacks permission.
- `500 Internal Server Error`: Server-side failure.

### Response

```json
{
	"url": "https://bucket-name.s3.region.amazonaws.com",
	"fields": {
		"key": "presensi/user-id/2026-07-12/123456789.jpg",
		"Content-Type": "image/jpeg",
		"Policy": "...",
		"X-Amz-Signature": "..."
	}
}
```

---

## 2. Get File Preview

**Endpoint**: `GET /storage/{entity}/preview`  
**Description**: Get public/preview URL for a file.  
**Auth**: Requires valid authenticated session.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid or missing `key` parameter.
  - `params` → invalid route parameters (entity not allowed).
- `401 Unauthorized`: Session expired or invalid token.
- `500 Internal Server Error`: Server-side failure.

### Response

```json
{ "url": "https://bucket-name.s3.region.amazonaws.com/presensi/user-id/2026-07-12/123456789.jpg" }
```

---

## 3. Check File Exists

**Endpoint**: `GET /storage/{entity}/exists`  
**Description**: Check if a file exists in the storage.  
**Auth**: Requires valid authenticated session.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid or missing `key` parameter.
  - `params` → invalid route parameters (entity not allowed).
- `401 Unauthorized`: Session expired or invalid token.
- `500 Internal Server Error`: Server-side failure.

### Response

```json
{ "exists": true }
```

---

## 4. Delete File

**Endpoint**: `DELETE /storage/{entity}`  
**Description**: Delete a file from storage.  
**Auth**: Requires `storage: deleteOwned` (can only delete own files) or `storage: delete` (can delete any files).

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON or missing `key` parameter.
  - `params` → invalid route parameters (entity not allowed).
- `401 Unauthorized`: Session expired or invalid token.
- `403 Forbidden`: User lacks permission to delete the file (e.g. attempting to delete another user's file without full delete permission).
- `404 Not Found`: File not found in storage.
- `500 Internal Server Error`: Server-side failure.

### Response

```json
{ "deleted": true }
```
