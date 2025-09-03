import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DepartmentDocument = Department & Document;

@Schema({ timestamps: true })
export class Department {
  @Prop({ required: true })
  department: string;

  @Prop({ required: true })
  business_location: string;

  @Prop([String])
  target_markets: string[];

  @Prop({ required: true })
  industry: string;

  @Prop({ required: true })
  sub_industry: string;

  @Prop([String])
  cluster: string[];

  @Prop({ required: true })
  company_size: string;

  @Prop({ required: true })
  budget: string;

  @Prop({ required: true })
  goal: string;

  @Prop()
  attached_sops: string;

  @Prop({ required: true })
  task_id: string;

  @Prop({ required: true })
  job_id: string;

  @Prop([{
    agent_name: String,
    role: String,
    primary_responsibility: String,
    tool_access: [String],
    collaborates_with: [String],
    KPIs: [String],
    compliance_responsibilities: [{
      regulatory_body: String,
      obligation: String,
      reasoning: String
    }]
  }])
  agents: Array<{
    agent_name: string;
    role: string;
    primary_responsibility: string;
    tool_access: string[];
    collaborates_with: string[];
    KPIs: string[];
    compliance_responsibilities: Array<{
      regulatory_body: string;
      obligation: string;
      reasoning: string;
    }>;
  }>;
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);
