import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Post, PostDocument } from "./schemas/post.schema";

@Injectable()
export class PostsService {
  constructor(@InjectModel(Post.name) private readonly postModel: Model<PostDocument>) {}

  // Uses the multikey
  findByTags(tags: string[]): Promise<PostDocument[]> {
    return this.postModel.find({ tags: { $in: tags } }).exec();
  }

  explainFindByTags(tags: string[]): Promise<unknown> {
    return this.postModel.find({ tags: { $in: tags } }).explain("executionStats");
  }

  // Mongosh equivalent: db.posts.getIndexes()
  listIndexes(): Promise<unknown[]> {
    return this.postModel.collection.listIndexes().toArray();
  }

  // Mongosh equivalent: db.posts.dropIndex("tags_1")
  dropIndex(indexName: string): Promise<unknown> {
    return this.postModel.collection.dropIndex(indexName);
  }
}
