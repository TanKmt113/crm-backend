import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { IPaginationOptions } from '../../../utils/types/pagination-options';
import { Media } from '../../domain/media';
import { FilterMediaDto, SortMediaDto } from '../../dto/query-media.dto';

export abstract class MediaRepository {
  abstract create(
    data: Omit<Media, 'id' | 'createdAt' | 'deletedAt' | 'updatedAt'>,
  ): Promise<Media>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterMediaDto | null;
    sortOptions?: SortMediaDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<Media[]>;

  abstract countWithFilter(filterOptions?: FilterMediaDto | null): Promise<number>;

  abstract findById(id: Media['id']): Promise<NullableType<Media>>;

  abstract update(
    id: Media['id'],
    payload: DeepPartial<Media>,
  ): Promise<Media | null>;

  abstract remove(id: Media['id']): Promise<void>;
}
