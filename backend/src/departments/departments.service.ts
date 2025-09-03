import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Department, DepartmentDocument } from './department.schema';
import { CreateDepartmentDto } from './dto/create-department.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectModel(Department.name) private departmentModel: Model<DepartmentDocument>,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    const createdDepartment = new this.departmentModel(createDepartmentDto);
    return createdDepartment.save();
  }

  async findAll(): Promise<Department[]> {
    return this.departmentModel.find().exec();
  }

  async findOne(id: string): Promise<Department> {
    return this.departmentModel.findById(id).exec();
  }

  async findByTaskId(taskId: string): Promise<Department> {
    return this.departmentModel.findOne({ task_id: taskId }).exec();
  }

  async update(id: string, updateDepartmentDto: Partial<CreateDepartmentDto>): Promise<Department> {
    return this.departmentModel.findByIdAndUpdate(id, updateDepartmentDto, { new: true }).exec();
  }

  async remove(id: string): Promise<Department> {
    return this.departmentModel.findByIdAndDelete(id).exec();
  }
}
