import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
@Schema({ _id: false })
export class Profile {
  @Prop({ default: '' }) bio!: string;
  @Prop({ type: [String], default: [] }) skills!: string[];
}
const ProfileSchema = SchemaFactory.createForClass(Profile);
@Schema({ timestamps: true, versionKey: false })
export class User {
  @Prop({ required: true, trim: true }) name!: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) email!: string;
  @Prop({ type: ProfileSchema, default: () => ({}) }) profile!: Profile;
}
export const UserSchema = SchemaFactory.createForClass(User);
