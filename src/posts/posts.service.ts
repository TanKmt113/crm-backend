import {
  HttpStatus,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostRepository } from './infrastructure/persistence/post.repository';
import { Post } from './domain/post';
import { NullableType } from '../utils/types/nullable.type';
import { FilterPostDto, SortPostDto } from './dto/query-post.dto';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { User } from '../users/domain/user';
import { StatusEnum } from '../statuses/statuses.enum';

@Injectable()
export class PostsService {
  constructor(private readonly postsRepository: PostRepository) {}

  async create(createPostDto: CreatePostDto, author: User): Promise<Post> {
    // Generate slug from title
    const slug = this.generateSlug(createPostDto.title);

    // Check if slug already exists
    const existingPost = await this.postsRepository.findBySlug(slug);
    if (existingPost) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          slug: 'slugAlreadyExists',
        },
      });
    }

    const post = {
      title: createPostDto.title,
      slug,
      description: createPostDto.description ?? null,
      content: createPostDto.content,
      featuredImage: createPostDto.featuredImage ?? null,
      isPublished: createPostDto.isPublished ?? false,
      publishedAt: createPostDto.isPublished === true ? new Date() : null,
      author,
      status: createPostDto.statusId
        ? { id: createPostDto.statusId }
        : { id: StatusEnum.active },
    } as Post;

    return this.postsRepository.create(post);
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterPostDto | null;
    sortOptions?: SortPostDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<Post[]> {
    return this.postsRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });
  }

  findById(id: Post['id']): Promise<NullableType<Post>> {
    return this.postsRepository.findById(id);
  }

  findBySlug(slug: Post['slug']): Promise<NullableType<Post>> {
    return this.postsRepository.findBySlug(slug);
  }

  async update(
    id: Post['id'],
    updatePostDto: UpdatePostDto,
  ): Promise<Post | null> {
    const post = await this.postsRepository.findById(id);

    if (!post) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          post: 'postNotFound',
        },
      });
    }

    // If title changed, regenerate slug
    let slug = post.slug;
    if (updatePostDto.title && updatePostDto.title !== post.title) {
      slug = this.generateSlug(updatePostDto.title);

      // Check if new slug already exists
      const existingPost = await this.postsRepository.findBySlug(slug);
      if (existingPost && existingPost.id !== id) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            slug: 'slugAlreadyExists',
          },
        });
      }
    }

    // Update publishedAt if publishing for the first time
    let publishedAt = post.publishedAt;
    if (updatePostDto.isPublished === true && !post.isPublished) {
      publishedAt = new Date();
    } else if (updatePostDto.isPublished === false) {
      publishedAt = null;
    }

    return this.postsRepository.update(id, {
      ...updatePostDto,
      slug,
      publishedAt,
      status: updatePostDto.statusId
        ? { id: updatePostDto.statusId }
        : post.status,
    } as Post);
  }

  async remove(id: Post['id']): Promise<void> {
    await this.postsRepository.remove(id);
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with -
      .replace(/-+/g, '-') // Replace multiple - with single -
      .trim();
  }
}
