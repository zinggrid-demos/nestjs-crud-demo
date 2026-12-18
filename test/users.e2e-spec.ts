import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import request from 'supertest';
import { UsersController } from '../src/users/users.controller.js';
import { UsersService } from '../src/users/users.service.js';
import { User } from '../src/users/schemas/user.schema.js';
import { FakeUserModel } from './helpers/fake-user.model.js';

/**
 * The ZingGrid in public/index.html loads its rows from GET /api/users and
 * sends POST / PUT / DELETE to the same endpoint when a row is added, edited
 * or removed. Each test performs a write and then re-reads the list, which is
 * exactly what the grid renders, to prove the grid's data reflects the change.
 */
describe('Users CRUD and grid data (e2e)', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const gridRows = async () =>
    (await http().get('/api/users').expect(200)).body;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: FakeUserModel },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api'); // same as src/main.ts
    await app.init();
  });

  beforeEach(() => FakeUserModel.reset());
  afterAll(() => app.close());

  it('grid starts empty', async () => {
    expect(await gridRows()).toEqual([]);
  });

  it('POST adds a row to the grid', async () => {
    const res = await http()
      .post('/api/users')
      .send({ name: 'Ada', age: 36 })
      .expect(201);
    expect(res.body).toMatchObject({ name: 'Ada', age: 36 });

    const rows = await gridRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ _id: res.body._id, name: 'Ada', age: 36 });
  });

  it('GET /:id returns a single row', async () => {
    const { body } = await http()
      .post('/api/users')
      .send({ name: 'Ada', age: 36 });
    const res = await http().get(`/api/users/${body._id}`).expect(200);
    expect(res.body).toMatchObject({ name: 'Ada' });
  });

  it('PUT (grid cell edit) updates the row in the grid', async () => {
    const { body } = await http()
      .post('/api/users')
      .send({ name: 'Ada', age: 36 });

    await http().put(`/api/users/${body._id}`).send({ age: 37 }).expect(200);

    expect(await gridRows()).toEqual([
      expect.objectContaining({ _id: body._id, name: 'Ada', age: 37 }),
    ]);
  });

  it('PATCH updates the row in the grid', async () => {
    const { body } = await http()
      .post('/api/users')
      .send({ name: 'Ada', age: 36 });

    await http()
      .patch(`/api/users/${body._id}`)
      .send({ name: 'Ada L.' })
      .expect(200);

    expect(await gridRows()).toEqual([
      expect.objectContaining({ _id: body._id, name: 'Ada L.', age: 36 }),
    ]);
  });

  it('DELETE removes the row from the grid and leaves the others', async () => {
    const a = (await http().post('/api/users').send({ name: 'Ada', age: 36 }))
      .body;
    const b = (await http().post('/api/users').send({ name: 'Linus', age: 52 }))
      .body;

    await http().delete(`/api/users/${a._id}`).expect(200);

    const rows = await gridRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]._id).toBe(b._id);
  });

  it('full lifecycle keeps the grid in sync at every step', async () => {
    const { body } = await http()
      .post('/api/users')
      .send({ name: 'Ada', age: 36 });
    expect((await gridRows()).map((r: any) => r.name)).toEqual(['Ada']);

    await http().put(`/api/users/${body._id}`).send({ name: 'Grace' });
    expect((await gridRows()).map((r: any) => r.name)).toEqual(['Grace']);

    await http().delete(`/api/users/${body._id}`);
    expect(await gridRows()).toEqual([]);
  });
});
