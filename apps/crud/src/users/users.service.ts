import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  // Mongosh equivalent:
  //   db.users.updateOne(
  //     { email: "alice@example.com" },
  //     { $set: { lastLoginAt: new Date() },
  //       $push: { loginHistory: { ip: "127.0.0.1", at: new Date() } } },
  //     { upsert: true }
  //   )
  //
  // Demonstrates: updateOne(), $set, $push, upsert.
  recordLogin(email: string, ip: string): Promise<unknown> {
    const at = new Date();
    return this.userModel
      .updateOne(
        { email },
        {
          $set: { lastLoginAt: at },
          $push: { loginHistory: { ip, at } },
          $setOnInsert: { name: email.split("@")[0] },
        },
        { upsert: true },
      )
      .exec();
  }

  // Mongosh equivalent: db.users.insertMany([...])
  insertMany(users: Array<Partial<User>>): Promise<UserDocument[]> {
    return this.userModel.insertMany(users);
  }

  // Mongosh equivalent: db.users.findOne({ email })
  findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  // Mongosh equivalent: db.users.deleteMany({})
  deleteAll(): Promise<{ deletedCount: number }> {
    return this.userModel.deleteMany({}).exec();
  }
}
