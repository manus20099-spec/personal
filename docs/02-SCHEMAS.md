# 02 — Schemas and API contract

## Profile
`{ id, displayName, role, tagline, introduction, location, github, email, skills: string[] }`

## Project
`{ slug, title, index, category, summary, description, technologies: string[], route, status: "live" | "building", accent, media: [{ id, type, url, alt }], highlights: string[] }`

## Experiment
`{ slug, name, description, route, type, presets: [{ id, name, settings: object }] }`

## Board
`{ id: uuid, name, tokenHash, tasks: Task[], createdAt, updatedAt }`. Editing tokens are returned **once**, on creation, and never returned from reads.

## Task
`{ id: uuid, title: 1..100 chars, description: <=500 chars, status: "ideas" | "progress" | "done", priority: "low" | "medium" | "high", createdAt, updatedAt }`

## ContactMessage
`{ id: uuid, name: 2..80 chars, email: valid <=254, message: 10..2000 chars, createdAt, status: "new" }`

## REST API
| Method | Path | Purpose | Authorization |
|---|---|---|---|
| GET | `/api/health` | Service status | Public |
| GET | `/api/profile` | Developer public info | Public |
| GET | `/api/projects` | All portfolio projects | Public |
| GET | `/api/projects/:slug` | One case study | Public |
| GET | `/api/experiments` | Laboratory apps | Public |
| GET | `/api/experiments/:slug` | One experiment | Public |
| POST | `/api/contact` | Persist contact message | Public, rate-limited |
| POST | `/api/boards` | Create an anonymous private board | Public, rate-limited |
| GET | `/api/boards/:id` | Read private board and tasks | Bearer board token |
| POST | `/api/boards/:id/tasks` | Create task | Bearer board token |
| PATCH | `/api/boards/:id/tasks/:taskId` | Update task | Bearer board token |
| DELETE | `/api/boards/:id/tasks/:taskId` | Delete task | Bearer board token |
| GET | `/api/admin/messages` | View submissions | `x-admin-key` (configured) |

## Data safety
- Request bodies max 20 KiB, no HTML inserted into page content, standard escaping via DOM text rendering.
- Content-type JSON, reject invalid input with 422 and stable error shape.
- Same-origin frontend and API; no wildcard CORS.
- Basic per-IP rate limiting on anonymous writes (best effort, in-memory; use infrastructure-level limits when deploying).
- Message saving is **not** an email delivery system. UI accurately reports that it was saved.
- `DB_DRIVER=file` for dependency-free local demo; `DB_DRIVER=mongo` and `MONGODB_URI` to enable Mongoose with real MongoDB.
