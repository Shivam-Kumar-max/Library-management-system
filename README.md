# Northstar Library

The Spring Boot REST API and React frontend are kept in separate folders in this repository.

## Backend in IntelliJ

Open this folder as a Maven project and run LibraryManagementSystemApplication.

Set DB_URL, DB_USERNAME and DB_PASSWORD in the IntelliJ run configuration. The API uses port 8080 locally. For a local PostgreSQL database, the default database is postgres on 127.0.0.1:5432.

## Frontend in VS Code

Open the frontend folder in VS Code, then run:

    npm ci
    npm run dev

Open http://localhost:5500. The local API URL defaults to http://localhost:8080/api.

## Supabase PostgreSQL

In Supabase, open Connect and choose the Session pooler JDBC connection on port 5432. Set the host and database in DB_URL with sslmode=require, and put the pooler username and database password in DB_USERNAME and DB_PASSWORD.

Before the backend first starts, run this once in the Supabase SQL Editor:

    create schema if not exists app;

The backend keeps tables in the app schema.

## Deploy on Render

The repository includes render.yaml and a backend Dockerfile. Connect the repository to Render as a Blueprint. Set DB_URL, DB_USERNAME, DB_PASSWORD and FRONTEND_ORIGIN in the backend service. Set VITE_API_URL in the frontend service to the backend Render URL ending in /api.
