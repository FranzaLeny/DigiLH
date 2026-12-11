# Umum Kop Surat

**Base URL**: /umum/kop-surat

## Schema Definitions

### TextStyle (Object)

| Property        | Type     | Default  | Description                   |
| :-------------- | :------- | :------: | :---------------------------- |
| `fontSize`      | `number` |    12    | Font size in px               |
| `fontWeight`    | `string` | `normal` | `normal` \| `bold`            |
| `fontStyle`     | `string` | `normal` | `normal` \| `italic`          |
| `textAlign`     | `string` |  `left`  | `left` \| `center` \| `right` |
| `fontFamily`    | `string` | `Arial`  | Font family name              |
| `letterSpacing` | `number` |    0     | Letter spacing                |
| `lineHeight`    | `number` |    1     | Line height ratio             |
| `textTransform` | `string` |  `none`  | `uppercase` \| `none`         |

### LogoStyle (Object)

| Property    | Type     |  Default  | Description          |
| :---------- | :------- | :-------: | :------------------- |
| `width`     | `number` |     2     | Logo width           |
| `height`    | `number` |     2     | Logo height          |
| `objectFit` | `string` | `contain` | `contain` \| `cover` |

---

## 1. List Kop Surat

**Endpoint**: `GET /umum/kop-surat`
**Description**: Retrieve a paginated list of Kop Surat.
**Auth**: Requires `kop_surat: list` permission.

### Query Parameters

