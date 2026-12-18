import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  const service = {
    create: jest.fn<(...args: any[]) => any>(),
    findAll: jest.fn<(...args: any[]) => any>(),
    findOne: jest.fn<(...args: any[]) => any>(),
    update: jest.fn<(...args: any[]) => any>(),
    remove: jest.fn<(...args: any[]) => any>(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    }).compile();

    controller = module.get(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create delegates to the service', async () => {
    const dto = { name: 'Ada', age: 36 };
    service.create.mockResolvedValue({ _id: '1', ...dto });

    await expect(controller.create(dto)).resolves.toEqual({ _id: '1', ...dto });
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findAll delegates to the service', async () => {
    service.findAll.mockResolvedValue([{ _id: '1' }]);
    await expect(controller.findAll()).resolves.toEqual([{ _id: '1' }]);
  });

  it('findOne passes the id', async () => {
    service.findOne.mockResolvedValue({ _id: '1' });
    await controller.findOne('1');
    expect(service.findOne).toHaveBeenCalledWith('1');
  });

  it('update (PATCH) passes id and dto', async () => {
    await controller.update('1', { age: 40 });
    expect(service.update).toHaveBeenCalledWith('1', { age: 40 });
  });

  it('updateCell (PUT) passes id and dto', async () => {
    await controller.updateCell('1', { name: 'X' });
    expect(service.update).toHaveBeenCalledWith('1', { name: 'X' });
  });

  it('remove passes the id', async () => {
    await controller.remove('1');
    expect(service.remove).toHaveBeenCalledWith('1');
  });
});
