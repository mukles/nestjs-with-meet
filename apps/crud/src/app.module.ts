import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { PostsModule } from "./posts/posts.module";
import { ProductsModule } from "./products/products.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI_CRUD ?? "mongodb://localhost:27017/mongodb_crud_demo",
    ),
    ProductsModule,
    UsersModule,
    PostsModule,
  ],
})
export class AppModule {}
