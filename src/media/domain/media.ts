import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/domain/user';

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  DOCUMENT = 'document',
  OTHER = 'other',
}

export class Media {
  @ApiProperty({
    type: String,
    example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae',
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'my-photo.jpg',
  })
  fileName: string;

  @ApiProperty({
    type: String,
    example: '/api/v1/files/my-photo.jpg',
  })
  filePath: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/api/v1/files/my-photo.jpg',
  })
  url: string;

  @ApiProperty({
    type: String,
    example: 'image/jpeg',
  })
  mimeType: string;

  @ApiProperty({
    enum: MediaType,
    example: MediaType.IMAGE,
  })
  mediaType: MediaType;

  @ApiProperty({
    type: Number,
    example: 204800,
    description: 'File size in bytes',
  })
  size: number;

  @ApiProperty({
    type: String,
    example: 'My Landscape Photo',
    required: false,
  })
  title?: string | null;

  @ApiProperty({
    type: String,
    example: 'A beautiful mountain landscape',
    required: false,
  })
  altText?: string | null;

  @ApiProperty({
    type: String,
    example: 'Photo taken in the Alps',
    required: false,
  })
  caption?: string | null;

  @ApiProperty({
    type: String,
    example: 'Detailed description of the media file',
    required: false,
  })
  description?: string | null;

  @ApiProperty({
    type: Number,
    example: 1920,
    required: false,
    description: 'Width in pixels (for images/videos)',
  })
  width?: number | null;

  @ApiProperty({
    type: Number,
    example: 1080,
    required: false,
    description: 'Height in pixels (for images/videos)',
  })
  height?: number | null;

  @ApiProperty({
    type: String,
    example: 'nature',
    required: false,
    description: 'Folder/category for organization',
  })
  folder?: string | null;

  @ApiProperty({
    type: () => User,
    required: false,
  })
  uploadedBy?: User | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date;
}
