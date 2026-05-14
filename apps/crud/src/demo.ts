import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ProductsService } from "./products/products.service";
import { UsersService } from "./users/users.service";
import { PostsService } from "./posts/posts.service";

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const products = app.get(ProductsService);
  const users = app.get(UsersService);
  const posts = app.get(PostsService);

  // -------------------------------------------------------------------------
  // 1. READ — comparison + logical operators + sort + limit + projection
  // -------------------------------------------------------------------------
  console.log("\n=== 1. READ — products in [$100, $1000] AND category in {electronics, appliances} ===");
  const cheapEnough = await products.findInPriceRangeByCategories(
    100,
    1000,
    ["electronics", "appliances"],
    5,
  );
  console.log(`  matched ${cheapEnough.length} (sorted by price desc, top 5):`);
  for (const p of cheapEnough) {
    console.log(`    - ${p.name.padEnd(20)} $${p.price}`);
  }

  // -------------------------------------------------------------------------
  // 2. UPDATE — $set + $push + upsert
  // -------------------------------------------------------------------------
  console.log("\n=== 2. UPDATE — recordLogin(alice, 127.0.0.1) — $set + $push + upsert ===");
  const updateResult = await users.recordLogin("alice@example.com", "127.0.0.1");
  console.log("  updateOne result:", updateResult);
  const alice = await users.findByEmail("alice@example.com");
  console.log(`  alice.lastLoginAt   : ${alice?.lastLoginAt?.toISOString()}`);
  console.log(`  alice.loginHistory  : ${alice?.loginHistory.length} entr${alice?.loginHistory.length === 1 ? "y" : "ies"}`);

  console.log("  same call again, then once more — upsert behaves like update, $push appends:");
  await users.recordLogin("alice@example.com", "10.0.0.5");
  await users.recordLogin("alice@example.com", "192.168.1.42");
  const aliceAfter = await users.findByEmail("alice@example.com");
  console.log(`  alice.loginHistory  : ${aliceAfter?.loginHistory.length} entries`);

  console.log("  upsert with a brand-new email — inserts:");
  await users.recordLogin("eve@example.com", "203.0.113.1");
  const eve = await users.findByEmail("eve@example.com");
  console.log(`  eve created? ${eve !== null}, history: ${eve?.loginHistory.length}`);

  // -------------------------------------------------------------------------
  // 3. DELETE — $or + $elemMatch + countDocuments before/after
  // -------------------------------------------------------------------------
  console.log("\n=== 3. DELETE — purgeArchivedOrSpam — $or + $elemMatch ===");
  const before = await posts.count();
  const deleteResult = await posts.purgeArchivedOrSpam();
  const after = await posts.count();
  console.log(`  before: ${before}, deleted: ${deleteResult.deletedCount}, after: ${after}`);
  console.log("  surviving posts:");
  for (const p of await posts.findAll()) {
    console.log(`    - "${p.title}" — status=${p.status}, tags=[${p.tags.join(", ")}]`);
  }

  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
