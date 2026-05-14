# Unit 2 — CRUD Operations

Companion code for the [MongoDB University "CRUD Operations" unit](https://learn.mongodb.com/learn/course/mongodb-crud-operations).

## Course completion

- **Status:** 100% Complete
- **Certificate screenshot:** [docs/completion.png](docs/completion.png)

![CRUD Operations — 100% Complete](docs/completion.png)

## What the course covered

- **Perform CRUD operations** — `insertOne`, `insertMany`, `find`, `updateOne`, `updateMany`, `deleteOne`, `deleteMany`
- **Design effective queries** — comparison operators (`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`), logical operators (`$and`, `$or`, `$not`, `$nor`), array operators (`$elemMatch`)
- **Modify query results** — `cursor.sort()`, `cursor.limit()`, projection, `countDocuments()`
- **Update operators** — `$set`, `$push`, plus upsert (`{ upsert: true }`)

## Course concept → NestJS code

| Course concept                | Mongosh                                                              | Where it lives in code                                                          |
| ----------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `insertMany()`                | `db.products.insertMany([...])`                                      | `ProductsService.insertMany`, `UsersService.insertMany`, `PostsService.insertMany` (used by [seed.ts](src/seed.ts)) |
| `find()` with operators       | `db.products.find({ $and: [...] })`                                  | [`ProductsService.findInPriceRangeByCategories`](src/products/products.service.ts) |
| `$and`, `$gte`, `$lte`, `$in` | `{ $and: [{ price: { $gte, $lte } }, { category: { $in: [...] } }]}` | Inside `findInPriceRangeByCategories`                                           |
| projection                    | `{}, { name: 1, price: 1, _id: 0 }`                                  | Second arg of `find()` in `findInPriceRangeByCategories`                        |
| `cursor.sort()`               | `.sort({ price: -1 })`                                               | `findInPriceRangeByCategories`                                                  |
| `cursor.limit()`              | `.limit(5)`                                                          | `findInPriceRangeByCategories`                                                  |
| `updateOne()` + `$set`        | `db.users.updateOne(..., { $set: {...} })`                           | [`UsersService.recordLogin`](src/users/users.service.ts)                        |
| `$push`                       | `{ $push: { loginHistory: {...} } }`                                 | `UsersService.recordLogin`                                                      |
| upsert                        | `{ upsert: true }`                                                   | `UsersService.recordLogin`                                                      |
| `deleteMany()`                | `db.posts.deleteMany({...})`                                         | [`PostsService.purgeArchivedOrSpam`](src/posts/posts.service.ts)                |
| `$or`                         | `{ $or: [{...}, {...}] }`                                            | `purgeArchivedOrSpam`                                                           |
| `$elemMatch`                  | `{ tags: { $elemMatch: { $eq: "spam" } } }`                          | `purgeArchivedOrSpam`                                                           |
| `countDocuments()`            | `db.posts.countDocuments()`                                          | `PostsService.count`, `ProductsService.countByCategory`                         |
| `findOne()`                   | `db.users.findOne({ email })`                                        | `UsersService.findByEmail`                                                      |

## Three mongosh → NestJS conversions (the homework)

### 1. READ — Products

```js
// Mongosh
db.products.find(
  { $and: [
    { price: { $gte: 100, $lte: 1000 } },
    { category: { $in: ["electronics", "appliances"] } }
  ]},
  { name: 1, price: 1, _id: 0 }
).sort({ price: -1 }).limit(5)
```

→ [ProductsService.findInPriceRangeByCategories](src/products/products.service.ts)

### 2. UPDATE — Users

```js
// Mongosh
db.users.updateOne(
  { email: "alice@example.com" },
  { $set: { lastLoginAt: new Date() },
    $push: { loginHistory: { ip: "127.0.0.1", at: new Date() } } },
  { upsert: true }
)
```

→ [UsersService.recordLogin](src/users/users.service.ts)

### 3. DELETE — Posts

```js
// Mongosh
db.posts.deleteMany({
  $or: [
    { status: "archived" },
    { tags: { $elemMatch: { $eq: "spam" } } }
  ]
})
```

→ [PostsService.purgeArchivedOrSpam](src/posts/posts.service.ts)

## Run

```bash
# from the repo root
cp .env.example .env             # set MONGODB_URI_CRUD if not localhost
npm install
npm run seed:crud                # populate sample data (insertMany)
npm run demo:crud                # runs the 3 queries and prints results
npm run start:crud:dev           # (optional) boot the HTTP app on :3001
```

## Proving the operations work — `npm run demo:crud`

The demo script runs each of the three queries against the seeded data and prints the results, with `countDocuments` before/after the delete. Sample output:

```
=== 1. READ — products in [$100, $1000] AND category in {electronics, appliances} ===
  matched 4 (sorted by price desc, top 5):
    - Vacuum               $399
    - AirPods              $249
    - Coffee Maker         $149
    - iPhone 15            $999

=== 2. UPDATE — recordLogin(alice, 127.0.0.1) — $set + $push + upsert ===
  updateOne result: { acknowledged: true, modifiedCount: 1, upsertedId: null, ... }
  alice.lastLoginAt   : 2026-05-13T...
  alice.loginHistory  : 1 entry
  same call again, then once more — upsert behaves like update, $push appends:
  alice.loginHistory  : 3 entries
  upsert with a brand-new email — inserts:
  eve created? true, history: 1

=== 3. DELETE — purgeArchivedOrSpam — $or + $elemMatch ===
  before: 5, deleted: 3, after: 2
  surviving posts:
    - "Welcome" — status=active, tags=[intro]
    - "Active Update" — status=active, tags=[news]
```

## File layout

```
apps/crud/
  README.md
  docs/                           # drop completion screenshot here
  tsconfig.app.json
  src/
    main.ts                       # Nest bootstrap (port 3001)
    app.module.ts                 # Mongoose connection + feature modules
    seed.ts                       # insertMany sample data
    demo.ts                       # runs the 3 queries and prints results
    products/
      schemas/product.schema.ts
      products.service.ts         # findInPriceRangeByCategories, insertMany, countByCategory, deleteAll
      products.module.ts
    users/
      schemas/user.schema.ts      # User + embedded LoginEvent
      users.service.ts            # recordLogin, insertMany, findByEmail, deleteAll
      users.module.ts
    posts/
      schemas/post.schema.ts
      posts.service.ts            # purgeArchivedOrSpam, insertMany, count, findAll, deleteAll
      posts.module.ts
```
