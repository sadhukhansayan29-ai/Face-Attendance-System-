# Face Attendance System

A face-based attendance application with a Spring Boot API, a browser frontend,
JWT authentication, local persistent storage, and a MySQL production profile.

## Run locally on Windows

Requirements: Java 21 or newer and VS Code Live Server.

1. Double-click `RUN_THIS_FIRST.bat` and wait until the terminal says
   `Tomcat started on port 8081`. Keep that terminal open.
2. In VS Code, right-click `login.html` and select **Open with Live Server**.
   The page may use port `5500` or `5501`; both are supported.
3. Register an account, then sign in.

Check backend health at `http://localhost:8081/api/health`. Local accounts
are stored in the `data` folder. For details, see [RUN_BACKEND.md](./RUN_BACKEND.md).

Do not run `node server.js` or `npm start` for the supported application flow;
those commands start a legacy in-memory demo backend.

## Production with Docker Compose

Set secrets in PowerShell before starting:

```powershell
$env:DB_PASSWORD = "choose-a-database-password"
$env:DB_ROOT_PASSWORD = "choose-a-different-root-password"
$env:JWT_SECRET = "use-a-random-secret-with-at-least-32-characters"
docker compose up --build
```

The Spring application and MySQL start together. The application listens on
port `8080`; MySQL data is kept in the `mysql-data` Docker volume. Use HTTPS
and set `CORS_ALLOWED_ORIGINS` to the exact frontend origin before exposing
the application publicly.

## Face attendance flow

1. Create an account and sign in.
2. Allow camera access over localhost or HTTPS.
3. While signed in to an account, register that account holder's face. Each
   account must register its own face before marking attendance.
4. The browser extracts the face descriptor; the API compares it only with the
   signed-in account and stores a single attendance record per student per day.

## Important production limitation

The recognition implementation compares browser-generated face descriptors
but does not perform liveness detection. Do not rely on it as the sole control
for high-stakes attendance without adding anti-spoofing, consent/retention
controls, access roles, and operational monitoring.
