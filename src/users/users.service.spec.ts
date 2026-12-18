import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UsersService } from './users.service.js';
import { User } from './schemas/user.schema.js';
import { FakeUserModel } from '../../test/helpers/fake-user.model.js';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    FakeUserModel.reset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: FakeUserModel },
      ],
    }).compile();

    service = module.get(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('persists the user and returns it with an _id', async () => {
      const created: any = await service.create({ name: 'Ada', age: 36 });

      expect(created).toMatchObject({ name: 'Ada', age: 36 });
      expect(created._id).toBeDefined();
      expect(await service.findAll()).toHaveLength(1);
    });
  });

  describe('findAll', () => {
    it('returns an empty list when there are no users', async () => {
      expect(await service.findAll()).toEqual([]);
    });

    it('returns every user', async () => {
      await service.create({ name: 'Ada', age: 36 });
      await service.create({ name: 'Linus', age: 52 });

      const names = (await service.findAll()).map((u) => u.name);
      expect(names).toEqual(['Ada', 'Linus']);
    });
  });

  describe('findOne', () => {
    it('returns the matching user', async () => {
      const { _id } = (await service.create({ name: 'Ada', age: 36 })) as any;
      expect(await service.findOne(_id)).toMatchObject({ name: 'Ada' });
    });

    it('returns null for an unknown id', async () => {
      expect(await service.findOne('missing')).toBeNull();
    });
  });

  describe('update', () => {
    it('changes only the provided fields', async () => {
      const { _id } = (await service.create({ name: 'Ada', age: 36 })) as any;

      await service.update(_id, { age: 37 });

      expect(await service.findOne(_id)).toMatchObject({
        name: 'Ada',
        age: 37,
      });
    });

    it('updateCell behaves the same as update', async () => {
      const { _id } = (await service.create({ name: 'Ada', age: 36 })) as any;

      await service.updateCell(_id, { name: 'Ada L.' });

      expect(await service.findOne(_id)).toMatchObject({
        name: 'Ada L.',
        age: 36,
      });
    });

    it('returns null for an unknown id', async () => {
      expect(await service.update('missing', { age: 1 })).toBeNull();
    });
  });

  describe('remove', () => {
    it('deletes the user and returns it', async () => {
      const { _id } = (await service.create({ name: 'Ada', age: 36 })) as any;

      expect(await service.remove(_id)).toMatchObject({ name: 'Ada' });
      expect(await service.findAll()).toEqual([]);
    });

    it('returns null for an unknown id', async () => {
      expect(await service.remove('missing')).toBeNull();
    });
  });
});
