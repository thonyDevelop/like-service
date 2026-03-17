import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Like } from './entities/like.entity';
import { LikesRepository } from './repositories/likes.repository';
import { LikesService } from './services/likes.service';
import { LikesController } from './controllers/likes.controller';
import { LikesGateway } from './gateways/likes.gateway';
import { JwtStrategy } from '../../common/strategies/jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([Like]),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: Number(process.env.JWT_EXPIRES_IN) || 3600 },
    }),
  ],
  controllers: [LikesController],
  providers: [LikesRepository, LikesService, LikesGateway, JwtStrategy],
  exports: [LikesService],
})
export class LikesModule {}