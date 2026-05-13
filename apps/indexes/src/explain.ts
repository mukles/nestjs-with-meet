import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { PostsService } from "./posts/posts.service";
import { ProductsService } from "./products/products.service";
import { UsersService } from "./users/users.service";

function findIndexUsage(stage: unknown): Record<string, unknown> | null {
  if (!stage || typeof stage !== "object") return null;
  const s = stage as Record<string, unknown>;
  if (typeof s.indexName === "string") return s;
  if (s.inputStage) return findIndexUsage(s.inputStage);
  if (Array.isArray(s.inputStages)) {
    for (const child of s.inputStages) {
      const hit = findIndexUsage(child);
      if (hit) return hit;
    }
  }
  return null;
}

function summarize(label: string, explain: unknown): void {
  const e = explain as Record<string, any>;
  const winningPlan = e?.queryPlanner?.winningPlan;
  const indexStage = findIndexUsage(winningPlan);
  const stats = e?.executionStats;

  console.log(`\n=== ${label} ===`);
  if (indexStage) {
    console.log(`  stage             : ${indexStage.stage}`);
    console.log(`  index used        : ${indexStage.indexName}`);
    console.log(`  keyPattern        : ${JSON.stringify(indexStage.keyPattern)}`);
    if (indexStage.isMultiKey !== undefined) {
      console.log(`  isMultiKey        : ${indexStage.isMultiKey}`);
    }
    if (indexStage.isUnique !== undefined) {
      console.log(`  isUnique          : ${indexStage.isUnique}`);
    }
  } else {
    console.log("  index used        : (none — COLLSCAN)");
  }
  if (stats) {
    console.log(`  nReturned         : ${stats.nReturned}`);
    console.log(`  totalKeysExamined : ${stats.totalKeysExamined}`);
    console.log(`  totalDocsExamined : ${stats.totalDocsExamined}`);
    console.log(`  executionTimeMs   : ${stats.executionTimeMillis}`);
  }
}

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const usersService = app.get(UsersService);
  const productsService = app.get(ProductsService);
  const postsService = app.get(PostsService);

  // 1. Single-field unique index
  summarize(
    "Users.findByEmail — single-field unique index",
    await usersService.explainFindByEmail("alice@example.com"),
  );

  // 2. Compound index
  summarize(
    "Products.findTopByCategory — compound index { category: 1, price: -1 }",
    await productsService.explainFindTopByCategory("electronics", 10),
  );

  // 3. Multikey index
  summarize(
    "Posts.findByTags — multikey index on tags",
    await postsService.explainFindByTags(["mongodb", "nestjs"]),
  );

  console.log("\n--- Indexes currently in each collection ---");
  console.log("users    :", await usersService.listIndexes());
  console.log("products :", await productsService.listIndexes());
  console.log("posts    :", await postsService.listIndexes());

  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
