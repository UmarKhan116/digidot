import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  async create(@Body() createDepartmentDto: CreateDepartmentDto) {
    try {
      const department = await this.departmentsService.create(createDepartmentDto);
      return {
        success: true,
        message: 'Department created successfully',
        data: department,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create department',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get()
  async findAll() {
    try {
      const departments = await this.departmentsService.findAll();
      return {
        success: true,
        message: 'Departments retrieved successfully',
        data: departments,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve departments',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      const department = await this.departmentsService.findOne(id);
      if (!department) {
        throw new HttpException(
          {
            success: false,
            message: 'Department not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        message: 'Department retrieved successfully',
        data: department,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve department',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('task/:taskId')
  async findByTaskId(@Param('taskId') taskId: string) {
    try {
      const department = await this.departmentsService.findByTaskId(taskId);
      if (!department) {
        throw new HttpException(
          {
            success: false,
            message: 'Department not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        message: 'Department retrieved successfully',
        data: department,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve department',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDepartmentDto: Partial<CreateDepartmentDto>) {
    try {
      const department = await this.departmentsService.update(id, updateDepartmentDto);
      if (!department) {
        throw new HttpException(
          {
            success: false,
            message: 'Department not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        message: 'Department updated successfully',
        data: department,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update department',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      const department = await this.departmentsService.remove(id);
      if (!department) {
        throw new HttpException(
          {
            success: false,
            message: 'Department not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        success: true,
        message: 'Department deleted successfully',
        data: department,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to delete department',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
