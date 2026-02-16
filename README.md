# TaskFlow — Real-Time Task Collaboration Platform

A production-grade **Trello/Notion-lite** built with React, Node.js, Socket.io, and Prisma. Features real-time sync, drag-and-drop, JWT authentication, and a polished dark UI.

![Stack](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![Stack](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express)
![Stack](https://img.shields.io/badge/Socket.io-4-010101?style=flat-square&logo=socket.io)
![Stack](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd hintro

# 2. Backend setup
cd backend
cp .env.example .env     # Already configured for local dev
npm install
npx prisma db push       # Create SQLite database
npx tsx prisma/seed.ts   # Seed demo data

# 3. Frontend setup (in a new terminal)
cd frontend
npm install

# 4. Start both servers
# Terminal 1:
cd backend && npm run dev
# Terminal 2:
cd frontend && npm run dev
```

Open **http://localhost:5173** in your browser.

### Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| `alice@demo.com` | `password123` | Board Owner |
| `bob@demo.com` | `password123` | Member |
| `charlie@demo.com` | `password123` | Member |

---

## `.env` Template

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

---

## 🏗️ Architecture

### Frontend Architecture

```
frontend/src/
├── components/
│   ├── layout/          # Navbar
│   ├── task/            # TaskCard (sortable), TaskModal (detail view)
│   └── ui/              # Button, Input, Modal, Avatar, Spinner
├── pages/
│   ├── Login.tsx         # JWT login with error handling
│   ├── Signup.tsx        # User registration
│   ├── Dashboard.tsx     # Board grid with CRUD
│   └── BoardView.tsx     # Main board with lists, drag-and-drop, search
├── store/
│   ├── authStore.ts      # Zustand — auth state, token, auto-connect socket
│   └── boardStore.ts     # Zustand — boards, lists, tasks, optimistic updates
├── services/
│   └── api.ts            # Axios instance with JWT interceptor, all API calls
├── socket/
│   └── index.ts          # Socket.io client — connect, rooms, events
└── App.tsx               # React Router with protected/public routes
```

**Key patterns:**
- **Zustand** for global state — lightweight, no boilerplate
- **Optimistic updates** — UI updates instantly on drag, rolls back on server error
- **Socket.io listeners** per board room — auto-join on mount, auto-leave on unmount
- **Axios interceptors** — auto-attach JWT, auto-redirect on 401

### Backend Architecture

```
backend/src/
├── index.ts                    # Express + Socket.io server
├── config/constants.ts         # All configuration constants
├── lib/prisma.ts               # Prisma client singleton
├── middlewares/
│   ├── auth.ts                 # JWT verification
│   ├── validate.ts             # Zod schema validation
│   └── errorHandler.ts         # Centralized error handler + AppError class
├── modules/
│   ├── auth/                   # Signup, login, profile (JWT)
│   ├── board/                  # Board CRUD + membership management
│   ├── list/                   # List CRUD with auto-positioning
│   ├── task/                   # Task CRUD + move + assign + pagination + search
│   └── activity/               # Activity log with pagination
├── socket/
│   └── index.ts                # Socket.io — JWT auth, rooms, event emission
└── types/index.ts              # Shared TypeScript interfaces
```

**Key patterns:**
- **Clean architecture**: controller → service → Prisma (no business logic in controllers)
- **Zod validation** on every mutating endpoint
- **Centralized error handling** with custom `AppError` class
- **Socket.io rooms** per board — events broadcast to all connected members

---

## 📊 Database Schema

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│     User     │       │    Board     │       │     List     │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id        PK │◄─────┐│ id        PK │◄──┐  │ id        PK │
│ email     UQ │      ││ title        │   │  │ title        │
│ name         │      ││ description  │   │  │ position     │
│ password     │      ││ createdById FK├───┘  │ boardId   FK │
│ createdAt    │      │└──────────────┘      └──────┬───────┘
└──────┬───────┘      │                             │
       │              │  ┌──────────────┐           │
       │              │  │ BoardMember  │           │
       │              │  ├──────────────┤    ┌──────┴───────┐
       │              ├──┤ userId    FK │    │     Task     │
       │              │  │ boardId   FK │    ├──────────────┤
       │              │  │ role         │    │ id        PK │
       │              │  │ joinedAt     │    │ title        │
       │              │  └──────────────┘    │ description  │
       │              │                      │ status       │
       │              │  ┌──────────────┐    │ position     │
       │              │  │TaskAssignee  │    │ listId    FK │
       ├──────────────┼──┤ userId    FK │    │ createdById  │
       │              │  │ taskId    FK ├────┤ createdAt    │
       │              │  │ assignedAt   │    │ updatedAt    │
       │              │  └──────────────┘    └──────┬───────┘
       │              │                             │
       │              │  ┌──────────────┐           │
       │              │  │ ActivityLog  │           │
       └──────────────┼──┤ userId    FK │           │
                      │  │ boardId   FK │           │
                      │  │ taskId    FK ├───────────┘
                      │  │ action       │
                      │  │ details      │
                      │  │ createdAt    │
                      │  └──────────────┘
```

**Indexes:** `boardId` on List, `listId` on Task, `boardId` on ActivityLog, `taskId` on TaskAssignee, `userId` on TaskAssignee, `createdById` on Task and Board.

---

## 📡 API Contract

### Auth
| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `POST` | `/api/auth/signup` | `{ email, name, password }` | `{ user, token }` |
| `POST` | `/api/auth/login` | `{ email, password }` | `{ user, token }` |
| `GET` | `/api/auth/me` | — | `{ user }` |

### Boards
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `GET` | `/api/boards` | — | List user's boards |
| `POST` | `/api/boards` | `{ title, description? }` | Create board |
| `GET` | `/api/boards/:id` | — | Get board with lists+tasks |
| `PUT` | `/api/boards/:id` | `{ title?, description? }` | Update board |
| `DELETE` | `/api/boards/:id` | — | Delete board (owner only) |
| `POST` | `/api/boards/:id/members` | `{ email }` | Add member |
| `DELETE` | `/api/boards/:id/members/:memberId` | — | Remove member |

### Lists
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `GET` | `/api/boards/:boardId/lists` | — | Get lists |
| `POST` | `/api/boards/:boardId/lists` | `{ title, position? }` | Create list |
| `PUT` | `/api/lists/:id` | `{ title?, position? }` | Update list |
| `DELETE` | `/api/lists/:id` | — | Delete list |

### Tasks
| Method | Endpoint | Body/Query | Description |
|--------|----------|------------|-------------|
| `GET` | `/api/boards/:boardId/tasks` | `?page&limit&search&status&listId` | Paginated + searchable |
| `POST` | `/api/boards/:boardId/tasks` | `{ title, description?, listId, status? }` | Create task |
| `GET` | `/api/tasks/:id` | — | Get single task |
| `PUT` | `/api/tasks/:id` | `{ title?, description?, status? }` | Update |
| `DELETE` | `/api/tasks/:id` | — | Delete |
| `PUT` | `/api/tasks/:id/move` | `{ listId, position }` | Move task |
| `POST` | `/api/tasks/:id/assignees` | `{ userId }` | Assign user |
| `DELETE` | `/api/tasks/:id/assignees/:userId` | — | Unassign user |

### Activity
| Method | Endpoint | Query | Description |
|--------|----------|-------|-------------|
| `GET` | `/api/boards/:boardId/activity` | `?page&limit` | Paginated activity log |

All protected endpoints require `Authorization: Bearer <token>` header.

---

## 🔌 WebSocket Events

| Event | Direction | Payload | Trigger |
|-------|-----------|---------|---------|
| `join_board` | Client → Server | `{ boardId }` | User opens a board |
| `leave_board` | Client → Server | `{ boardId }` | User leaves a board |
| `task_created` | Server → Room | Full task object | Task created via API |
| `task_updated` | Server → Room | Full task object | Task updated via API |
| `task_deleted` | Server → Room | `{ taskId }` | Task deleted via API |
| `task_moved` | Server → Room | `{ taskId, task, position }` | Task dragged across lists |
| `member_assigned` | Server → Room | `{ taskId, userId, assignee }` | User assigned/unassigned |
| `list_created` | Server → Room | Full list object | List created |
| `list_deleted` | Server → Room | `{ listId }` | List deleted |

**Authentication:** Socket.io uses `auth.token` in handshake headers, verified with the same JWT secret.

---

## ⚡ Real-Time Sync Strategy

1. User opens a board → client joins Socket.io room `board:{boardId}`
2. Any CRUD action triggers a REST API call
3. After successful DB write, the server emits the corresponding event to the board room
4. All connected clients receive the event and update their Zustand store
5. **Optimistic UI**: The initiating client updates locally before the server responds; rolls back on error
6. User leaves the board → client leaves the room, event listeners cleaned up

---

## 📈 Scalability Considerations

| Concern | Current Approach | Production Scale |
|---------|-----------------|-----------------|
| Database | SQLite (dev) | Migrate to PostgreSQL with connection pooling |
| Real-time | Single Socket.io server | Redis adapter for horizontal scaling |
| Auth | JWT in localStorage | Add refresh tokens, HTTP-only cookies |
| Search | SQL `CONTAINS` | Full-text search with PostgreSQL tsvector or Elasticsearch |
| File uploads | Not implemented | S3/Cloudflare R2 for attachments |
| Rate limiting | Not implemented | Express rate-limit middleware |
| Caching | No caching | Redis cache for board data, invalidate on write |
| Deployment | Local dev | Docker + Kubernetes, or Vercel (FE) + Railway (BE) |

---

## 🧪 Testing

```bash
cd backend
npm test
```

Tests cover:
- **Auth**: signup, login, duplicate email rejection, invalid credentials, profile retrieval
- **Task CRUD**: create, paginate, search, get by ID, update, delete

---

## 🏛️ Assumptions & Trade-offs

1. **SQLite** for zero-setup local development — easily swappable to PostgreSQL by changing `provider` in `schema.prisma`
2. **No email verification** — signup is immediate for demo purposes
3. **JWT in localStorage** — production should use HTTP-only cookies
4. **No file uploads** — focused on core collaboration features
5. **Soft-delete not implemented** — tasks are hard-deleted; production should use soft-delete
6. **No rate limiting** — should be added for production APIs
7. **Activity log stores details as JSON string** — SQLite lacks native JSON type; PostgreSQL would use `jsonb`
8. **Frontend filtering** is client-side for searched tasks within a board view; API pagination handles server-side filtering
