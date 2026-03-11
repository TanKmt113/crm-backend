import { Post } from '../../../../domain/post';
import { PostEntity } from '../entities/post.entity';
import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';
import { StatusEntity } from '../../../../../statuses/infrastructure/persistence/relational/entities/status.entity';

export class PostMapper {
  static toDomain(raw: PostEntity): Post {
    const domainEntity = new Post();
    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.content = raw.content;
    domainEntity.featuredImage = raw.featuredImage;
    domainEntity.isPublished = raw.isPublished;
    domainEntity.publishedAt = raw.publishedAt;

    if (raw.author) {
      domainEntity.author = UserMapper.toDomain(raw.author);
    }

    domainEntity.status = raw.status;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Post): PostEntity {
    const persistenceEntity = new PostEntity();

    if (domainEntity.id) {
      persistenceEntity.id = Number(domainEntity.id);
    }

    persistenceEntity.title = domainEntity.title;
    persistenceEntity.slug = domainEntity.slug;
    persistenceEntity.description = domainEntity.description ?? null;
    persistenceEntity.content = domainEntity.content;
    persistenceEntity.featuredImage = domainEntity.featuredImage ?? null;
    persistenceEntity.isPublished = domainEntity.isPublished;
    persistenceEntity.publishedAt = domainEntity.publishedAt ?? null;

    if (domainEntity.author) {
      persistenceEntity.author = new UserEntity();
      persistenceEntity.author.id = Number(domainEntity.author.id);
    }

    if (domainEntity.status) {
      persistenceEntity.status = new StatusEntity();
      persistenceEntity.status.id = Number(domainEntity.status.id);
    }

    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;
    persistenceEntity.deletedAt = domainEntity.deletedAt;

    return persistenceEntity;
  }
}
