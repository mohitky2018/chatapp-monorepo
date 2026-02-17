# Laravel Chat Backend

A robust Laravel 12 application providing API endpoints, authentication via Passport, and real-time websocket capabilities using Laravel Reverb.

## Features

-   **API**: RESTful API for chat functionality.
-   **Authentication**: Secure authentication using Laravel Passport.
-   **Real-time**: Websocket server powered by Laravel Reverb.
-   **Database**: SQLite database for data persistence.

## Installation

1.  **Install dependencies**:
    ```bash
    composer install
    ```

2.  **Environment Setup**:
    Copy the example environment file and generate the application key.
    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

3.  **Database Setup**:
    Ensure your database file exists (if using SQLite) and run migrations.
    ```bash
    touch database/database.sqlite
    php artisan migrate
    ```

4.  **Passport Setup**:
    Install Passport keys for API authentication.
    ```bash
    php artisan passport:install
    ```
    
5.  **Passport Client Setup**:
    ```bash
    php artisan passport:client --passport
    ```
    copy client id and client secret from the output and update in your env file
    ```env
    PASSPORT_CLIENT_ID=your-client-id
    PASSPORT_CLIENT_SECRET=your-client-secret
    ```

## Running the Server

To start the development server:

```bash
php artisan serve
```

To start the websocket server (required for real-time features):

```bash
php artisan reverb:start
```
