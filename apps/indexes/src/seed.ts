import { NestFactory } from "@nestjs/core";
import { getModelToken } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AppModule } from "./app.module";
import { User, UserDocument } from "./users/schemas/user.schema";
import { Product, ProductDocument } from "./products/schemas/product.schema";
import { Post, PostDocument } from "./posts/schemas/post.schema";

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
  const productModel = app.get<Model<ProductDocument>>(getModelToken(Product.name));
  const postModel = app.get<Model<PostDocument>>(getModelToken(Post.name));

  await Promise.all([
    userModel.deleteMany({}),
    productModel.deleteMany({}),
    postModel.deleteMany({}),
  ]);

  await userModel.insertMany([
    { email: "alice@example.com", name: "Alice" },
    { email: "bob@example.com", name: "Bob" },
    { email: "carol@example.com", name: "Carol" },
  ]);

  await productModel.insertMany([
    { name: "iPhone 15", category: "electronics", price: 999 },
    { name: "MacBook Pro", category: "electronics", price: 2499 },
    { name: "AirPods", category: "electronics", price: 249 },
    { name: "T-Shirt", category: "apparel", price: 29 },
    { name: "Jeans", category: "apparel", price: 89 },
    { name: "Sneakers", category: "apparel", price: 129 },
  ]);

  await postModel.insertMany([
    {
      title: "MongoDB Indexes 101",
      body: "Single-field, compound, multikey.",
      tags: ["mongodb", "indexes", "performance"],
    },
    {
      title: "NestJS Basics",
      body: "Modules, providers, controllers.",
      tags: ["nestjs", "typescript"],
    },
    {
      title: "Mongoose Tips",
      body: "Working with @nestjs/mongoose.",
      tags: ["mongodb", "mongoose", "nestjs"],
    },
    { title: "Indexing Strategies", body: "ESR rule.", tags: ["mongodb", "indexes"] },
  ]);

  const [users, products, posts] = await Promise.all([
    userModel.countDocuments(),
    productModel.countDocuments(),
    postModel.countDocuments(),
  ]);

  console.log(`Seeded — users: ${users}, products: ${products}, posts: ${posts}`);

  await app.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
