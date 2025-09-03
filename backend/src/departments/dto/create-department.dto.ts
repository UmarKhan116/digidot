import { IsString, IsArray, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateDepartmentDto {
  @IsString()
  @IsNotEmpty()
  department: string;

  @IsString()
  @IsNotEmpty()
  business_location: string;

  @IsArray()
  @IsString({ each: true })
  target_markets: string[];

  @IsString()
  @IsNotEmpty()
  industry: string;

  @IsString()
  @IsNotEmpty()
  sub_industry: string;

  @IsArray()
  @IsString({ each: true })
  cluster: string[];

  @IsString()
  @IsNotEmpty()
  company_size: string;

  @IsString()
  @IsNotEmpty()
  budget: string;

  @IsString()
  @IsNotEmpty()
  goal: string;

  @IsString()
  @IsOptional()
  attached_sops?: string;

  @IsString()
  @IsNotEmpty()
  task_id: string;

  @IsString()
  @IsNotEmpty()
  job_id: string;

  @IsArray()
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
