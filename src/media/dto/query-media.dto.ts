import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { MediaType } from '../domain/media';

export class FilterMediaDto {
  @ApiPropertyOptional({
    enum: MediaType,
    description: 'Filter by media type',
  })
  @IsOptional()
  @IsEnum(MediaType)
  mediaType?: MediaType;

  @ApiPropertyOptional({
    example: 'nature',
    description: 'Filter by folder name',
  })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Filter by uploader user ID',
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  uploadedById?: number;

  @ApiPropertyOptional({
    example: 'landscape',
    description: 'Search in fileName and title',
  })
  @IsOptional()
  @IsString()
  search?: string;
}

export class SortMediaDto {
  @ApiPropertyOptional({
    example: 'createdAt',
    description: 'Field to sort by',
  })
  @IsOptional()
  orderBy: string;

  @ApiPropertyOptional({
    example: 'DESC',
    description: 'Sort direction',
  })
  @IsOptional()
  order: 'ASC' | 'DESC';
}

export class QueryMediaDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @ApiPropertyOptional({ type: FilterMediaDto })
  @IsOptional()
  @Type(() => FilterMediaDto)
  filters?: FilterMediaDto | null;

  @ApiPropertyOptional({ type: [SortMediaDto] })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  sort?: SortMediaDto[] | null;
}
