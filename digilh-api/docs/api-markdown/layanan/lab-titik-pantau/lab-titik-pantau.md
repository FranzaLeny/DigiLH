# Titik Pantau Laboratorium API Documentation

Endpoint base URL: `/layanan/lab/titik-pantau`

---

## 1. List Titik Pantau

Endpoint: `GET /layanan/lab/titik-pantau`  
Description: Retrieve paginated list of environmental monitoring points.  
Auth: Requires `lab_titik_pantau:list` permission (optional for public read of active items).

### Query Parameters

| Parameter | Type    | Required | Description                             |
| --------- | ------- | -------- | --------------------------------------- |
| `page`    | integer | No       | Page number (default: 1)                |
| `limit`   | integer | No       | Items per page (default: 10, max: 1000) |
| `search`  | string  | No       | Search keyword in nama or alamat        |
| `status`  | integer | No       | Status filter                           |

### Errors

- 400 Bad Request: Validation error on query parameters.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

---

## 2. Get Detail Titik Pantau

Endpoint: `GET /layanan/lab/titik-pantau/{id}`  
Description: Retrieve single monitoring point detail.  
Auth: Requires `lab_titik_pantau:get` permission (optional for active items).

### Parameters

| Parameter | Type          | In   | Required | Description                  |
| --------- | ------------- | ---- | -------- | ---------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Titik Pantau Laboratorium |

### Errors

- 400 Bad Request: Invalid UUID parameter format.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Titik Pantau Laboratorium tidak ditemukan").

---

## 3. Create Titik Pantau

Endpoint: `POST /layanan/lab/titik-pantau`  
Description: Create a new environmental monitoring point.  
Auth: Requires `lab_titik_pantau:create` permission.

### Request Body

```json
{
	"nama": "Jembatan Lewoleba Hilir",
	"alamat": "Jembatan Lewoleba 50m ke arah muara",
	"latitude": "-8.37120000",
	"longitude": "123.57890000"
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

---

## 4. Update Titik Pantau

Endpoint: `PATCH /layanan/lab/titik-pantau/{id}`  
Description: Update environmental monitoring point.  
Auth: Requires `lab_titik_pantau:update` permission.

### Parameters

| Parameter | Type          | In   | Required | Description                  |
| --------- | ------------- | ---- | -------- | ---------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Titik Pantau Laboratorium |

### Request Body

```json
{
	"nama": "Jembatan Lewoleba Hilir Revisi",
	"alamat": "Jembatan Lewoleba 100m ke arah muara",
	"latitude": "-8.37120000",
	"longitude": "123.57890000"
}
```

### Errors

- 400 Bad Request: Validation error on request body or parameters.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Titik Pantau Laboratorium tidak ditemukan").
- 422 Unprocessable Content: Record locked and cannot be modified ("Data dengan status ... tidak dapat diubah lagi.").

---

## 5. Delete Titik Pantau

Endpoint: `DELETE /layanan/lab/titik-pantau/{id}`  
Description: Delete environmental monitoring point.  
Auth: Requires `lab_titik_pantau:delete` permission.

### Parameters

| Parameter | Type          | In   | Required | Description                  |
| --------- | ------------- | ---- | -------- | ---------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Titik Pantau Laboratorium |

### Errors

- 400 Bad Request: Invalid UUID parameter format.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Titik Pantau Laboratorium tidak ditemukan").
- 422 Unprocessable Content: Record locked and cannot be deleted ("Data dengan status ... tidak dapat dihapus lagi.").
