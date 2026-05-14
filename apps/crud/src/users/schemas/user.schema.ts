import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type UserDocument = HydratedDocument<User>;

@Schema({ _id: false })
export class LoginEvent {
  @Prop({ required: true })
  ip!: string;

  @Prop({ required: true })
  at!: Date;
}
const LoginEventSchema = SchemaFactory.createForClass(LoginEvent);

@Schema({ collection: "users", timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  lastLoginAt?: Date;

  @Prop({ type: [LoginEventSchema], default: [] })
  loginHistory!: LoginEvent[];
}

export const UserSchema = SchemaFactory.createForClass(User);
