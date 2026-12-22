# Umoja Community — Core Design

## 1. User Stories
- As a visitor, I want to list communities so I can discover groups.
- As a visitor, I want to search by community name so I can find relevant groups.
- As a visitor, I want to view a community's details so I can decide whether to join.
- As an admin, I want to create communities so members can organize around shared interests.
- As a member, I want to join a community so I can participate.
- As a member, I want to publish posts so I can share information.
- As a member, I want to comment on posts so I can discuss ideas.
- As an admin, I want to moderate content so communities remain useful.

## 2. Roles
- Admin: manages communities and moderates content and membership.
- Member: discovers and joins communities, publishes posts and comments.
- Visitors may browse public community information without an account.

These are planned authorization rules. Authentication and role enforcement are not implemented in this milestone; all implemented endpoints are open for development testing.

## 3. Entities
| Entity | Fields |
|---|---|
| User | ObjectId, name, unique email, embedded profile (bio, skills[]), createdAt, updatedAt |
| Community | ObjectId, name, unique slug, description, type, createdAt, updatedAt |
| Membership | ObjectId, userId, communityId, role (admin/member), joinedAt; unique user/community pair |
| Post (planned) | ObjectId, communityId, authorId, title, content, createdAt |
| Comment (planned) | ObjectId, postId, authorId, content, createdAt |

Community creation and creator admin membership are atomic in a MongoDB transaction. A replica set is required. Community name and description have a text index; existing substring search remains unchanged. Roles are membership-specific. No authentication or passwords yet; userId is a temporary untrusted identity input.

## 4. API
| Method | Endpoint | Input | Success |
|---|---|---|---|
| POST | /api/users | name, email, optional profile | 201 |
| GET | /api/users/:id | ObjectId | 200 |
| GET | /api/communities | optional search | 200 |
| GET | /api/communities/:id | ObjectId | 200 |
| POST | /api/communities | name, description, type, userId | 201 |
| POST | /api/communities/:id/members | userId | 201 |

Invalid inputs or IDs return 400, missing records 404, duplicate keys 409. Posts and comments are deferred.

## Week 3 authentication update

This section supersedes earlier public routes and temporary userId fields. User adds hidden passwordHash, refreshTokenHash and platform role (member by default). Register/login/refresh are explicitly public to the access guard; refresh requires a valid current cookie. Logout and all other routes require a bearer access token. POST /api/users is replaced by POST /api/auth/register. Community creation and joining derive userId from CurrentUser. PATCH /api/communities/:id requires admin membership in that community. Access JWT expires in 15 minutes; refresh JWT expires in 7 days and rotates atomically. See README for migration and operational limitations.
