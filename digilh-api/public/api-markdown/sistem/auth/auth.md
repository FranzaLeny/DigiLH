# Sistem Auth

**Base URL**: `/auth`

## 1. Sign In with Email

**Endpoint**: `POST /auth/sign-in/email`
**Description**: Sign in using email and password.
**Auth**: Public.

### Request Body (JSON)

| Field        | Type      | Required | Description                                                  |
| :----------- | :-------- | :------: | :----------------------------------------------------------- |
| `email`      | `string`  | **Yes**  | User email address                                           |
| `password`   | `string`  | **Yes**  | User password                                                |
| `rememberMe` | `boolean` |    No    | If `false`, session will not be remembered (default: `true`) |

**Example**:

```json
{ "email": "fxil@email.com", "password": "password", "rememberMe": true }
```

### Response

- Success response (200 OK)
```json
{
	"token": "session-token-string",
	"user": {
		"id": "uuid",
		"name": "User Name",
		"email": "user@email.com",
		"role": "admin|user",
		"skpdId": "uuid"
	}
}
```

---

## 2. Sign In with Username (NIP)

**Endpoint**: `POST /auth/sign-in/username`
**Description**: Sign in using username and password. In this system, the `username` field corresponds to the Pegawai's NIP (Nomor Induk Pegawai), establishing a direct link between the user account and their Pegawai record.
**Auth**: Public.

### Request Body (JSON)

| Field        | Type      | Required | Description                                                  |
| :----------- | :-------- | :------: | :----------------------------------------------------------- |
| `username`   | `string`  | **Yes**  | User's NIP (Nomor Induk Pegawai)                             |
| `password`   | `string`  | **Yes**  | User password                                                |
| `rememberMe` | `boolean` |    No    | If `false`, session will not be remembered (default: `true`) |

**Example**:

```json
{ "username": "198505202010011001", "password": "password", "rememberMe": true }
```

### Response

- Success response (200 OK)
```json
{
	"token": "session-token-string",
	"user": {
		"id": "uuid",
		"name": "User Name",
		"email": "user@email.com",
		"username": "198505202010011001",
		"role": "admin|user"
	}
}
```

---

## 3. Get Current Session

**Endpoint**: `GET /auth/get-session`
**Description**: Retrieve information about the current active session and user.
**Auth**: Requires active session.

### Response

- Success response (200 OK)
```json
{
	"session": {
		"id": "uuid",
		"expiresAt": "date-time",
		"ipAddress": "string",
		"userAgent": "string",
		"userId": "uuid"
	},
	"user": { "id": "uuid", "name": "User Name", "email": "user@email.com", "role": "admin|user" }
}
```

---

## 4. Sign Out

**Endpoint**: `POST /auth/sign-out`
**Description**: Terminate the current user session.
**Auth**: Requires active session.

### Response

- Success response (200 OK)
```json
{ "success": true }
```

---

## 5. List Active Sessions

**Endpoint**: `GET /auth/list-sessions`
**Description**: List all active sessions for the current user (Multi-device support).
**Auth**: Requires active session.

### Response

- Success response (200 OK)
```json
[
	{
		"id": "uuid",
		"expiresAt": "date-time",
		"ipAddress": "string",
		"userAgent": "string",
		"createdAt": "date-time"
	}
]
```

---

## 6. Revoke Session

**Endpoint**: `POST /auth/revoke-session`
**Description**: Revoke or delete a specific session by ID.
**Auth**: Requires active session.

### Request Body (JSON)

| Field | Type     | Required | Description              |
| :---- | :------- | :------: | :----------------------- |
| `id`  | `string` | **Yes**  | Session ID to be revoked |

---

## 7. Admin: List Users

**Endpoint**: `GET /auth/admin/list-users`
**Description**: Retrieve a list of all users (Admin only).
**Auth**: Requires `admin` role.

### Response

- Success response (200 OK)
```json
{
	"users": [
		{ "id": "uuid", "name": "string", "email": "string", "role": "admin|user", "banned": false }
	]
}
```

---

## 8. Admin: Management Operations

Other administrative operations available (Admin only):

| Operation            | Endpoint                              | Description                              |
| :------------------- | :------------------------------------ | :--------------------------------------- |
| **Set Role**         | `POST /auth/admin/set-role`           | Change user role (`admin`, `user`, etc.) |
| **Ban User**         | `POST /auth/admin/ban-user`           | Prevent user from logging in             |
| **Unban User**       | `POST /auth/admin/unban-user`         | Unblock a user                           |
| **Remove User**      | `POST /auth/admin/remove-user`        | Permanently delete a user                |
| **Impersonate**      | `POST /auth/admin/impersonate-user`   | Login as another user                    |
| **Stop Impersonate** | `POST /auth/admin/stop-impersonating` | Stop impersonating another user          |
