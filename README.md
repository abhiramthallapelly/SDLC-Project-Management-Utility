# SDLC Project Management Utility

A production-ready, full-stack MERN (MongoDB, Express, React, Node.js) project tracking application designed to visualize and manage software development lifecycle (SDLC) phases across Agile, Kanban, and Waterfall methodologies. 

Built with scalability and clean architectural principles, this application serves as a robust internship project ready for seamless migration to enterprise technologies (e.g., Next.js, Flutter, Go, Python).

---

## 🚀 Key Features

- **Multi-Methodology support**: Adapt columns to match structural phases for Agile sprints, Kanban flows, or Waterfall cascading stages.
- **Interactive Kanban Board**: Dynamic drag-and-drop mechanics to move tasks between stages (Backlog, Analysis, Design, Development, Testing, Deployment, Completed) and instantly persist states.
- **Audit Trails & Logs**: Mongoose middleware and controllers automatically document historical actions in `TaskHistory` whenever a task is created or its phase is modified.
- **Dual Visual Modes**: Toggle between a visual Kanban board and a data-grid List View supporting debounced search, custom filters, pagination, and multi-field sorting.
- **Interactive Dashboard**: Track operational throughput using metrics counters and Recharts (Pie and Bar visualizations of priorities and statuses).
- **Mock Profile Selection**: Easily simulate change audits by creating users and toggling active profiles in the navbar.
- **CSV Data Exporter**: Generate structured, client-side CSV downloads of task reports matching active search/filter criteria.
- **Premium Aesthetics**: Features custom brand styling, glassmorphism containers, full responsiveness, loading state spinners, and Tailwind class-based light/dark theme toggles.

---

## 📂 Project Structure

```
d:/intern project/
├── backend/                  # Node.js + Express MVC Server
│   ├── config/               # DB and environment configuration
│   │   └── db.js             # Mongoose connection bootstrapper
│   ├── controllers/          # Business logic handlers
│   │   ├── historyController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── middleware/           # Express custom middleware
│   │   ├── apiKeyMiddleware.js # Simulates x-api-key header security
│   │   └── errorMiddleware.js  # Global JSON error catcher
│   ├── models/               # Mongoose schemas
│   │   ├── Task.js
│   │   ├── TaskHistory.js
│   │   └── User.js
│   ├── routes/               # API endpoint configurations
│   │   ├── historyRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── utils/                # Response templates and utilities
│   │   └── responseHandler.js
│   ├── .env                  # Environment configs (Port, Mongo URL, API Key)
│   ├── package.json          # Node server dependencies
│   └── server.js             # App entry point
├── src/                      # Vite React Frontend
│   ├── components/           # Reusable UI components
│   │   ├── CSVExportBtn.jsx  # Dynamic CSV downloader
│   │   ├── LoadingSpinner.jsx
│   │   ├── Navbar.jsx        # Navigation, Profile mimic, Theme controls
│   │   ├── TaskCard.jsx      # Draggable task card item
│   │   └── UserModal.jsx     # User creation/edit slide-over
│   ├── context/              # Context API state managers
│   │   └── AppContext.jsx    # Global states (Tasks, Users, Theme, Actions)
│   ├── hooks/                # Custom React hooks
│   │   └── useDebounce.js    # Debounces user filter keypresses
│   ├── layouts/              # Routing layout frames
│   │   └── AppLayout.jsx     # Global theme wrapping and footer
│   ├── pages/                # Page route views
│   │   ├── Dashboard.jsx     # High-level counters and charts
│   │   ├── Home.jsx          # Landing introduction
│   │   ├── NotFound.jsx      # 404 page
│   │   ├── TaskHistoryPage.jsx # Vertical chronological audit timeline
│   │   ├── Tasks.jsx         # Board & Grid list task manager
│   │   └── Users.jsx         # User table and details
│   ├── services/             # HTTP clients
│   │   └── api.js            # Axios client with key injector
│   ├── utils/                # Browser exporters
│   │   └── csvExporter.js    # CSV format compiler
│   ├── App.css
│   ├── App.jsx               # Navigation route dispatcher
│   ├── index.css             # Tailwind base & scrollbar settings
│   └── main.jsx              # React bootstrapper
├── index.html                # Main page layout
├── package.json              # Frontend client dependencies
├── postcss.config.js
├── tailwind.config.js        # Style configs & color palettes
├── vite.config.js
└── README.md
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0+ recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally, or a MongoDB Atlas connection string.

### 1. Backend Configuration
1. Navigate into the backend directory:
   ```bash
   cd backend
   ```
2. Create or adjust the `.env` configuration file inside `backend/` with the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/sdlc_project_db
   API_KEY=sdlc_secure_api_key_2026
   ```
3. Install backend packages:
   ```bash
   npm install
   ```
4. Run the backend development server using nodemon:
   ```bash
   npm run dev
   ```

### 2. Frontend Configuration
1. Go back to the root directory:
   ```bash
   cd ..
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
   *(Note: `--legacy-peer-deps` is recommended due to React 19 package version alignments with Recharts/Lucide).*
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 🛡️ API Endpoints Reference

All data routes are protected by the Simulated API Key middleware, requiring the `x-api-key` header to match `process.env.API_KEY`.

### 👥 User APIs
- `POST /api/users` - Register a new user profile.
- `GET /api/users` - Retrieve all registered users.
- `GET /api/users/:id` - Fetch single user data.
- `PUT /api/users/:id` - Edit user details.
- `DELETE /api/users/:id` - Remove user (reassign/check task constraints first).

### 📋 Task APIs
- `POST /api/tasks` - Create a task (creates a `CREATED` history event).
- `GET /api/tasks` - Query tasks with pagination (`page`, `limit`), sorting (`sortBy`, `sortOrder`), filters (`status`, `priority`, `methodology`), or text search (`search`).
- `GET /api/tasks/:id` - Get task by ID (with populated user info).
- `PUT /api/tasks/:id` - Update task (records a `STATUS_UPDATED` history event if status changes).
- `DELETE /api/tasks/:id` - Delete task and clear associated audit logs.

### 📜 Task History APIs
- `GET /api/history/:taskId` - Retrieve all populated history records for a task (sorted by timestamp descending).

---

## 🔮 Future Improvements

1. **User Authentication**: Implement JWT (JSON Web Tokens) or OAuth2 to replace mock active profile selection with secure logins.
2. **WebSockets Integration**: Implement socket connection (e.g., socket.io) to synchronize card drag-and-drop movements in real-time across multiple active user browsers.
3. **Enterprise Migration Paths**:
   - **Backend**: Port Express routing to **Go (Golang)** or **Python FastAPI** for high-performance concurrent processing.
   - **Frontend**: Move to **Next.js** for SSR (Server Side Rendering) optimization, or build a companion **Flutter** mobile client querying the same REST API.
