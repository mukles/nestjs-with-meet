import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Post, PostDocument } from "./schemas/post.schema";

@Injectable()
export class PostsService {
  constructor(@InjectModel(Post.name) private readonly postModel: Model<PostDocument>) {}

  // Mongosh equivalent:
  //   db.posts.deleteMany({
  //     $or: [
  //       { status: "archived" },
  //       { tags: { $elemMatch: { $eq: "spam" } } }
  //     ]
  //   })
  //
  // Demonstrates: deleteMany(), $or, $elemMatch on an array field.
  purgeArchivedOrSpam(): Promise<{ deletedCount: number }> {
    return this.postModel
      .deleteMany({
        $or: [{ status: "archived" }, { tags: { $elemMatch: { $eq: "spam" } } }],
      })
      .exec();
  }

  // Mongosh equivalent: db.posts.insertMany([...])
  insertMany(posts: Array<Partial<Post>>): Promise<PostDocument[]> {
    return this.postModel.insertMany(posts);
  }

  // Mongosh equivalent: db.posts.countDocuments()
  count(): Promise<number> {
    return this.postModel.countDocuments().exec();
  }

  // Mongosh equivalent: db.posts.find()
  findAll(): Promise<PostDocument[]> {
    return this.postModel.find().exec();
  }

  // Mongosh equivalent: db.posts.deleteMany({})
  deleteAll(): Promise<{ deletedCount: number }> {
    return this.postModel.deleteMany({}).exec();
  }
}
