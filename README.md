# Umoja Community — Week 3

NestJS + MongoDB authentication milestone. Use Node 22 and a local MongoDB replica set. Do not deploy the development Compose database publicly.

```bash
npm install
docker compose up -d
# Only for a fresh replica set:
docker compose exec mongo mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]})'
export MONGODB_URI='mongodb://127.0.0.1:27017/umoja?replicaSet=rs0&directConnection=true'
export JWT_SECRET="$(openssl rand -hex 32)"
export NODE_ENV=development
npm run build
npm run start:dev
```

Keep JWT_SECRET stable across restarts and private. Production requires HTTPS, secure cookies (NODE_ENV=production), authenticated MongoDB, rate limits and deployment-specific CSRF/origin controls. SameSite=Strict assumes a same-site client. Only one refresh session per user; a new login replaces it. Logout revokes refresh, not already issued access tokens (up to 15 minutes). Refresh uses atomic compare-and-swap and a fresh random JWT ID; hashes are SHA-256 for high-entropy tokens, bcrypt cost 12 for passwords. Legacy users have no password and cannot sign in until a trusted password enrollment/reset process is added; do not delete existing data or allow unauthenticated password claiming.

Register: POST /api/auth/register {name,email,password,profile?}. Login: POST /api/auth/login {email,password}. Both return accessToken and set refreshToken cookie. Refresh: POST /api/auth/refresh with cookie and empty body. Logout: POST /api/auth/logout with bearer token and empty body. All other routes require Bearer accessToken. POST /api/users removed. Community create accepts name, description, type only; join accepts empty body; PATCH accepts name, description, type only and requires community admin membership. Existing community and membership data preserved.

Run integration tests against disposable database only:
```bash
MONGODB_TEST_URI='mongodb://127.0.0.1:27017/umoja_test?replicaSet=rs0&directConnection=true' npm run test:e2e
```
Tests delete all records in the dedicated test database. Build and tests must be run locally; not executed in packaging environment.
