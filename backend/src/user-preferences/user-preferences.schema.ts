import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserPreferencesDocument = UserPreferences & Document;

@Schema({ timestamps: true })
export class UserPreferences {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  page: string; // e.g., 'taskView', 'departmentView', etc.

  @Prop({ type: Object, default: {} })
  columnVisibility: {
    [columnId: string]: boolean;
  };

  @Prop({ type: Object, default: {} })
  tableSettings: {
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    pageSize?: number;
  };

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;
}

export const UserPreferencesSchema = SchemaFactory.createForClass(UserPreferences);
