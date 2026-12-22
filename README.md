# Umoja Community — Week 2
Requires Node 20+, Docker Compose and npm. Local MongoDB replica set is required for atomic community/admin creation.

```sh
npm install
docker compose up -d
docker compose exec mongo mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]})'
docker compose exec mongo mongosh --eval 'db.hello().isWritablePrimary'
# Wait until true before continuing.
export MONGODB_URI='mongodb://127.0.0.1:27017/umoja?replicaSet=rs0&directConnection=true'
npm run build
MONGODB_TEST_URI='mongodb://127.0.0.1:27017/umoja_test?replicaSet=rs0&directConnection=true' npm run test:e2e
npm run start:dev
```
Tests delete documents from the dedicated umoja_test database. Never point tests at production. MongoDB is local development only; no authentication yet. Existing UUIDs are not migrated because week 1 was ephemeral. Community responses retain `id`; user and membership responses use `_id`. Search retains case-insensitive name substring behavior; text index is available for future full-text search. No passwords or client-supplied roles accepted. For an existing replica set, skip rs.initiate.
