import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { TasksService } from '../tasks/tasks.service';

export interface CreateAgentDto {
  department: string;
  business_location: string;
  target_markets: string[];
  industry: string;
  sub_industry: string;
  cluster: string[];
  company_size: string;
  budget: string;
  goal: string;
  attached_sops?: string;
}

export interface CreateTaskDto {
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
  // Add any missing fields that might be required by the external API
  cluster?: string[];
  company_size?: string;
  budget?: string;
  goal?: string;
  department_id: string;
  department_name: string;
}

export interface ChatValidationDto {
  question: string;
  answer: string;
}

export interface ChatValidationResponse {
  job_id: string;
  status: string;
  result: {
    idx: number;
    status: string;
    result: string;
  };
}

@Injectable()
export class AisfyService {
  constructor(
    private readonly httpService: HttpService,
    private readonly tasksService: TasksService
  ) {}

  async createAgent(createAgentDto: CreateAgentDto) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'https://ai-agent-sbx.aisfy.io/api/v1/create/agent?wait=true',
          createAgentDto,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 60000, // 60 seconds timeout
          }
        )
      );

      return response.data;
    } catch (error) {
      console.error('AIsfy API Error:', error.response?.data || error.message);
      
      if (error.response) {
        throw new HttpException(
          {
            success: false,
            message: 'Failed to create agent via AIsfy API',
            error: error.response.data,
            status: error.response.status,
          },
          error.response.status
        );
      }
      
      throw new HttpException(
        {
          success: false,
          message: 'Failed to connect to AIsfy API',
          error: error.message,
        },
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  async createTask(createTaskDto: CreateTaskDto) {
    console.log('Sending to external API:', createTaskDto);
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'https://ai-agent-sbx.aisfy.io/api/v1/create/task?wait=true',
          createTaskDto,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 60000, // 60 seconds timeout
          }
        )
      );

      // Save task to database
      const taskData = {
        ...createTaskDto,
        task_data: response.data,
        status: 'active'
      };

      const savedTask = await this.tasksService.create(taskData);
      console.log('Task saved to database:', savedTask);

      return {
        ...response.data,
        task_id: (savedTask as any)._id,
        saved_task: savedTask
      };
    } catch (error) {
      console.error('AIsfy Task API Error:', error.response?.data || error.message);
      
      if (error.response) {
        throw new HttpException(
          {
            success: false,
            message: 'Failed to create task via AIsfy API',
            error: error.response.data,
            status: error.response.status,
          },
          error.response.status
        );
      }
      
      throw new HttpException(
        {
          success: false,
          message: 'Failed to connect to AIsfy Task API',
          error: error.message,
          details: {
            url: 'https://ai-agent-sbx.aisfy.io/api/v1/create/task?wait=true',
            payload: createTaskDto
          }
        },
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  async validateChat(chatValidationDto: ChatValidationDto): Promise<ChatValidationResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'https://ai-agent-sbx.aisfy.io/api/v1/chatvalid',
          chatValidationDto,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 30000, // 30 seconds timeout
          }
        )
      );

      return response.data;
    } catch (error) {
      console.error('AIsfy Chat Validation API Error:', error.response?.data || error.message);
      
      if (error.response) {
        throw new HttpException(
          {
            success: false,
            message: 'Failed to validate chat via AIsfy API',
            error: error.response.data,
            status: error.response.status,
          },
          error.response.status
        );
      }
      
      throw new HttpException(
        {
          success: false,
          message: 'Failed to connect to AIsfy Chat Validation API',
          error: error.message,
        },
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }
}

