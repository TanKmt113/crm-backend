import { Media } from '../../../../domain/media';
import { MediaEntity } from '../entities/media.entity';
import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';
import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';

export class MediaMapper {
  static toDomain(raw: MediaEntity): Media {
    const domainEntity = new Media();
    domainEntity.id = raw.id;
    domainEntity.fileName = raw.fileName;
    domainEntity.filePath = raw.filePath;
    domainEntity.url = raw.url;
    domainEntity.mimeType = raw.mimeType;
    domainEntity.mediaType = raw.mediaType;
    domainEntity.size = raw.size;
    domainEntity.title = raw.title;
    domainEntity.altText = raw.altText;
    domainEntity.caption = raw.caption;
    domainEntity.description = raw.description;
    domainEntity.width = raw.width;
    domainEntity.height = raw.height;
    domainEntity.folder = raw.folder;

    if (raw.uploadedBy) {
      domainEntity.uploadedBy = UserMapper.toDomain(raw.uploadedBy);
    }

    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Media): MediaEntity {
    const persistenceEntity = new MediaEntity();

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }

    persistenceEntity.fileName = domainEntity.fileName;
    persistenceEntity.filePath = domainEntity.filePath;
    persistenceEntity.url = domainEntity.url;
    persistenceEntity.mimeType = domainEntity.mimeType;
    persistenceEntity.mediaType = domainEntity.mediaType;
    persistenceEntity.size = domainEntity.size;
    persistenceEntity.title = domainEntity.title ?? null;
    persistenceEntity.altText = domainEntity.altText ?? null;
    persistenceEntity.caption = domainEntity.caption ?? null;
    persistenceEntity.description = domainEntity.description ?? null;
    persistenceEntity.width = domainEntity.width ?? null;
    persistenceEntity.height = domainEntity.height ?? null;
    persistenceEntity.folder = domainEntity.folder ?? null;

    if (domainEntity.uploadedBy) {
      persistenceEntity.uploadedBy = new UserEntity();
      persistenceEntity.uploadedBy.id = Number(domainEntity.uploadedBy.id);
    } else {
      persistenceEntity.uploadedBy = null;
    }

    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;
    persistenceEntity.deletedAt = domainEntity.deletedAt;

    return persistenceEntity;
  }
}
