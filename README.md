# Interview Platform Backend (main — pending)

Simple scaffold. Full gRPC / timezone work lives on `feat/full-platform`.

## Services
| Service | Port |
|---------|------|
| api-gateway | 8080 |
| auth-service | 4000 |
| interview-service | 4001 |
| mongo | 27017 |
| postgres | 5432 |

## Pending
- [ ] Service-to-service identity lookup (no gRPC on main yet)
- [ ] Timezone-aware scheduling
- [ ] Admin bootstrap / seed flow
- [ ] Harden auth for production

## Run
```bash
docker compose up --build
# or locally:
# auth-service, interview-service, api-gateway each: npm run dev
```

Frontend talks only to `http://localhost:8080`.
