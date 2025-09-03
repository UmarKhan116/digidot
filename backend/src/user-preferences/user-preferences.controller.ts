import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { UserPreferencesService } from './user-preferences.service';
import { UpdateColumnVisibilityDto } from './dto/update-column-visibility.dto';

@Controller('user-preferences')
export class UserPreferencesController {
  constructor(private readonly userPreferencesService: UserPreferencesService) {}

  @Get(':userId/:page/column-visibility')
  async getColumnVisibility(
    @Param('userId') userId: string,
    @Param('page') page: string,
  ) {
    const columnVisibility = await this.userPreferencesService.getColumnVisibility(userId, page);
    return {
      success: true,
      data: columnVisibility,
    };
  }

  @Put('column-visibility')
  @HttpCode(HttpStatus.OK)
  async updateColumnVisibility(@Body() updateDto: UpdateColumnVisibilityDto) {
    const preferences = await this.userPreferencesService.updateColumnVisibility(updateDto);
    return {
      success: true,
      message: 'Column visibility updated successfully',
      data: preferences,
    };
  }

  @Get(':userId/:page')
  async getUserPreferences(
    @Param('userId') userId: string,
    @Param('page') page: string,
  ) {
    const preferences = await this.userPreferencesService.getUserPreferences(userId, page);
    return {
      success: true,
      data: preferences,
    };
  }

  @Delete(':userId/:page')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUserPreferences(
    @Param('userId') userId: string,
    @Param('page') page: string,
  ) {
    await this.userPreferencesService.deleteUserPreferences(userId, page);
  }
}
