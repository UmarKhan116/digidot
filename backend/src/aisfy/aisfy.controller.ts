import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AisfyService, CreateAgentDto, CreateTaskDto, ChatValidationDto } from './aisfy.service';

@Controller('aisfy')
export class AisfyController {
  constructor(private readonly aisfyService: AisfyService) {}

  @Post('create-agent')
  async createAgent(@Body() createAgentDto: CreateAgentDto) {
    try {
      const result = await this.aisfyService.createAgent(createAgentDto);
      
      return {
        success: true,
        message: 'Agent created successfully',
        data: result,
      };
    } catch (error) {
      // Re-throw HttpExceptions from the service
      if (error instanceof HttpException) {
        throw error;
      }
      
      // Handle unexpected errors
      throw new HttpException(
        {
          success: false,
          message: 'Unexpected error occurred',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('create-task')
  async createTask(@Body() createTaskDto: CreateTaskDto) {
    console.log('Received task creation request:', createTaskDto);
    try {
      const result = await this.aisfyService.createTask(createTaskDto);
      
      return {
        success: true,
        message: 'Task created successfully',
        data: result,
      };
    } catch (error) {
      // Re-throw HttpExceptions from the service
      if (error instanceof HttpException) {
        throw error;
      }
      
      // Handle unexpected errors
      throw new HttpException(
        {
          success: false,
          message: 'Unexpected error occurred while creating task',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('validate-chat')
  async validateChat(@Body() chatValidationDto: ChatValidationDto) {
    try {
      const result = await this.aisfyService.validateChat(chatValidationDto);
      
      return {
        success: true,
        message: 'Chat validation completed',
        data: result,
      };
    } catch (error) {
      // Re-throw HttpExceptions from the service
      if (error instanceof HttpException) {
        throw error;
      }
      
      // Handle unexpected errors
      throw new HttpException(
        {
          success: false,
          message: 'Unexpected error occurred during chat validation',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}