| Field       | Type               | Required | Description                                                 |
| :---------- | :----------------- | :------: | :---------------------------------------------------------- |
| `page`      | `integer`          |    No    | Current page number (default: 1)                            |
| `limit`     | `integer`          |    No    | Items per page (default: 10)                                |
| `search`    | `string`           |    No    | Search by name                                              |
| `skpdId`    | `uuid`             |    No    | Filter by SKPD ID                                           |
| `jenis`     | `integer`          |    No    | Filter by type                                              |
| `isDefault` | `integer`          |    No    | Filter by default status (1 for default, 0 for non-default) |
| `status`    | `integer \| array` |    No    | Filter by status code(s)                                    |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid or missing query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"id": "uuid",
			"nama": "Kop Surat DLH",
			"jenis": 1,
			"status": 1,
			"isDefault": 0,
			"updatedBy": "uuid"
		}
	],
	"meta": {
		"total": 10,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Kop Surat Detail

**Endpoint**: `GET /umum/kop-surat/:id`
**Description**: Get detailed information about a specific Kop Surat.
**Auth**: Requires `kop_surat: get` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `query` → invalid or missing query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"skpdId": "uuid | null",
	"status": 10,
	"isDefault": 0,
	"jenis": 1,
	"nama": "string",
	"topBaris1": "string | null",
	"topBaris1Style": {
		"fontSize": 12,
		"fontWeight": "normal",
		"fontStyle": "normal",
		"textAlign": "left",
		"fontFamily": "Arial",
		"letterSpacing": 0,
		"lineHeight": 1,
		"textTransform": "none"
	},
	"topBaris2": "string | null",
	"topBaris2Style": {},
	"topBaris3": "string | null",
	"topBaris3Style": {},
	"topBaris4": "string | null",
	"topBaris4Style": {},
	"topBaris5": "string | null",
	"topBaris5Style": {},
	"topBaris6": "string | null",
	"topBaris6Style": {},
	"topPemisah": true,
	"topLogo1": "string | null",
	"topLogo1Style": { "width": 2, "height": 2, "objectFit": "contain" },
	"topLogo2": "string | null",
	"topLogo2Style": {},
	"bottomBaris1": "string | null",
	"bottomBaris1Style": {},
	"bottomBaris2": "string | null",
	"bottomBaris2Style": {},
	"bottomBaris3": "string | null",
	"bottomBaris3Style": {},
	"bottomBaris4": "string | null",
	"bottomBaris4Style": {},
	"bottomPemisah": false,
	"bottomLogo1": "string | null",
	"bottomLogo1Style": {},
	"bottomLogo2": "string | null",
	"bottomLogo2Style": {},
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Kop Surat tidak ditemukan." }
```

---

## 3. Create Kop Surat

**Endpoint**: `POST /umum/kop-surat`
**Description**: Create a new Kop Surat template.
**Auth**: Requires `kop_surat: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields (including within nested style objects or attempts to send `isDefault`) will cause a `400 Bad Request`.

| Field            | Type           | Required | Description        |
| :--------------- | :------------- | :------: | :----------------- |
| `nama`           | `string`       | **Yes**  | Identity name      |
| `jenis`          | `number`       | **Yes**  | Type code          |
| `status`         | `number`       | **Yes**  | Status code        |
| `skpdId`         | `uuid \| null` |    No    | SKPD ID            |
| `topBaris1`      | `string`       | **Yes**  | Row 1 text         |
| `topBaris1Style` | `TextStyle`    | **Yes**  | Row 1 style        |
| `topPemisah`     | `boolean`      |    No    | Show top separator |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (201 Created)
```json
{
	"id": "uuid",
	"skpdId": "uuid | null",
	"status": 1,
	"isDefault": 0,
	"jenis": 1,
	"nama": "string",
	"topBaris1": "string | null",
	"topBaris1Style": {},
	"topBaris2": "string | null",
	"topBaris2Style": {},
	"topBaris3": "string | null",
	"topBaris3Style": {},
	"topBaris4": "string | null",
	"topBaris4Style": {},
	"topBaris5": "string | null",
	"topBaris5Style": {},
	"topBaris6": "string | null",
	"topBaris6Style": {},
	"topPemisah": true,
	"topLogo1": "string | null",
	"topLogo1Style": {},
	"topLogo2": "string | null",
	"topLogo2Style": {},
	"bottomBaris1": "string | null",
	"bottomBaris1Style": {},
	"bottomBaris2": "string | null",
	"bottomBaris2Style": {},
	"bottomBaris3": "string | null",
	"bottomBaris3Style": {},
	"bottomBaris4": "string | null",
	"bottomBaris4Style": {},
	"bottomPemisah": false,
	"bottomLogo1": "string | null",
	"bottomLogo1Style": {},
	"bottomLogo2": "string | null",
	"bottomLogo2Style": {},
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 4. Update Kop Surat

**Endpoint**: `PATCH /umum/kop-surat/:id`
**Description**: Update existing Kop Surat template.
**Auth**: Requires `kop_surat: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`. Nested style objects also enforce strict fields. Sending `isDefault` is **not allowed** here.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` and `isDefault` cannot be included in this object. Supports partial updates for nested styles.

### Errors

- `400 Bad Request`: Validation error on request input:
- `body` → invalid JSON or missing/invalid fields (including unknown fields like `isDefault`)
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data tidak dapat diubah karena status data sudah aktif atau lebih tinggi."
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"skpdId": "uuid | null",
	"status": 10,
	"isDefault": 0,
	"jenis": 1,
	"nama": "string",
	"topBaris1": "string | null",
	"topBaris1Style": {},
	"topBaris2": "string | null",
	"topBaris2Style": {},
	"topBaris3": "string | null",
	"topBaris3Style": {},
	"topBaris4": "string | null",
	"topBaris4Style": {},
	"topBaris5": "string | null",
	"topBaris5Style": {},
	"topBaris6": "string | null",
	"topBaris6Style": {},
	"topPemisah": true,
	"topLogo1": "string | null",
	"topLogo1Style": {},
	"topLogo2": "string | null",
	"topLogo2Style": {},
	"bottomBaris1": "string | null",
	"bottomBaris1Style": {},
	"bottomBaris2": "string | null",
	"bottomBaris2Style": {},
	"bottomBaris3": "string | null",
	"bottomBaris3Style": {},
	"bottomBaris4": "string | null",
	"bottomBaris4Style": {},
	"bottomPemisah": false,
	"bottomLogo1": "string | null",
	"bottomLogo1Style": {},
	"bottomLogo2": "string | null",
	"bottomLogo2Style": {},
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 5. Delete Kop Surat

**Endpoint**: `DELETE /umum/kop-surat/:id`
**Description**: Permanently delete a Kop Surat record.
**Auth**: Requires `kop_surat: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data tidak dapat dihapus karena status data sudah aktif atau lebih tinggi."
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

---

## 6. Get Default Kop Surat

**Endpoint**: `GET /umum/kop-surat/default`
**Description**: Get the Kop Surat currently set as DEFAULT.
**Auth**: Requires `kop_surat: get` permission.

### Query Parameters

| Field    | Type   | Required | Description                                                                         |
| :------- | :----- | :------: | :---------------------------------------------------------------------------------- |
| `skpdId` | `uuid` |    No    | Optional SKPD ID to fetch specific default template, falling back to global default |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Default Kop Surat not found
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"skpdId": "uuid | null",
	"status": 10,
	"isDefault": 1,
	"jenis": 1,
	"nama": "string",
	"topBaris1": "string | null",
	"topBaris1Style": {
		"fontSize": 12,
		"fontWeight": "normal",
		"fontStyle": "normal",
		"textAlign": "left",
		"fontFamily": "Arial",
		"letterSpacing": 0,
		"lineHeight": 1,
		"textTransform": "none"
	},
	"topBaris2": "string | null",
	"topBaris2Style": {},
	"topBaris3": "string | null",
	"topBaris3Style": {},
	"topBaris4": "string | null",
	"topBaris4Style": {},
	"topBaris5": "string | null",
	"topBaris5Style": {},
	"topBaris6": "string | null",
	"topBaris6Style": {},
	"topPemisah": true,
	"topLogo1": "string | null",
	"topLogo1Style": { "width": 2, "height": 2, "objectFit": "contain" },
	"topLogo2": "string | null",
	"topLogo2Style": {},
	"bottomBaris1": "string | null",
	"bottomBaris1Style": {},
	"bottomBaris2": "string | null",
	"bottomBaris2Style": {},
	"bottomBaris3": "string | null",
	"bottomBaris3Style": {},
	"bottomBaris4": "string | null",
	"bottomBaris4Style": {},
	"bottomPemisah": false,
	"bottomLogo1": "string | null",
	"bottomLogo1Style": {},
	"bottomLogo2": "string | null",
	"bottomLogo2Style": {},
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Kop Surat Default tidak ditemukan." }
```

---

## 7. Update Default Kop Surat

**Endpoint**: `PATCH /umum/kop-surat/:id/default`
**Description**: Set a specific Kop Surat as the default. This will unset the previous default template under the same scope (SKPD).
**Auth**: Requires `kop_surat: update` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Kop Surat not found
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"skpdId": "uuid | null",
	"status": 10,
	"isDefault": 1,
	"jenis": 1,
	"nama": "string",
	"topBaris1": "string | null",
	"topBaris1Style": {},
	"topBaris2": "string | null",
	"topBaris2Style": {},
	"topBaris3": "string | null",
	"topBaris3Style": {},
	"topBaris4": "string | null",
	"topBaris4Style": {},
	"topBaris5": "string | null",
	"topBaris5Style": {},
	"topBaris6": "string | null",
	"topBaris6Style": {},
	"topPemisah": true,
	"topLogo1": "string | null",
	"topLogo1Style": {},
	"topLogo2": "string | null",
	"topLogo2Style": {},
	"bottomBaris1": "string | null",
	"bottomBaris1Style": {},
	"bottomBaris2": "string | null",
	"bottomBaris2Style": {},
	"bottomBaris3": "string | null",
	"bottomBaris3Style": {},
	"bottomBaris4": "string | null",
	"bottomBaris4Style": {},
	"bottomPemisah": false,
	"bottomLogo1": "string | null",
	"bottomLogo1Style": {},
	"bottomLogo2": "string | null",
	"bottomLogo2Style": {},
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 8. Count Kop Surat

**Endpoint**: `GET /umum/kop-surat/count`
**Description**: Get the total number of Kop Surat matching the filters.
**Auth**: Requires `kop_surat: list` permission.

### Query Parameters

| Field       | Type               | Required | Description                                                 |
| :---------- | :----------------- | :------: | :---------------------------------------------------------- |
| `search`    | `string`           |    No    | Search by name                                              |
| `skpdId`    | `uuid`             |    No    | Filter by SKPD ID                                           |
| `jenis`     | `integer`          |    No    | Filter by type                                              |
| `isDefault` | `integer`          |    No    | Filter by default status (1 for default, 0 for non-default) |
| `status`    | `integer \| array` |    No    | Filter by status code(s)                                    |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 10 }
```
