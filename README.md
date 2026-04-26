# Collectify Case Study

A REST API for Collectify, a mobile app where users save things they like
(articles, images, quotes etc) into personal collections.

Stack: Node.js 20 + TypeScript + Express, packed into a single Firebase Cloud
Function (v2). Firestore for storage, Firebase Auth for, well, auth.

---

## How it works



One HTTPS Cloud Function (`api`) wraps an Express app. The client hits it with
a Firebase ID token, the function verifies the token, talks to Firestore, and returns JSON.

Every request runs through the same middleware chain:

![Request lifecycle](docs/request-flow.png)

 `requestId` sets or forwards `x-request-id`
 `authenticate` verifies the ID token, attaches `req.user`
 `rateLimiter` in-memory, keyed by user/IP
 zod validator for the route
 Then Controller => Service => Repository => Firestore


---

## Data model

Items live as a subcollection under their parent collection:



![Swagger schemas](docs/swagger.png)

> **Note on field naming:** the case study spec shows `created_at` / `updated_at`
> on the Item model, but the Must-Have rules require camelCase across the API.
> I went with the rule, so the API uses `createdAt` / `updatedAt` everywhere.
> Calling it out so review isn't surprised.

---

## API

Every endpoint except `/health` needs a Firebase ID token:

![Health endpoint](docs/health-endpoint.png)

For everything else you'll need a token, which you grab from the auth endpoint:

![Endpoints](docs/endpoints.png)

Responses follow one shape:

- **Success:** `{ "data": ... }` or `{ "data": [...], "pagination": { "nextCursor": ... } }` for lists
- **Error:** `{ "error": { "code": ..., "message": ..., "requestId": ... } }`

Error codes: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_TOKEN`,
`FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `LIMIT_EXCEEDED`, `RATE_LIMITED`,
`INTERNAL`.

### Endpoints

| Method                   | Path                              | Notes                                                                         |
| ------------------------ | --------------------------------- | ----------------------------------------------------------------------------- |
| `GET`                    | `/health`                         | no auth                                                                       |
| `POST` / `GET`           | `/collections`                    | create / list. Max **20** per user, `name` unique per user (case-insensitive) |
| `GET` / `PUT` / `DELETE` | `/collections/:id`                | fetch / update name+desc / delete (cascades to items)                         |
| `POST` / `GET`           | `/collections/:cid/items`         | add / list (paginated). Query: `limit`, `cursor`, `priority`, `tag`           |
| `PUT` / `DELETE`         | `/collections/:cid/items/:itemId` | update / delete                                                               |

![All Endpoints](docs/all-endpoints.png)


---

## Running it locally

`npm i -g firebase-tools`

```bash
cd functions
npm install
cp .env.example .env

# from the repo root
firebase emulators:start --only functions,firestore,auth
```

That gives you the function at
`http://localhost:5001/collectify-papcorns/us-central1/api` and the emulator
UI at `http://localhost:4000`.


![System overview](docs/starting-console.png)

To get an ID token for testing, add a user via the Auth Emulator UI, then:


![`Getting Auth`](docs/postman.png)


![`Getting Auth on Emulator`](docs/postman-emulator.png)

![Sign In](docs/postman-signin.png)

![Getting Authorized](docs/getting-authorized.png)










```bash
curl -X POST \
  "http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key" \
  -H "Content-Type: application/json" \
  -d '{ "email": "you@example.com", "password": "password", "returnSecureToken": true }'

export ID_TOKEN="<idToken from response>"
```


Then we can authorize and try other endpoints. 
![Creating Collection](docs/creating-collections.png)

![Creating Item](docs/creating-item.png)

![Get Item](docs/get-item.png)

![Items In Firebase](docs/items-in-firebase.png)

---

## Tests

Project also includes unit tests, we can run this command to test it. 
```bash
# unit tests no emulator needed

npm run test:unit
```

---

## Deploying

The project has to be on the **Blaze** plan for Cloud Functions v2 (free tier
still applies).

```bash
firebase login
firebase use <your-firebase-project-id>
firebase deploy --only functions,firestore:rules,firestore:indexes
```

API ends up at `https://us-central1-<your-project>.cloudfunctions.net/api`.

---

## Design notes

- Repository + DI pattern keeps business logic separate from Firestore queries.
- Items as subcollections → cascading delete, user-scoped queries.
- Collection writes use transactions. 20-cap and unique-name checks are atomic.


---

## Notes

- Rate limiter is in-memory per instance, production would use Redis.
- Auth emulator users are ephemeral. restart wipes them.
- Field naming: spec shows `created_at`/`updated_at` on items but Must-Have rules require camelCase using `createdAt`/`updatedAt` everywhere.

---

Thank you for reading.  
Serhat Kemal