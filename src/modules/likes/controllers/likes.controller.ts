import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LikesService } from '../services/likes.service';
import { ToggleLikeDto } from '../dto/toggle-like.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { JwtPayload } from '../../../common/decorators/jwt-payload.decorator';

@ApiTags('likes')
@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Get('counts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener conteos de likes por posts' })
  @ApiQuery({ name: 'postIds', description: 'IDs separados por coma', example: 'uuid1,uuid2' })
  getCounts(@Query('postIds') postIds: string) {
    const ids = postIds ? postIds.split(',').filter(Boolean) : [];
    return this.likesService.getCounts(ids);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle like en publicación' })
  toggle(
    @Body() dto: ToggleLikeDto,
    @JwtPayload() payload: { userId: string },
  ) {
    return this.likesService.toggle(payload.userId, dto.postId);
  }
}
