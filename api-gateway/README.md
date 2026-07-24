# API Gateway

Single entry point for the frontend.

```
Browser  →  api-gateway :8080
              ├─ /auth/*        → auth-service :4000
              └─ /interviews/*  → interview-service :4001
```

## Why
With more than one microservice, the UI should not know every service port.
The gateway also keeps the auth cookie on one origin (`localhost:8080`).

## Run
```bash
npm install
npm run dev
```

Start auth-service and interview-service first.
