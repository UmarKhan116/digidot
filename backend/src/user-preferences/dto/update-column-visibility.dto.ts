import { IsString, IsObject, IsOptional } from 'class-validator';

export class UpdateColumnVisibilityDto {
  @IsString()
  userId: string;

  @IsString()
  page: string;

  @IsObject()
  columnVisibility: {
    [columnId: string]: boolean;
  };
}
