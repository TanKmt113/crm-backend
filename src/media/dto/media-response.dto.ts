import { ApiProperty } from '@nestjs/swagger';
import { Media } from '../domain/media';

export class MediaResponseDto {
  @ApiProperty({ type: () => Media })
  media: Media;
}
