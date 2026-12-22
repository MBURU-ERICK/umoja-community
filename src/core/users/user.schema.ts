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
  @Prop({ select: false }) passwordHash?: string;
  @Prop({ select: false }) refreshTokenHash?: string;
  @Prop({ default: "member", enum: ["member", "admin"] }) role!: string;
  @Prop({ type: ProfileSchema, default: () => ({}) }) profile!: Profile;
}
export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.set('toJSON', { transform: (_doc, ret) => { delete ret.passwordHash; delete ret.refreshTokenHash; return ret; } });
