import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type PostDocument = HydratedDocument<Post>;

@Schema({ collection: "posts", timestamps: true })
export class Post {
  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  body!: string;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ required: true, enum: ["active", "archived"], default: "active" })
  status!: "active" | "archived";
}

export const PostSchema = SchemaFactory.createForClass(Post);
