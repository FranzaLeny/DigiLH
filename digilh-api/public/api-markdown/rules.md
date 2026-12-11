# API Documentation Standards

All API documentation for **DigiLH API** must follow these strict standards to ensure consistency for the Front-End team and external consumers.

## File Location & Naming

- **Path**: `public/api-markdown/<domain>/<feature>/<feature-name>.md`
- **Format**: Markdown (.md)
- **Casing**: kebab-case for folders and file names.

## Document Structure

### 1. Header

Each document must start with a `# <Domain> <Feature>` title followed by the `**Base URL**`.

```markdown
# Umum Pegawai

**Base URL**: `/umum/pegawai`
```

### 2. Endpoint Sections

Each endpoint must be documented in a numbered section following this order:

1. List
2. Get Detail
3. Create
4. Update
5. Delete
6. Custom endpoints

### 3. Section Format

Each section must contain:

- **Title**: `## <number>. <Endpoint Name>`
- **Endpoint**: `**Endpoint**: <METHOD> <PATH>`
- **Description**: Concise explanation of the endpoint's purpose.
- **Auth**: Required permissions (e.g., `Requires pegawai: list permission`).
- **Request Components**: (Only if applicable) `Query Parameters`, `Path Parameters`, or `Request Body`.
- **Errors**: Standard list of error codes.
- **Response**: Sample JSON response derived from actual code.

## Language Rules

- **English**: Used for structure, headings, descriptions, and technical terms.
- **Bahasa Indonesia**: Used for error messages and domain-specific labels (e.g., "SKPD", "Surat Keluar").
- **Do NOT translate**: Feature names, object names, or domain names (keep "Surat Keluar", NOT "Outgoing Mail").

## Common Errors

Refer to [Common API Errors](./common-errors.md) for standard error formats.
