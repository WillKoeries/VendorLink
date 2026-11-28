# VendorLink Vue frontend

This is the primary VendorLink client. It connects to the Spring Boot backend under `/api`.

## Development

```bash
npm install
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

```bash
npm run build
npm run preview
```
