import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  // Uses the single-field unique index on `email`
  findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  // explain() for findByEmail()
  explainFindByEmail(email: string): Promise<unknown> {
    return this.userModel.findOne({ email }).explain("executionStats");
  }

  // Mongosh equivalent: db.users.getIndexes()
  listIndexes(): Promise<unknown[]> {
    return this.userModel.collection.listIndexes().toArray();
  }

  // Mongosh equivalent: db.users.dropIndex("email_1")
  dropIndex(indexName: string): Promise<unknown> {
    return this.userModel.collection.dropIndex(indexName);
  }
}
