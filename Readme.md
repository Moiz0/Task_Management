# Task Management System

A real-time collaborative task management application where team members work together on projects using a Kanban board with shared cumulative timers.

## Features

- **User Authentication**: Registration and login (automatic company assignment)
- **Collaborative Workspace**: All users share a single company workspace
- **Project Management**: Create and view projects
- **Kanban Board**: Drag-and-drop tasks across To Do → In Progress → Done
- **Multi-User Timers**: Multiple users can work on the same task simultaneously
- **Cumulative Time Tracking**: Timer shows total accumulated work time from all users
- **Real-Time Updates**: Live task updates via WebSockets

## Tech Stack


### Backend
- Node.js + Express
- MongoDB + Mongoose
- Socket.IO (WebSockets)
- JWT Authentication
- bcryptjs (Password hashing)

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Socket.IO Client
- Cookies (js-cookie)
- CSS3

 
 

## System Architecture


### Component Architecture

**Backend (MVC Pattern)**
```
backend/src/
├── models/          # Mongoose schemas (User, Company, Project, Task)
├── controllers/     # Business logic
├── routes/          # API endpoints
├── middleware/      # JWT authentication
└── server.js        # Express + Socket.IO setup
```

**Frontend (Next.js App Router)**
```
frontend/src/
├── app/            # Pages (login, register, dashboard, project/[id])
├── components/     # React components (KanbanBoard, TaskCard)
├── lib/            # Utilities (auth, api)
└── types/          # TypeScript definitions
```

### Database Schema

**Users** → **Company** (N:1)  
**Projects** → **Company** (N:1)  
**Tasks** → **Project** (N:1)  
**Tasks** ↔ **Users** (N:N via assignees and activeUsers)
```javascript
Task {
  title: String,
  status: 'todo' | 'inprogress' | 'done',
  assignees: [User],
  activeUsers: [{ user: User, startedAt: Date }],
  totalTime: Number  // milliseconds
}
```

### Real-Time Flow
```
User A Action → Backend API → Database Update → Socket.IO Broadcast → All Users Update UI
```

**WebSocket Events**:
- `task-created`: New task added
- `task-updated`: Task modified (status, timer, drag-drop)
- `project-created`: New project added

## Key Technical Decisions

### 1. Single Company Model
**Decision**: All users automatically join one default company.
 
- Requirements specify no multi-organization support
- Simplifies permissions and collaboration

**Impact**: All users see and can collaborate on all projects/tasks.

### 2. Cumulative Timer Logic
**Decision**: Timer accumulates time from ALL active users simultaneously.

**Example**:
- User A works 5 min → timer shows 5 min
- User B joins, both work 1 min → timer shows 5 + 1 + 1 = **7 min total**
- Timer represents total task effort, not individual contributions

**Implementation**:
```javascript
// Frontend: Real-time calculation
displayTime = totalTime + sum(activeUsers.map(au => now - au.startedAt))

// Backend: Save on stop
totalTime += (stopTime - startedAt)
```


### 3. WebSockets (Socket.IO)
**Decision**: Use Socket.IO for real-time updates.

- Automatic fallback to polling
- Built-in room support for company-based broadcasting
- Simple API for both client and server

### 4. Cookie-Based JWT Storage
**Decision**: Store JWT tokens in cookies 

- More secure (can be HttpOnly in production)
- Automatic expiration handling
- No XSS vulnerability risk
 
 Alternative : localStorage (less secure, manual expiration)

### 5. MongoDB (NoSQL)
**Decision**: Use MongoDB instead of PostgreSQL/MySQL.

**Rationale**:
- Flexible schema for rapid development
- Easy to embed activeUsers array in tasks
- Good fit for Node.js ecosystem
- Simpler for MVP/prototype

**Trade-off**: Less strict data integrity, no built-in transactions

### 6. No Password Complexity
**Decision**: Only require 6+ characters for passwords.

**Rationale**: Requirements state "basic validation is sufficient."
 
### 7. Auto-Create Company on Registration
**Decision**: Backend automatically creates/assigns company without user input.

**Rationale**:
- Requirements: "automatically associated with a single company"
- Simplifies registration UX
- No company name field needed

**Implementation**: First user creates "Default Company", subsequent users join it.

## Known Limitations & Shortcuts

### Security
- **No HTTPS**: Running on HTTP (use HTTPS in production)
- **Weak passwords**: Only 6 char minimum (should add complexity rules)
- **No rate limiting**: Vulnerable to brute force
- **No CSRF protection**: Should add tokens in production 

### Scalability
- **In-memory Socket.IO**: Won't scale across multiple servers (need Redis adapter)
- **No caching**: Every request hits database
- **No pagination**: Loads all tasks/projects at once
- **No database indexes**: May slow down with large datasets
- **Timer updates every 100ms**: Performance impact with many active tasks


## API Endpoints

### Authentication
```
POST /api/auth/register  - Register user (name, email, password)
POST /api/auth/login     - Login user (email, password)
```

### Projects
```
GET  /api/projects       - List company projects
POST /api/projects       - Create project (name)
GET  /api/projects/:id   - Get project details
```

### Tasks
```
GET   /api/tasks/project/:projectId  - List project tasks
POST  /api/tasks                     - Create task
PATCH /api/tasks/:id/status          - Update status (drag-drop)
POST  /api/tasks/:id/start           - Start timer
POST  /api/tasks/:id/stop            - Stop timer
```

All protected endpoints require: `Authorization: Bearer <jwt_token>`

