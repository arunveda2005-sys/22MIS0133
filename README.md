# Campus Notification System - Full Stack Evaluation

This repository contains the implementation for the Campus Notification System as part of the hiring evaluation.

## Repository Structure

- `logging_middleware`: A reusable TypeScript logging package compatible with both Backend (CommonJS) and Frontend (ES Modules).
- `notification_app_be`: Express.js backend serving as a proxy and implementing the priority notification ranking algorithm.
- `notification_app_fe`: React/Vite/Material UI frontend dashboard for viewing and filtering notifications.
- `notification_system_design.md`: Documentation covering architectural design, database optimization, and system scalability.
- `screenshots`: Visual proof of functional requirements.

## Features

- **Priority Inbox**: Implements a weighted ranking algorithm (Placement > Result > Event) with recency tie-breaking.
- **Unified Logging**: Integration of the custom logging middleware across both stack layers.
- **Responsive Design**: Material UI based dashboard fully functional on mobile and desktop views.
- **Real-time Design**: Architectural strategy for real-time updates via SSE.

## Setup Instructions

### Backend
1. Navigate to `notification_app_be`.
2. Run `npm install`.
3. Run `npm start`.

### Frontend
1. Navigate to `notification_app_fe`.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000`.
