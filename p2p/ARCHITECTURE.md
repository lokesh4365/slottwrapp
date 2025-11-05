# SlotSwapper Architecture

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│                     http://localhost:3000                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌────────────┐  ┌──────────┐ │
│  │   Home   │  │  Signup  │  │   Login    │  │  Navbar  │ │
│  └──────────┘  └──────────┘  └────────────┘  └──────────┘ │
│                                                              │
│  ┌──────────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Dashboard      │  │ Marketplace  │  │   Requests   │ │
│  │ (My Calendar)    │  │ (Browse)     │  │ (In/Out)     │ │
│  └──────────────────┘  └──────────────┘  └──────────────┘ │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           AuthContext (Global State)                │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         API Client (Axios + JWT Interceptor)        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/HTTPS
                              │ REST API Calls
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Express.js)                      │
│                     http://localhost:5000                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              JWT Auth Middleware                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────────────┐   │
│  │   /auth    │  │  /events   │  │  /swappable-slots  │   │
│  │  routes    │  │   routes   │  │  /swap-request     │   │
│  │            │  │            │  │  /swap-response    │   │
│  │ - signup   │  │ - GET all  │  │  /swap-requests    │   │
│  │ - login    │  │ - POST new │  │                    │   │
│  │            │  │ - PUT :id  │  │                    │   │
│  │            │  │ - DELETE   │  │                    │   │
│  └────────────┘  └────────────┘  └────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Business Logic                      │  │
│  │  - Validation                                        │  │
│  │  - Authorization checks                              │  │
│  │  - Swap ownership exchange                           │  │
│  │  - Status management                                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Mongoose ODM
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB Database                        │
│                 mongodb://localhost:27017                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │     Users       │  │     Events      │                  │
│  ├─────────────────┤  ├─────────────────┤                  │
│  │ _id             │  │ _id             │                  │
│  │ name            │  │ title           │                  │
│  │ email (unique)  │  │ startTime       │                  │
│  │ password (hash) │  │ endTime         │                  │
│  │ createdAt       │  │ status          │                  │
│  │ updatedAt       │  │ userId (ref)    │                  │
│  └─────────────────┘  │ createdAt       │                  │
│                       │ updatedAt       │                  │
│                       └─────────────────┘                  │
│                                                              │
│  ┌──────────────────────────────────────┐                   │
│  │         SwapRequests                 │                   │
│  ├──────────────────────────────────────┤                   │
│  │ _id                                  │                   │
│  │ requesterId (ref User)               │                   │
│  │ requesterSlotId (ref Event)          │                   │
│  │ targetUserId (ref User)              │                   │
│  │ targetSlotId (ref Event)             │                   │
│  │ status (PENDING/ACCEPTED/REJECTED)   │                   │
│  │ createdAt                            │                   │
│  │ updatedAt                            │                   │
│  └──────────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow: Swap Request Lifecycle

```
1. USER A: Marks event as SWAPPABLE
   └─> PUT /api/events/:id { status: 'SWAPPABLE' }
       └─> Event.status = 'SWAPPABLE'

2. USER B: Views marketplace
   └─> GET /api/swappable-slots
       └─> Returns all SWAPPABLE events (excluding User B's)

3. USER B: Requests swap
   └─> POST /api/swap-request { mySlotId, theirSlotId }
       ├─> Verify both slots are SWAPPABLE
       ├─> Create SwapRequest (status: PENDING)
       ├─> Event A.status = 'SWAP_PENDING'
       └─> Event B.status = 'SWAP_PENDING'

4. USER A: Views requests
   └─> GET /api/swap-requests
       └─> Returns { incoming: [...], outgoing: [...] }

5a. USER A: Accepts swap
    └─> POST /api/swap-response/:id { accept: true }
        ├─> SwapRequest.status = 'ACCEPTED'
        ├─> Swap Event ownership (userId)
        │   ├─> Event A.userId = User B
        │   └─> Event B.userId = User A
        ├─> Event A.status = 'BUSY'
        └─> Event B.status = 'BUSY'

5b. USER A: Rejects swap
    └─> POST /api/swap-response/:id { accept: false }
        ├─> SwapRequest.status = 'REJECTED'
        ├─> Event A.status = 'SWAPPABLE'
        └─> Event B.status = 'SWAPPABLE'
```

## Authentication Flow

```
┌──────────┐                                      ┌──────────┐
│  Client  │                                      │  Server  │
└────┬─────┘                                      └────┬─────┘
     │                                                  │
     │  POST /api/auth/signup                           │
     │  { name, email, password }                       │
     ├─────────────────────────────────────────────────>│
     │                                                  │
     │                           Hash password with bcrypt
     │                           Save user to database
     │                           Generate JWT token
     │                                                  │
     │  { token, user: { id, name, email } }            │
     │<─────────────────────────────────────────────────┤
     │                                                  │
     │  Store token in localStorage                     │
     │                                                  │
     │  GET /api/events                                 │
     │  Headers: { Authorization: 'Bearer <token>' }    │
     ├─────────────────────────────────────────────────>│
     │                                                  │
     │                           Verify JWT token
     │                           Extract userId
     │                           Query database
     │                                                  │
     │  [ ...events... ]                                │
     │<─────────────────────────────────────────────────┤
     │                                                  │
```

