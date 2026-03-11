import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from './entities/post.entity';
import { PostsRelationalRepository } from './repositories/post.repository';
import { PostRepository } from '../post.repository';

@Module({
  imports: [TypeOrmModule.forFeature([PostEntity])],
  providers: [
    {
      provide: PostRepository,
      useClass: PostsRelationalRepository,
    },
  ],
  exports: [PostRepository, TypeOrmModule],
})
export class RelationalPostPersistenceModule {}
