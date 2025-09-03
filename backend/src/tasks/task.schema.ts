import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TaskDocument = Task & Document;

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true })
  agent_name: string;

  @Prop({ required: true })
  role: string;

  @Prop({ required: true })
  primary_responsibility: string;

  @Prop({ required: true })
  business_location: string;

  @Prop({ type: [String], required: true })
  target_markets: string[];

  @Prop({ required: true })
  industry: string;

  @Prop({ required: true })
  sub_industry: string;

  @Prop({ required: true })
  attached_sops: string;

  @Prop({ type: [Object], required: true })
  agent_compliance_responsibilities: Array<{
    regulatory_body: string;
    obligation: string;
    reasoning: string;
  }>;

  @Prop({ type: [String] })
  cluster?: string[];

  @Prop()
  company_size?: string;

  @Prop()
  budget?: string;

  @Prop()
  goal?: string;

  @Prop({ type: Object })
  task_data?: any; // Store the response from external API

  @Prop({ required: true })
  department_id: string; // Reference to the department

  @Prop({ required: true })
  department_name: string; // For easier querying

  @Prop({ default: 'active' })
  status: string; // active, completed, cancelled, etc.
}

export const TaskSchema = SchemaFactory.createForClass(Task);
