import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/domain/user';
import { Status } from '../../statuses/domain/status';

const idType = Number;

export class Post {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: String,
    example: 'My First Blog Post',
  })
  title: string;

  @ApiProperty({
    type: String,
    example: 'my-first-blog-post',
  })
  slug: string;

  @ApiProperty({
    type: String,
    example: 'This is a brief description of the post',
  })
  description?: string | null;

  @ApiProperty({
    type: String,
    example: 'Full content of the blog post...',
  })
  content: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/featured-image.jpg',
  })
  featuredImage?: string | null;

  @ApiProperty({
    type: Boolean,
    example: true,
  })
  isPublished: boolean;

  @ApiProperty({
    type: Date,
  })
  publishedAt?: Date | null;

  @ApiProperty({
    type: () => User,
  })
  author: User;

  @ApiProperty({
    type: () => Status,
  })
  status?: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date;
}
