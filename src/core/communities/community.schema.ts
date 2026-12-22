import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
@Schema({ timestamps: true, versionKey: false })
export class Community {
  @Prop({ required: true }) name!: string;
  @Prop({ required: true, unique: true }) slug!: string;
  @Prop({ required: true }) description!: string;
  @Prop({ required: true }) type!: string;
  createdAt!: Date;
}
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });
