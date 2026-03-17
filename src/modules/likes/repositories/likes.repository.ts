import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from '../entities/like.entity';

@Injectable()
export class LikesRepository {
  constructor(
    @InjectRepository(Like)
    private readonly repo: Repository<Like>,
  ) {}

  async findByUserAndPost(userId: string, postId: string): Promise<Like | null> {
    return this.repo.findOne({ where: { userId, postId } });
  }

  async create(userId: string, postId: string): Promise<Like> {
    const like = this.repo.create({ userId, postId });
    return this.repo.save(like);
  }

  async remove(like: Like): Promise<void> {
    await this.repo.remove(like);
  }

  async countByPostId(postId: string): Promise<number> {
    return this.repo.count({ where: { postId } });
  }

  async getCountsByPostIds(postIds: string[]): Promise<Record<string, number>> {
    if (postIds.length === 0) return {};
    const rows = await this.repo
      .createQueryBuilder('like')
      .select('like.postId', 'postId')
      .addSelect('COUNT(*)', 'count')
      .where('like.postId IN (:...ids)', { ids: postIds })
      .groupBy('like.postId')
      .getRawMany<{ postId: string; count: string }>();
    const map: Record<string, number> = {};
    for (const id of postIds) map[id] = 0;
    for (const row of rows) map[row.postId] = parseInt(row.count, 10);
    return map;
  }
}
