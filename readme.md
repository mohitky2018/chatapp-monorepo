# Chat Application Monorepo

Welcome to the Chat Application Monorepo. This project consists of a Laravel-based backend and a React-based frontend, designed to work together to provide a seamless real-time chat experience.

## Project Structure

- **[Chat-backend](./Chat-backend/README.md)**: A Laravel 12 application handling the API, authentication (Passport), and real-time broadcasting (Reverb).
- **[Chat-frontend](./Chat-frontend/README.md)**: A React 19 application built with Vite, utilizing Laravel Echo for real-time updates.

## Quick Start

## Docker

Run the entire application (frontend + backend + WebSocket) in a single Docker container.

```bash
docker compose up --build
```

Open [http://localhost](http://localhost).

## Manual Setup

To get started, please refer to the specific README files for each part of the application:

1.  **Backend Setup**: Follow the instructions in [Chat-backend/README.md](./Chat-backend/README.md) to set up the API and websocket server.
2.  **Frontend Setup**: Follow the instructions in [Chat-frontend/README.md](./Chat-frontend/README.md) to set up the client application.

## Prerequisites

Ensure you have the following installed on your system:

-   **PHP 8.2+**
-   **Composer**
-   **Node.js & npm** (or Bun)
