import {
  HttpStatus,
  Module,
  UnprocessableEntityException,
} from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { diskStorage } from 'multer';
import { randomStringGenerator } from '@nestjs/common/utils/random-string-generator.util';
import { S3Client } from '@aws-sdk/client-s3';
import multerS3 from 'multer-s3';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { RelationalMediaPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { AllConfigType } from '../config/config.type';
import { FileDriver } from '../files/config/file-config.type';
import { UPLOAD_DIR, ensureUploadDir } from '../utils/upload-dir';

const ALLOWED_MIME_TYPES =
  /\.(jpg|jpeg|png|gif|webp|svg|mp4|mov|avi|webm|mp3|wav|ogg|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i;

@Module({
  imports: [
    RelationalMediaPersistenceModule,
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AllConfigType>) => {
        const driver = configService.get('file.driver', { infer: true });

        const fileFilter = (
          _request: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (!file.originalname.match(ALLOWED_MIME_TYPES)) {
            return callback(
              new UnprocessableEntityException({
                status: HttpStatus.UNPROCESSABLE_ENTITY,
                errors: { file: 'cantUploadFileType' },
              }),
              false,
            );
          }
          callback(null, true);
        };

        const limits = {
          fileSize: configService.get('file.maxFileSize', { infer: true }),
        };

        if (driver === FileDriver.S3 || driver === FileDriver.S3_PRESIGNED) {
          const s3 = new S3Client({
            region: configService.get('file.awsS3Region', { infer: true }),
            credentials: {
              accessKeyId: configService.getOrThrow('file.accessKeyId', {
                infer: true,
              }),
              secretAccessKey: configService.getOrThrow(
                'file.secretAccessKey',
                { infer: true },
              ),
            },
          });

          return {
            fileFilter,
            limits,
            storage: multerS3({
              s3,
              bucket: configService.getOrThrow('file.awsDefaultS3Bucket', {
                infer: true,
              }),
              contentType: multerS3.AUTO_CONTENT_TYPE,
              key: (
                _request: Express.Request,
                file: Express.Multer.File,
                callback: (error: Error | null, key: string) => void,
              ) => {
                const ext = file.originalname.split('.').pop()?.toLowerCase();
                callback(null, `media/${randomStringGenerator()}.${ext}`);
              },
            }),
          };
        }

        // Local storage – ensure directory exists
        ensureUploadDir();
        return {
          fileFilter,
          limits,
          storage: diskStorage({
            // Function form prevents multer calling mkdirSync at init time.
            destination: (
              _request: Express.Request,
              _file: Express.Multer.File,
              callback: (error: Error | null, dest: string) => void,
            ) => {
              ensureUploadDir();
              callback(null, UPLOAD_DIR);
            },
            filename: (
              _request: Express.Request,
              file: Express.Multer.File,
              callback: (error: Error | null, filename: string) => void,
            ) => {
              const ext = file.originalname.split('.').pop()?.toLowerCase();
              callback(null, `${randomStringGenerator()}.${ext}`);
            },
          }),
        };
      },
    }),
  ],
  controllers: [MediaController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
