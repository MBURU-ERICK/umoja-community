import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
@Schema({ versionKey: false })
export class Membership {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) userId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Community', required: true }) communityId!: Types.ObjectId;
  @Prop({ type: String, enum: ['admin','member'], required: true }) role!: 'admin' | 'member';
  @Prop({ type: Date, default: Date.now }) joinedAt!: Date;
}
export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true });
