import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ProductsService } from "./products/products.service";
import { UsersService } from "./users/users.service";
import { PostsService } from "./posts/posts.service";

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const products = app.get(ProductsService);
  const users = app.get(UsersService);
  const posts = app.get(PostsService);

  // Clear — demonstrates deleteMany (the "D" in CRUD)
  await Promise.all([products.deleteAll(), users.deleteAll(), posts.deleteAll()]);

  // insertMany — demonstrates the "C" (Create) in CRUD
  await products.insertMany([
    { name: "iPhone 15", category: "electronics", price: 999 },
    { name: "MacBook Pro", category: "electronics", price: 2499 },
    { name: "AirPods", category: "electronics", price: 249 },
    { name: "Coffee Maker", category: "appliances", price: 149 },
    { name: "Toaster", category: "appliances", price: 79 },
    { name: "Vacuum", category: "appliances", price: 399 },
    { name: "T-Shirt", category: "apparel", price: 29 },
    { name: "Jeans", category: "apparel", price: 89 },
  ]);

  await users.insertMany([
    { email: "alice@example.com", name: "Alice", loginHistory: [] },
    { email: "bob@example.com", name: "Bob", loginHistory: [] },
  ]);

  await posts.insertMany([
    { title: "Welcome", body: "First post.", tags: ["intro"], status: "active" },
    { title: "Old Announcement", body: "Outdated.", tags: ["news"], status: "archived" },
    { title: "Spammy Post", body: "Buy now.", tags: ["promo", "spam"], status: "active" },
    { title: "Active Update", body: "Latest news.", tags: ["news"], status: "active" },
    { title: "Another Archived", body: "Old stuff.", tags: ["misc"], status: "archived" },
  ]);

  const [electronicsCount, postCount] = await Promise.all([
    products.countByCategory("electronics"),
    posts.count(),
  ]);

  console.log(`Seeded — products(electronics): ${electronicsCount}, posts: ${postCount}`);

  await app.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
