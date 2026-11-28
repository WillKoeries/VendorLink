# VendorLink Vue frontend

This is the primary VendorLink client. It connects to the Spring Boot backend under `/api`.

## Development

Requires Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

The Vite development server proxies `/api` to `http://localhost:8080`. Set
`VITE_API_URL` when the backend is hosted elsewhere:

```bash
VITE_API_URL=https://your-backend.example.com/api npm run build
```

The backend must be running before loading event, application, or dashboard data.
Authentication uses the JWT returned by `/api/auth/login` and stores it in
browser local storage for the current client session.

## Production

Build the combined frontend and backend from the repository root so the Docker
build can copy the Vue bundle into Spring Boot's static resources:

```bash
docker build -f Backend/Dockerfile -t vendorlink .
docker run --env-file Backend/.env -p 8080:8080 vendorlink
```

Configure Render with the repository root as the Docker build context and
`Backend/Dockerfile` as the Dockerfile path. The Spring application serves the
Vue routes and `/api` from the same origin; old `.html` URLs redirect to their
Vue routes. `npm run build` and `npm run preview` can still be used to preview
the frontend bundle independently.
