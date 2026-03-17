import { Test, TestingModule } from '@nestjs/testing';
import { LikesService } from './likes.service';
import { LikesRepository } from '../repositories/likes.repository';
import { LikesGateway } from '../gateways/likes.gateway';
import { Like } from '../entities/like.entity';

describe('LikesService', () => {
  let service: LikesService;
  let repository: jest.Mocked<LikesRepository>;
  let gateway: jest.Mocked<LikesGateway>;

  const mockLike: Like = {
    id: 'like-uuid',
    userId: 'user-uuid',
    postId: 'post-uuid',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      findByUserAndPost: jest.fn(),
      create: jest.fn().mockResolvedValue(mockLike),
      remove: jest.fn().mockResolvedValue(undefined),
      countByPostId: jest.fn().mockResolvedValue(1),
      getCountsByPostIds: jest.fn().mockResolvedValue({}),
    };

    const mockGateway = {
      emitLikeUpdated: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikesService,
        { provide: LikesRepository, useValue: mockRepository },
        { provide: LikesGateway, useValue: mockGateway },
      ],
    }).compile();

    service = module.get<LikesService>(LikesService);
    repository = module.get(LikesRepository) as jest.Mocked<LikesRepository>;
    gateway = module.get(LikesGateway) as jest.Mocked<LikesGateway>;

    jest.clearAllMocks();
  });

  describe('toggle', () => {
    it('quita el like cuando ya existía (unlike)', async () => {
      repository.findByUserAndPost.mockResolvedValue(mockLike);
      (repository.countByPostId as jest.Mock).mockResolvedValue(0);

      const result = await service.toggle('user-uuid', 'post-uuid');

      expect(repository.remove).toHaveBeenCalledWith(mockLike);
      expect(repository.create).not.toHaveBeenCalled();
      expect(gateway.emitLikeUpdated).toHaveBeenCalledWith('post-uuid', 0);
      expect(result).toEqual({ liked: false, likesCount: 0 });
    });

    it('añade el like cuando no existía', async () => {
      repository.findByUserAndPost.mockResolvedValue(null);
      (repository.countByPostId as jest.Mock).mockResolvedValue(1);

      const result = await service.toggle('user-uuid', 'post-uuid');

      expect(repository.create).toHaveBeenCalledWith('user-uuid', 'post-uuid');
      expect(repository.remove).not.toHaveBeenCalled();
      expect(gateway.emitLikeUpdated).toHaveBeenCalledWith('post-uuid', 1);
      expect(result).toEqual({ liked: true, likesCount: 1 });
    });
  });

  describe('getCounts', () => {
    it('devuelve los conteos de likes por post', async () => {
      const counts = { 'post-1': 3, 'post-2': 0 };
      (repository.getCountsByPostIds as jest.Mock).mockResolvedValue(counts);

      const result = await service.getCounts(['post-1', 'post-2']);

      expect(repository.getCountsByPostIds).toHaveBeenCalledWith([
        'post-1',
        'post-2',
      ]);
      expect(result).toEqual(counts);
    });

    it('devuelve objeto vacío cuando no hay postIds', async () => {
      (repository.getCountsByPostIds as jest.Mock).mockResolvedValue({});

      const result = await service.getCounts([]);

      expect(repository.getCountsByPostIds).toHaveBeenCalledWith([]);
      expect(result).toEqual({});
    });
  });
});
