import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AisfyService } from './aisfy.service';
import { AisfyController } from './aisfy.controller';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [HttpModule, TasksModule],
  controllers: [AisfyController],
  providers: [AisfyService],
  exports: [AisfyService],
})
export class AisfyModule {}

