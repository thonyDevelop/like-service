import { Injectable } from '@nestjs/common';
import { LikesRepository } from '../repositories/likes.repository';
import { LikesGateway } from '../gateways/likes.gateway';

export interface ToggleLikeResult {
  liked: boolean;
  likesCount: number;
}

@Injectable()
export class LikesService {
  constructor(
    private readonly likesRepository: LikesRepository,
    private readonly likesGateway: LikesGateway,
  ) {}

  async toggle(userId: string, postId: string): Promise<ToggleLikeResult> {
    const existing = await this.likesRepository.findByUserAndPost(
      userId,
      postId,
    );
    if (existing) {
      await this.likesRepository.remove(existing);
      const likesCount = await this.likesRepository.countByPostId(postId);
      this.likesGateway.emitLikeUpdated(postId, likesCount);
      return { liked: false, likesCount };
    }
    await this.likesRepository.create(userId, postId);
    const likesCount = await this.likesRepository.countByPostId(postId);
    this.likesGateway.emitLikeUpdated(postId, likesCount);
    return { liked: true, likesCount };
  }

  async getCounts(postIds: string[]): Promise<Record<string, number>> {
    return this.likesRepository.getCountsByPostIds(postIds);
  }
}
