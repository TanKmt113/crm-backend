import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { PostEntity } from '../entities/post.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Post } from '../../../../domain/post';
import { PostRepository } from '../../post.repository';
import { PostMapper } from '../mappers/post.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import { FilterPostDto, SortPostDto } from '../../../../dto/query-post.dto';

@Injectable()
export class PostsRelationalRepository implements PostRepository {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postsRepository: Repository<PostEntity>,
  ) {}

  async create(data: Post): Promise<Post> {
    const persistenceModel = PostMapper.toPersistence(data);
    const newEntity = await this.postsRepository.save(
      this.postsRepository.create(persistenceModel),
    );
    return PostMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterPostDto | null;
    sortOptions?: SortPostDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<Post[]> {
    const where: FindOptionsWhere<PostEntity> = {};

    if (filterOptions?.isPublished !== undefined) {
      where.isPublished = filterOptions.isPublished;
    }

    if (filterOptions?.authorId) {
      where.author = { id: filterOptions.authorId };
    }

    if (filterOptions?.statusId) {
      where.status = { id: filterOptions.statusId };
    }

    const entities = await this.postsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: where,
      order: sortOptions?.reduce(
        (accumulator, sort) => ({
          ...accumulator,
          [sort.orderBy]: sort.order,
        }),
        {},
      ),
    });

    return entities.map((post) => PostMapper.toDomain(post));
  }

  async findById(id: Post['id']): Promise<NullableType<Post>> {
    const entity = await this.postsRepository.findOne({
      where: { id: Number(id) },
    });

    return entity ? PostMapper.toDomain(entity) : null;
  }

  async findBySlug(slug: Post['slug']): Promise<NullableType<Post>> {
    if (!slug) return null;

    const entity = await this.postsRepository.findOne({
      where: { slug },
    });

    return entity ? PostMapper.toDomain(entity) : null;
  }

  async update(id: Post['id'], payload: Partial<Post>): Promise<Post | null> {
    const entity = await this.postsRepository.findOne({
      where: { id: Number(id) },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.postsRepository.save(
      this.postsRepository.create(
        PostMapper.toPersistence({
          ...PostMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return PostMapper.toDomain(updatedEntity);
  }

  async remove(id: Post['id']): Promise<void> {
    await this.postsRepository.softDelete(id);
  }
}
