import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaEntity } from './entities/media.entity';
import { MediaRepository } from '../media.repository';
import { MediaRelationalRepository } from './repositories/media.repository';

@Module({
  imports: [TypeOrmModule.forFeature([MediaEntity])],
  providers: [
    {
      provide: MediaRepository,
      useClass: MediaRelationalRepository,
    },
  ],
  exports: [MediaRepository, TypeOrmModule],
})
export class RelationalMediaPersistenceModule {}
