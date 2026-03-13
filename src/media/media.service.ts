import { HttpStatus, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { basename } from 'path';
import { ConfigService } from '@nestjs/config';
import { MediaRepository } from './infrastructure/persistence/media.repository';
import { Media, MediaType } from './domain/media';
import { NullableType } from '../utils/types/nullable.type';
import { FilterMediaDto, SortMediaDto } from './dto/query-media.dto';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { UpdateMediaDto } from './dto/update-media.dto';
import { User } from '../users/domain/user';
import { AllConfigType } from '../config/config.type';
import { FileDriver } from '../files/config/file-config.type';

@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly configService: ConfigService<AllConfigType>,
  ) {}

  /**
   * Determine MediaType from MIME type string
   */
  getMediaTypeFromMime(mimeType: string): MediaType {
    if (mimeType.startsWith('image/')) return MediaType.IMAGE;
    if (mimeType.startsWith('video/')) return MediaType.VIDEO;
    if (mimeType.startsWith('audio/')) return MediaType.AUDIO;
    if (
      mimeType === 'application/pdf' ||
      mimeType.startsWith('application/msword') ||
      mimeType.startsWith('application/vnd.') ||
      mimeType === 'text/plain' ||
      mimeType === 'text/csv'
    ) {
      return MediaType.DOCUMENT;
    }
    return MediaType.OTHER;
  }

  /**
   * Build the full public URL for a stored file path
   */
  buildUrl(filePath: string): string {
    const backendDomain = this.configService.get('app.backendDomain', {
      infer: true,
    });
    return `${backendDomain}${filePath}`;
  }

  async upload(
    file: Express.Multer.File,
    uploadedBy?: User | null,
    folder?: string,
  ): Promise<Media> {
    if (!file) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: { file: 'selectFile' },
      });
    }

    const driver = this.configService.get('file.driver', { infer: true });
    const mimeType = file.mimetype;
    const mediaType = this.getMediaTypeFromMime(mimeType);

    let filePath: string;
    let url: string;

    if (driver === FileDriver.S3 || driver === FileDriver.S3_PRESIGNED) {
      // multer-s3 extends the file object with S3-specific properties
      const s3File = file as unknown as Express.MulterS3.File;
      filePath = s3File.key;
      // For S3: use the public object URL; for presigned: store key, sign on read
      url = s3File.location ?? s3File.key;
    } else {
      // Use basename so path is correct regardless of UPLOAD_DIR (/tmp/files or ./files)
      const apiPrefix = this.configService.get('app.apiPrefix', {
        infer: true,
      });
      filePath = `/${apiPrefix}/v1/files/${basename(file.path)}`;
      url = this.buildUrl(filePath);
    }

    const media: Omit<Media, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> =
      {
        fileName: file.originalname,
        filePath,
        url,
        mimeType,
        mediaType,
        size: file.size,
        title: null,
        altText: null,
        caption: null,
        description: null,
        width: null,
        height: null,
        folder: folder ?? null,
        uploadedBy: uploadedBy ?? null,
      };

    return this.mediaRepository.create(media as Media);
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterMediaDto | null;
    sortOptions?: SortMediaDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<Media[]> {
    return this.mediaRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });
  }

  countWithFilter(filterOptions?: FilterMediaDto | null): Promise<number> {
    return this.mediaRepository.countWithFilter(filterOptions);
  }

  findById(id: Media['id']): Promise<NullableType<Media>> {
    return this.mediaRepository.findById(id);
  }

  async update(id: Media['id'], updateDto: UpdateMediaDto): Promise<Media> {
    const media = await this.mediaRepository.findById(id);

    if (!media) {
      throw new NotFoundException({
        status: HttpStatus.NOT_FOUND,
        errors: { media: 'mediaNotFound' },
      });
    }

    const updated = await this.mediaRepository.update(id, {
      title: updateDto.title !== undefined ? updateDto.title : media.title,
      altText:
        updateDto.altText !== undefined ? updateDto.altText : media.altText,
      caption:
        updateDto.caption !== undefined ? updateDto.caption : media.caption,
      description:
        updateDto.description !== undefined
          ? updateDto.description
          : media.description,
      folder: updateDto.folder !== undefined ? updateDto.folder : media.folder,
    });

    return updated!;
  }

  async remove(id: Media['id']): Promise<void> {
    const media = await this.mediaRepository.findById(id);

    if (!media) {
      throw new NotFoundException({
        status: HttpStatus.NOT_FOUND,
        errors: { media: 'mediaNotFound' },
      });
    }

    await this.mediaRepository.remove(id);
  }

  async listFolders(): Promise<string[]> {
    // Return distinct folder names (non-null)
    const all = await this.mediaRepository.findManyWithPagination({
      paginationOptions: { page: 1, limit: 10000 },
    });
    const folders = new Set<string>();
    for (const m of all) {
      if (m.folder) {
        folders.add(m.folder);
      }
    }
    return Array.from(folders).sort();
  }
}
