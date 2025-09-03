export class CreateTaskDto {
  agent_name: string;
  role: string;
  primary_responsibility: string;
  business_location: string;
  target_markets: string[];
  industry: string;
  sub_industry: string;
  attached_sops: string;
  agent_compliance_responsibilities: Array<{
    regulatory_body: string;
    obligation: string;
    reasoning: string;
  }>;
  cluster?: string[];
  company_size?: string;
  budget?: string;
  goal?: string;
  department_id: string;
  department_name: string;
}
