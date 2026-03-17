import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { LikesService } from '../services/likes.service';
import { ToggleLikeDto } from '../dto/toggle-like.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { JwtPayload } from '../../../common/decorators/jwt-payload.decorator';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Get('counts')
  @UseGuards(JwtAuthGuard)
  getCounts(@Query('postIds') postIds: string) {
    const ids = postIds ? postIds.split(',').filter(Boolean) : [];
    return this.likesService.getCounts(ids);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  toggle(
    @Body() dto: ToggleLikeDto,
    @JwtPayload() payload: { userId: string },
  ) {
    return this.likesService.toggle(payload.userId, dto.postId);
  }
}
