import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { MediaEntity } from '../entities/media.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Media } from '../../../../domain/media';
import { MediaRepository } from '../../media.repository';
import { MediaMapper } from '../mappers/media.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import { FilterMediaDto, SortMediaDto } from '../../../../dto/query-media.dto';

@Injectable()
export class MediaRelationalRepository implements MediaRepository {
  constructor(
    @InjectRepository(MediaEntity)
    private readonly mediaRepository: Repository<MediaEntity>,
  ) {}

  async create(data: Media): Promise<Media> {
    const persistenceModel = MediaMapper.toPersistence(data);
    const newEntity = await this.mediaRepository.save(
      this.mediaRepository.create(persistenceModel),
    );
    return MediaMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterMediaDto | null;
    sortOptions?: SortMediaDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<Media[]> {
    const where: FindOptionsWhere<MediaEntity> = {};

    if (filterOptions?.mediaType) {
      where.mediaType = filterOptions.mediaType;
    }

    if (filterOptions?.folder !== undefined) {
      where.folder = filterOptions.folder ?? undefined;
    }

    if (filterOptions?.uploadedById) {
      where.uploadedBy = { id: filterOptions.uploadedById };
    }

    if (filterOptions?.search) {
      const entities = await this.mediaRepository.find({
        where: [
          { ...where, fileName: ILike(`%${filterOptions.search}%`) },
          { ...where, title: ILike(`%${filterOptions.search}%`) },
        ],
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        order: sortOptions?.reduce(
          (accumulator, sort) => ({
            ...accumulator,
            [sort.orderBy]: sort.order,
          }),
          {},
        ),
      });
      return entities.map((entity) => MediaMapper.toDomain(entity));
    }

    const entities = await this.mediaRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where,
      order: sortOptions?.reduce(
        (accumulator, sort) => ({
          ...accumulator,
          [sort.orderBy]: sort.order,
        }),
        {},
      ),
    });

    return entities.map((entity) => MediaMapper.toDomain(entity));
  }

  async countWithFilter(filterOptions?: FilterMediaDto | null): Promise<number> {
    const where: FindOptionsWhere<MediaEntity> = {};

    if (filterOptions?.mediaType) {
      where.mediaType = filterOptions.mediaType;
    }

    if (filterOptions?.folder !== undefined) {
      where.folder = filterOptions.folder ?? undefined;
    }

    if (filterOptions?.uploadedById) {
      where.uploadedBy = { id: filterOptions.uploadedById };
    }

    if (filterOptions?.search) {
      const count = await this.mediaRepository.count({
        where: [
          { ...where, fileName: ILike(`%${filterOptions.search}%`) },
          { ...where, title: ILike(`%${filterOptions.search}%`) },
        ],
      });
      return count;
    }

    return this.mediaRepository.count({ where });
  }

  async findById(id: Media['id']): Promise<NullableType<Media>> {
    const entity = await this.mediaRepository.findOne({
      where: { id },
    });

    return entity ? MediaMapper.toDomain(entity) : null;
  }

  async update(id: Media['id'], payload: Partial<Media>): Promise<Media | null> {
    const entity = await this.mediaRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.mediaRepository.save(
      this.mediaRepository.create(
        MediaMapper.toPersistence({
          ...MediaMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return MediaMapper.toDomain(updatedEntity);
  }

  async remove(id: Media['id']): Promise<void> {
    await this.mediaRepository.softDelete(id);
  }
}
