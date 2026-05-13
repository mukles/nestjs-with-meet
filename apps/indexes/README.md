# Unit 1 — MongoDB Indexes

Companion code for the [MongoDB University "MongoDB Indexes" unit](https://learn.mongodb.com/learn/course/mongodb-indexes).

## Course completion

- **Course:** [MongoDB Indexes](https://learn.mongodb.com/learn/course/mongodb-indexes)
- **Status:** 100% Complete · 1.75 Hours
- **Certificate screenshot:** [docs/completion.png](docs/completion.png)

![MongoDB Indexes — 100% Complete](docs/completion.png)

## What the course covered

- **Index types**: single-field, compound (2–32 fields), multikey (array field)
- **Index properties**: `unique`
- **Commands**: `createIndex()`, `dropIndex()`, `getIndexes()`, `explain()`

## Course concept → NestJS code

Every command and index type from the unit is reflected somewhere in this app:

| Course concept       | Mongosh                                                  | Where it lives in code                                                                              |
| -------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Single-field index   | `db.users.createIndex({ email: 1 })`                     | `@Prop({ index: true })` on `email` in [user.schema.ts](src/users/schemas/user.schema.ts)           |
| `unique` property    | `db.users.createIndex({ email: 1 }, { unique: true })`   | `@Prop({ unique: true })` in [user.schema.ts](src/users/schemas/user.schema.ts)                     |
| Compound index       | `db.products.createIndex({ category: 1, price: -1 })`    | `ProductSchema.index({ category: 1, price: -1 })` in [product.schema.ts](src/products/schemas/product.schema.ts) |
| Multikey index       | `db.posts.createIndex({ tags: 1 })` on array field       | `@Prop({ index: true })` on `tags: string[]` in [post.schema.ts](src/posts/schemas/post.schema.ts)  |
| `createIndex()`      | explicit                                                 | Implicit — `@nestjs/mongoose` runs it on startup from schema decorators                             |
| `getIndexes()`       | `db.users.getIndexes()`                                  | `UsersService.listIndexes()`, `ProductsService.listIndexes()`, `PostsService.listIndexes()`         |
| `dropIndex()`        | `db.users.dropIndex("email_1")`                          | `UsersService.dropIndex(name)`, `ProductsService.dropIndex(name)`, `PostsService.dropIndex(name)`   |
| `explain()`          | `db.users.find(...).explain("executionStats")`           | `UsersService.explainFindByEmail()`, etc.                                                           |

## Three mongosh → NestJS conversions (the homework)

### 1. Single-field unique index — Users

```js
// Mongosh
db.users.createIndex({ email: 1 }, { unique: true })
db.users.findOne({ email: "alice@example.com" })
```

→ [UsersService.findByEmail](src/users/users.service.ts)

### 2. Compound index — Products

```js
// Mongosh
db.products.createIndex({ category: 1, price: -1 })
db.products.find({ category: "electronics" }).sort({ price: -1 }).limit(10)
```

→ [ProductsService.findTopByCategory](src/products/products.service.ts)

### 3. Multikey index — Posts

```js
// Mongosh
db.posts.createIndex({ tags: 1 })
db.posts.find({ tags: { $in: ["mongodb", "nestjs"] } })
```

→ [PostsService.findByTags](src/posts/posts.service.ts)

## Run

```bash
# from the repo root
cp .env.example .env             # set MONGODB_URI if not localhost
npm install
npm run seed:indexes             # populate sample data (also creates indexes)
npm run explain:indexes          # ← runs each query + explain() and prints index proof
npm run start:dev                # (optional) boot the HTTP app
```

## Proving the indexes are used — `npm run explain:indexes`

This script runs each of the three queries through its service's `explainX()` method, extracts the IXSCAN stage from the winning plan, and prints which index was hit plus execution stats. Sample output:

```
=== Users.findByEmail — single-field unique index ===
  index used        : email_1
  keyPattern        : {"email":1}
  isMultiKey        : false
  nReturned         : 1
  totalKeysExamined : 1
  totalDocsExamined : 1
  executionTimeMs   : 0

=== Products.findTopByCategory — compound index { category: 1, price: -1 } ===
  index used        : category_1_price_-1
  keyPattern        : {"category":1,"price":-1}
  isMultiKey        : false
  nReturned         : 3
  totalKeysExamined : 3
  totalDocsExamined : 3
  executionTimeMs   : 0

=== Posts.findByTags — multikey index on tags ===
  index used        : tags_1
  keyPattern        : {"tags":1}
  isMultiKey        : true
  nReturned         : 4
  totalKeysExamined : 7
  totalDocsExamined : 4
  executionTimeMs   : 0

--- Indexes currently in each collection ---
users    : [ { v: 2, key: { _id: 1 }, name: '_id_' }, { v: 2, key: { email: 1 }, name: 'email_1', unique: true } ]
products : [ { v: 2, key: { _id: 1 }, name: '_id_' }, { v: 2, key: { category: 1, price: -1 }, name: 'category_1_price_-1' } ]
posts    : [ { v: 2, key: { _id: 1 }, name: '_id_' }, { v: 2, key: { tags: 1 }, name: 'tags_1' } ]
```

Key things to look at:

- `index used` is never `(none — COLLSCAN)` — every query hits an index.
- `totalKeysExamined ≈ nReturned` — the index is selective; no docs scanned unnecessarily.
- `isMultiKey: true` only on the posts query — confirms the array-field index is a multikey index.

### Also verifiable directly in `mongosh`

```js
db.users.getIndexes()
db.users.find({ email: "alice@example.com" }).explain("executionStats")

db.products.getIndexes()
db.products.find({ category: "electronics" }).sort({ price: -1 }).explain("executionStats")

db.posts.getIndexes()
db.posts.find({ tags: { $in: ["mongodb", "nestjs"] } }).explain("executionStats")
```

## File layout

```
apps/indexes/
  src/
    main.ts                       # Nest bootstrap
    app.module.ts                 # Mongoose connection + feature modules
    seed.ts                       # populates sample data via Nest application context
    explain.ts                    # runs each query + explain() and prints index proof
    users/
      schemas/user.schema.ts      # single-field unique index on `email`
      users.service.ts            # findByEmail / explainFindByEmail / listIndexes / dropIndex
      users.module.ts
    products/
      schemas/product.schema.ts   # compound index { category: 1, price: -1 }
      products.service.ts         # findTopByCategory / explainFindTopByCategory / listIndexes / dropIndex
      products.module.ts
    posts/
      schemas/post.schema.ts      # multikey index on `tags`
      posts.service.ts            # findByTags / explainFindByTags / listIndexes / dropIndex
      posts.module.ts
```
