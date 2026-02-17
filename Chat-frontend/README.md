# React Chat Frontend

A modern React 19 application built with Vite, utilizing Laravel Echo and Pusher-JS to provide real-time updates from the Laravel backend.

## Technologies

-   **React 19**: Leveraging the latest features for dynamic UI.
-   **Vite**: Fast build tool and dev server.
-   **Laravel Echo**: Interface for real-time events.
-   **Pusher-JS**: Websocket client library.
-   **Axios**: HTTP client for API requests.

## Installation

1.  **Install dependencies**:
    ```bash
    npm install
    # or
    bun install
    ```

2.  **Environment Configuration**:
    Copy the example environment file and configure your backend URL and Reverb settings.
    ```bash
    cp .env.example .env
    ```
    
    Update `.env` with your API URL:
   
    ```env
    VITE_API_URL=http://localhost:8000
    VITE_REVERB_APP_KEY=your-app-key
    VITE_REVERB_HOST=localhost
    VITE_REVERB_PORT=8080
    VITE_REVERB_SCHEME=http
    ```

## Running the App

To start the development server:

```bash
npm run dev
# or
bun run dev
```

The application will be available, typically at `http://localhost:5173`.
