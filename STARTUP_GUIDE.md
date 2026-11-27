# Face Attendance System - Startup Guide

## Requirements

- Java 21 or newer
- The Maven distribution bundled in `apache-maven-3.9.6`

## Run the application

1. Double-click `RUN_THIS_FIRST.bat` first. Wait until it says
   `Tomcat started on port 8081`; keep that terminal open.
2. In VS Code, right-click `login.html` and choose **Open with Live Server**.
   It may open on port `5500` or `5501`.
3. Register an account, sign in, allow camera access, and register your face
   before marking attendance.

The Spring Boot backend serves the API and Live Server serves the web page.
Local accounts are saved in the `data` folder and survive backend restarts.

## Troubleshooting

- If the page says the backend is offline, start `RUN_THIS_FIRST.bat` before
  Live Server and confirm the backend terminal is still open. Visit
  `http://localhost:8081/api/health`. A working
  backend responds with `{"status":"UP"}`.
- If port `8081` is already in use, close the other app using that port and
  run `RUN_THIS_FIRST.bat` again.
- If sign-in says the user was not found, create an account on this app first.
  Accounts from the old Node demo are stored separately and cannot be used.
- Face registration requires a working camera and good lighting.

For more details, see [RUN_BACKEND.md](./RUN_BACKEND.md).
