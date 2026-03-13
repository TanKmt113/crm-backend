import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
  Request,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MediaService } from './media.service';
import { UpdateMediaDto } from './dto/update-media.dto';
import { QueryMediaDto } from './dto/query-media.dto';
import { Media, MediaType } from './domain/media';
import { NullableType } from '../utils/types/nullable.type';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { infinityPagination } from '../utils/infinity-pagination';

@ApiTags('Media')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized – JWT token is missing or invalid' })
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'media',
  version: '1',
})
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  // ─── Upload ─────────────────────────────────────────────────────────────────

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Upload a single file to the media library',
    description:
      'Uploads one file (image, video, audio, document, etc.) and stores its metadata. ' +
      'Supported formats: JPG, PNG, GIF, WebP, SVG, MP4, MOV, AVI, WebM, MP3, WAV, OGG, PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'File to upload and optional folder for organisation',
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'The file to upload',
        },
        folder: {
          type: 'string',
          example: 'products',
          description: 'Optional folder / category name to organise the file',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'File uploaded successfully',
    type: Media,
  })
  @ApiUnprocessableEntityResponse({
    description: 'No file provided or unsupported file type',
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder: string | undefined,
    @Request() request,
  ): Promise<Media> {
    return this.mediaService.upload(file, request.user, folder);
  }

  @Post('upload/bulk')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Upload multiple files at once (max 20)',
    description:
      'Uploads up to 20 files in a single request. Each file is processed individually and returned as an array.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Files to upload and optional folder',
    schema: {
      type: 'object',
      required: ['files'],
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Array of files to upload (maximum 20)',
        },
        folder: {
          type: 'string',
          example: 'banners',
          description: 'Optional folder / category for all uploaded files',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'All files uploaded successfully',
    type: [Media],
  })
  @ApiUnprocessableEntityResponse({
    description: 'No files provided or unsupported file type',
  })
  @UseInterceptors(FilesInterceptor('files', 20))
  async uploadMultiple(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('folder') folder: string | undefined,
    @Request() request,
  ): Promise<Media[]> {
    const results: Media[] = [];
    for (const file of files) {
      const media = await this.mediaService.upload(file, request.user, folder);
      results.push(media);
    }
    return results;
  }

  // ─── List & Search ───────────────────────────────────────────────────────────

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'List media library with pagination, filtering and search',
    description:
      'Returns a paginated list of media items. ' +
      'Use `filters[mediaType]` to filter by type, `filters[folder]` to filter by folder, ' +
      '`filters[search]` to search by file name or title, and `filters[uploadedById]` to filter by uploader.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({
    name: 'filters[mediaType]',
    required: false,
    enum: MediaType,
    description: 'Filter by media type',
  })
  @ApiQuery({
    name: 'filters[folder]',
    required: false,
    type: String,
    description: 'Filter by folder name',
    example: 'products',
  })
  @ApiQuery({
    name: 'filters[search]',
    required: false,
    type: String,
    description: 'Search in file name and title',
    example: 'logo',
  })
  @ApiQuery({
    name: 'filters[uploadedById]',
    required: false,
    type: Number,
    description: 'Filter by uploader user ID',
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    type: String,
    description:
      'JSON sort array, e.g. `[{"orderBy":"createdAt","order":"DESC"}]`',
    example: '[{"orderBy":"createdAt","order":"DESC"}]',
  })
  @ApiOkResponse({
    description: 'Paginated list of media items',
    type: InfinityPaginationResponse(Media),
  })
  async findAll(
    @Query() query: QueryMediaDto,
  ): Promise<InfinityPaginationResponseDto<Media>> {
    const page = query?.page ?? 1;
    let limit = query?.limit ?? 20;
    if (limit > 100) {
      limit = 100;
    }

    return infinityPagination(
      await this.mediaService.findManyWithPagination({
        filterOptions: query?.filters,
        sortOptions: query?.sort,
        paginationOptions: { page, limit },
      }),
      { page, limit },
    );
  }

  @Get('folders')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'List all distinct folder names',
    description: 'Returns a sorted list of every unique folder name currently used in the media library.',
  })
  @ApiOkResponse({
    description: 'Sorted array of folder names',
    schema: {
      type: 'array',
      items: { type: 'string' },
      example: ['banners', 'products', 'thumbnails'],
    },
  })
  listFolders(): Promise<string[]> {
    return this.mediaService.listFolders();
  }

  // ─── Single item ─────────────────────────────────────────────────────────────

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get a single media item by UUID',
  })
  @ApiParam({ name: 'id', type: String, required: true, description: 'UUID of the media item', example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae' })
  @ApiOkResponse({
    description: 'Media item found',
    type: Media,
  })
  @ApiNotFoundResponse({ description: 'Media item not found' })
  findOne(@Param('id') id: string): Promise<NullableType<Media>> {
    return this.mediaService.findById(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update media metadata',
    description:
      'Update editable metadata fields: title, altText, caption, description, folder. ' +
      'The file itself (URL, size, mimeType) cannot be changed via this endpoint.',
  })
  @ApiParam({ name: 'id', type: String, required: true, description: 'UUID of the media item', example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae' })
  @ApiOkResponse({
    description: 'Metadata updated successfully',
    type: Media,
  })
  @ApiNotFoundResponse({ description: 'Media item not found' })
  update(
    @Param('id') id: string,
    @Body() updateMediaDto: UpdateMediaDto,
  ): Promise<Media> {
    return this.mediaService.update(id, updateMediaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Soft-delete a media item',
    description: 'Marks the media item as deleted (soft delete). The file record will no longer appear in listings.',
  })
  @ApiParam({ name: 'id', type: String, required: true, description: 'UUID of the media item', example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae' })
  @ApiNoContentResponse({ description: 'Media item deleted successfully' })
  @ApiNotFoundResponse({ description: 'Media item not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.mediaService.remove(id);
  }
}
