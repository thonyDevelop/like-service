import { Module } from '@nestjs/common';
import { DatabaseModule } from './config/database/database.module';
import { LikesModule } from './modules/likes/likes.module';

@Module({
  imports: [DatabaseModule, LikesModule],
})
export class AppModule {}