## Component Hierarchy

```
App
├── AuthProvider (Context)
│   └── Router
│       ├── Navbar
│       └── Routes
│           ├── Home (public)
│           ├── Login (public)
│           ├── Signup (public)
│           └── PrivateRoute (wrapper)
│               ├── Dashboard
│               │   ├── Event List
│               │   └── Create Event Modal
│               ├── Marketplace
│               │   ├── Swappable Slots List
│               │   └── Request Swap Modal
│               └── Requests
│                   ├── Incoming Requests
│                   └── Outgoing Requests
```

## State Management

```
┌─────────────────────────────────────────────────────┐
│              AuthContext (Global State)              │
├─────────────────────────────────────────────────────┤
│  - user: { id, name, email } | null                 │
│  - token: string | null                             │
│  - loading: boolean                                 │
│  - loginUser(token, user)                           │
│  - logoutUser()                                     │
└─────────────────────────────────────────────────────┘
           │                    │                │
           ▼                    ▼                ▼
    ┌──────────┐         ┌──────────┐    ┌──────────┐
    │ Navbar   │         │  Pages   │    │  Private │
    │          │         │          │    │  Route   │
    └──────────┘         └──────────┘    └──────────┘

┌─────────────────────────────────────────────────────┐
│           Component Local State (useState)           │
├─────────────────────────────────────────────────────┤
│  Dashboard:                                         │
│    - events: []                                     │
│    - showModal: boolean                             │
│    - formData: { title, startTime, endTime }        │
│                                                     │
│  Marketplace:                                       │
│    - slots: []                                      │
│    - mySlots: []                                    │
│    - selectedSlot: object | null                    │
│                                                     │
│  Requests:                                          │
│    - requests: { incoming: [], outgoing: [] }       │
└─────────────────────────────────────────────────────┘
```

## API Endpoints Map

```
Authentication (Public)
├── POST /api/auth/signup
│   Body: { name, email, password }
│   Returns: { token, user }
│
└── POST /api/auth/login
    Body: { email, password }
    Returns: { token, user }

Events (Protected)
├── GET /api/events
│   Returns: Event[]
│
├── POST /api/events
│   Body: { title, startTime, endTime }
│   Returns: Event
│
├── PUT /api/events/:id
│   Body: { title?, startTime?, endTime?, status? }
│   Returns: Event
│
└── DELETE /api/events/:id
    Returns: { message }

Swaps (Protected)
├── GET /api/swappable-slots
│   Returns: Event[] (from other users)
│
├── POST /api/swap-request
│   Body: { mySlotId, theirSlotId }
│   Returns: SwapRequest
│
├── POST /api/swap-response/:requestId
│   Body: { accept: boolean }
│   Returns: { message, swapRequest, updatedSlots? }
│
└── GET /api/swap-requests
    Returns: { incoming: SwapRequest[], outgoing: SwapRequest[] }
```

## Security Layers

```
┌─────────────────────────────────────────────────────┐
│                  Client Side                         │
├─────────────────────────────────────────────────────┤
│  1. Form validation (required fields, min length)   │
│  2. Protected routes (redirect if not authenticated)│
│  3. JWT token attached to all API requests          │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                  Server Side                         │
├─────────────────────────────────────────────────────┤
│  1. JWT verification middleware                      │
│  2. Input validation (express-validator)             │
│  3. Authorization checks (ownership verification)    │
│  4. Password hashing (bcrypt with salt)              │
│  5. Business logic validation                        │
│  6. Error handling and sanitization                  │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                   Database                           │
├─────────────────────────────────────────────────────┤
│  1. Unique email constraint                          │
│  2. Schema validation (Mongoose)                     │
│  3. Indexed fields for performance                   │
│  4. Referential integrity (ObjectId refs)            │
└─────────────────────────────────────────────────────┘
```

## Deployment Architecture (Future)

```
┌─────────────────────────────────────────────────────┐
│           Frontend (Netlify/Vercel)                  │
│                Static React Build                    │
└─────────────────────┬───────────────────────────────┘
                      │ HTTPS
                      ▼
┌─────────────────────────────────────────────────────┐
│        Backend (Heroku/Railway/Render)               │
│              Express.js Server                       │
└─────────────────────┬───────────────────────────────┘
                      │ MongoDB Protocol
                      ▼
┌─────────────────────────────────────────────────────┐
│             Database (MongoDB Atlas)                 │
│              Cloud Database Cluster                  │
└─────────────────────────────────────────────────────┘
```

This architecture provides a clear separation of concerns, secure authentication, and a scalable structure for future enhancements.
