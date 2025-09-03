import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserPreferences, UserPreferencesDocument } from './user-preferences.schema';
import { UpdateColumnVisibilityDto } from './dto/update-column-visibility.dto';

@Injectable()
export class UserPreferencesService {
  constructor(
    @InjectModel(UserPreferences.name) private userPreferencesModel: Model<UserPreferencesDocument>,
  ) {}

  async getColumnVisibility(userId: string, page: string): Promise<{ [columnId: string]: boolean }> {
    const preferences = await this.userPreferencesModel.findOne({ userId, page }).exec();
    return preferences?.columnVisibility || {};
  }

  async updateColumnVisibility(updateDto: UpdateColumnVisibilityDto): Promise<UserPreferences> {
    const { userId, page, columnVisibility } = updateDto;
    
    const preferences = await this.userPreferencesModel.findOneAndUpdate(
      { userId, page },
      { 
        userId, 
        page, 
        columnVisibility,
        updatedAt: new Date()
      },
      { 
        new: true, 
        upsert: true 
      }
    ).exec();

    return preferences;
  }

  async getUserPreferences(userId: string, page: string): Promise<UserPreferences | null> {
    return this.userPreferencesModel.findOne({ userId, page }).exec();
  }

  async deleteUserPreferences(userId: string, page: string): Promise<void> {
    const result = await this.userPreferencesModel.deleteOne({ userId, page }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException('User preferences not found');
    }
  }
}
