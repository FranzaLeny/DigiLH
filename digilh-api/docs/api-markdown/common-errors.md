# Common API Error Responses

This document describes the standard error formats returned by the API. These errors apply to all endpoints unless otherwise specified.

## 1. Validation Error (400 Bad Request)

Returned when request parameters (query, path params, or JSON body) fail validation.

**Response Body**:

```json
{
	"error": "VALIDATION_ERROR",
	"message": "Data yang dikirim tidak valid. Silakan periksa data yang Anda kirim",
	"fieldErrors": { "fieldName": ["Error message 1", "Error message 2"] },
	"formErrors": []
}
```

### Examples:

- **Query Param Error**: Invalid type for `page` or `limit`.
- **Path Param Error**: Invalid UUID format for `:id`.
- **JSON Body Error**: Missing required fields or string length violation.

---

## 2. Not Found (404 Not Found)

Returned when a specific resource ID does not exist in the database.

**Response Body**:

```json
{
 "error": "DATA_NOT_FOUND",
 "message": "Data tidak ditemukan.",
}
```
_Note: The `message` may vary depending on the feature (e.g., "SKPD tidak ditemukan")._

---

## 3. Forbidden (403 Forbidden)

Returned when the authenticated user does not have the required role or permission.

**Response Body**:

```json
{
 "error": "FORBIDDEN",
 "message": "Anda tidak memiliki akses.",
}
```

---

## 4. Unprocessable Entity (422 Unprocessable Entity)

Returned when the request is syntactically correct but cannot be processed due to business rule violations.

**Response Body**:

```json
{
 "error": "UNPROCESSABLE_ENTITY",
 "message": "Specific business error message",
}
```

---

## 5. Unauthorized (401 Unauthorized)

Returned when the user is not authenticated or the session is expired.

**Response Body**:

```json
{
 "error": "UNAUTHORIZED",
 "message": "Sesi berakhir atau tidak valid.",
}
```

---

## 6. Internal Server Error (500)

Returned when an unexpected error occurs on the server.

**Response Body**:

```json
{
 "error": "INTERNAL_SERVER_ERROR",
 "message": "Terjadi kesalahan pada server. Silakan coba lagi nanti.",
}
```
