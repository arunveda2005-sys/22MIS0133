# Campus Notification Platform - Full Stack Implementation

A comprehensive full-stack solution for a campus notification system where students receive real-time updates regarding **Placements, Events, and Results**. This project was developed as part of the hiring evaluation.

## 📁 Repository Structure

- `logging_middleware/`: A reusable TypeScript package that handles centralized logging for both the backend and frontend. Supports dual-build (CJS & ESM).
- `notification_app_be/`: Node.js Express backend implementing a secure proxy to the evaluation server and the Priority Ranking algorithm.
- `notification_app_fe/`: React (Vite) frontend dashboard featuring a responsive UI built with Material UI.
- `notification_system_design.md`: Detailed architectural design and system analysis covering database optimization, scalability, and distributed notifications.
- `screenshots/`: Visual output of API responses, desktop dashboard, and mobile responsiveness.

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Material UI (MUI).
- **Backend**: Node.js, Express, TypeScript, Node-Fetch.
- **Middleware**: TypeScript, Rollup-style dual build system (ESM/CJS).
- **Communication**: REST API (with SSE architecture designed for future scaling).

## 🚀 Key Features

### 1. Priority Inbox (Stage 6)
Implements a weighted ranking algorithm to ensure students see the most critical information first:
- **Weights**: `Placement` (3) > `Result` (2) > `Event` (1).
- **Tie-breaker**: Recency (newest first).
- **Efficiency**: Designed for $O(1)$ maintenance using a Min-Heap approach for real-time streaming.

### 2. Intelligent Dashboard (Stage 7)
- **All Notifications**: Paginated list of all updates.
- **Filtering**: Dynamic filtering by notification type and display limit.
- **Read/Unread Tracking**: Visual distinction between new and viewed notifications using persistent local storage.
- **Responsive Design**: Fully optimized for both Desktop and Mobile viewports using MUI's Grid and Breakpoint system.

### 3. Unified Logging Middleware
Integrated across all layers of the application to narrate the application's lifecycle:
- Logs captured for: API fetches, state changes, server authentication, and error handling.
- Complies with server constraints (48-character limit, specific stack/package naming).

## 🖼 Screenshots

You can find detailed screenshots in the [screenshots/](./screenshots/) directory:
- `api_priority_inbox.png`: Backend response for prioritized notifications.
- `fe_desktop_all.png`: Main dashboard in desktop view.
- `fe_mobile.png`: Application responsiveness on mobile devices.

## 🎥 Video Demo
A full walkthrough of the application features (Desktop & Mobile) is available in the `screenrecord/` folder or via the submitted link.

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- npm

### 1. Logging Middleware
```bash
cd logging_middleware
npm install
npm run build
```

### 2. Backend Server
```bash
cd notification_app_be
npm install
npm start
```
*Server runs on `http://localhost:3001`*

### 3. Frontend Dashboard
```bash
cd notification_app_fe
npm install
npm run dev
```
*Dashboard runs on `http://localhost:3000`*

---

*This project adheres to production-grade coding standards, including strict type safety, modular architecture, and clean code principles.*
