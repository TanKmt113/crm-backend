import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateMediaDto {
  @ApiPropertyOptional({
    example: 'My Landscape Photo',
    description: 'Human-readable title for the media',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({
    example: 'A beautiful mountain landscape',
    description: 'Alt text for accessibility',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  altText?: string;

  @ApiPropertyOptional({
    example: 'Photo taken in the Alps',
    description: 'Caption for the media',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  caption?: string;

  @ApiPropertyOptional({
    example: 'Detailed description of the media file',
    description: 'Longer description of the media',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'nature',
    description: 'Folder/category for organization',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  folder?: string;
}
