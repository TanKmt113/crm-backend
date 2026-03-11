import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { RelationalPostPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';

const infrastructurePersistenceModule = RelationalPostPersistenceModule;

@Module({
  imports: [infrastructurePersistenceModule],
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService, infrastructurePersistenceModule],
})
export class PostsModule {}
