# Run the Face Attendance app locally

## Requirements

- Java 21 or newer
- The bundled Maven distribution in `apache-maven-3.9.6`

## Start the application

1. Double-click `RUN_THIS_FIRST.bat` (or `START_BACKEND.bat`) first.
2. Wait until the terminal says `Tomcat started on port 8081`. Keep this
   backend terminal open.
3. In VS Code, right-click `login.html` and select **Open with Live Server**.
   Use the page it opens on port `5500` or `5501`.
4. Register or sign in. Allow camera access and register your face before
   marking attendance.

The frontend uses the Spring Boot API on port `8081`; local Live Server origins
on ports `5500` and `5501` are enabled. Verify the backend at
`http://localhost:8081/api/health`; a healthy server returns `{"status":"UP"}`.

Face registration uses the models in `weights/` and needs an active camera.
Keep your face centered and hold still while the page captures a descriptor.
The app tries both a fast detector and a more robust fallback. If it still
cannot find a face, move closer, improve the lighting, reduce glare, and try
again. Refresh the page if model loading fails; the face-api.js browser bundle
is pinned to its compatible TensorFlow.js version.

Alternatively, start the backend from PowerShell:

```powershell
.\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
```

## Production setup

The `prod` profile uses MySQL and requires `DB_URL`, `DB_USERNAME`,
`DB_PASSWORD`, and `JWT_SECRET`. For a local container deployment, provide
`DB_PASSWORD`, `DB_ROOT_PASSWORD`, and a random `JWT_SECRET` of at least 32
characters, then run `docker compose up --build`.

Do not use `node server.js` or `npm start` for the application: those commands
start the legacy in-memory demo backend.
