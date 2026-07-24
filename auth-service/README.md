# auth-service

```
routes → controllers → services → repositories → models
validations / middlewares / utils
```

## Response shape

Success:
```json
{ "success": true, "message": "...", "data": {} }
```

Error:
```json
{ "success": false, "message": "..." }
```

## Run

```bash
npm install
npm run dev
```
