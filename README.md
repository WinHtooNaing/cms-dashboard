# React + TypeScript + Vite + shadcn/ui

This is a template for a new Vite project with React, TypeScript, and shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `src/components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```

## Authentication API requirements

The frontend stores only the access token in `localStorage`. To keep sessions
alive after that token expires, the API must:

- Set the refresh token as a `Secure`, `HttpOnly` cookie when
  `POST /auth/login` succeeds, and must not return the refresh token in JSON.
- Accept `POST /auth/refresh` using that cookie and return
  `{ "success": true, "data": { "accessToken": "..." } }`.
- Rotate or renew the cookie during refresh, and clear it on `POST /auth/logout`.
- Allow credentialed requests from the dashboard origin in CORS, with
  `Access-Control-Allow-Credentials: true` and a specific allowed origin.

The frontend never reads a refresh token from browser storage or uses it as a
bearer token. Refresh cookies should also use an appropriate `SameSite` policy
for the dashboard/API deployment.

For compatibility with an older API, if login still returns a `refreshToken`
in its JSON response, the frontend temporarily holds it in memory and sends it
only in the logout request body. It is never persisted in browser storage. For
the secure cookie flow above, the API should stop returning that field and
revoke the cookie directly during logout.
