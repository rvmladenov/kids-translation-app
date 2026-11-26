import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { AuthController } from '../auth/auth.controller.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { AuthService } from '../auth/auth.service.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminSeeder } from './admin-seeder.js';
import { AdminController } from './admin.controller.js';
import { User } from './user.schema.js';
import { UsersService } from './users.service.js';

interface Row {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string;
  role?: 'user' | 'admin';
}

/** In-memory stand-in for the Mongoose User model. */
function fakeUserModel(rows: Row[]) {
  const exec = <T>(v: T) => ({ exec: () => Promise.resolve(v) });
  return {
    findOne: (q: { username: string }) =>
      exec(rows.find((r) => r.username === q.username) ?? null),
    findById: (id: string) => exec(rows.find((r) => r.id === id) ?? null),
    find: () => ({ sort: () => exec([...rows]) }),
    create: (d: Omit<Row, 'id'>) => {
      // like Mongoose: role defaults to 'user'
      const row: Row = {
        role: 'user',
        ...d,
        username: d.username.toLowerCase(),
        id: String(rows.length + 1),
      };
      rows.push(row);
      return Promise.resolve(row);
    },
  };
}

describe('Admin account and roles', () => {
  let app: INestApplication;
  let rows: Row[];

  beforeAll(async () => {
    rows = [];
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          ignoreEnvFile: true,
          load: [() => ({ ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'admin' })],
        }),
        JwtModule.register({ secret: 'test-secret' }),
        ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }]),
      ],
      controllers: [AuthController, AdminController],
      providers: [
        AuthService,
        AuthGuard,
        RolesGuard,
        UsersService,
        AdminSeeder,
        { provide: getModelToken(User.name), useValue: fakeUserModel(rows) },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init(); // runs AdminSeeder
  });

  afterAll(() => app.close());

  const login = async (username: string, password: string) =>
    (
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ username, password })
        .expect(200)
    ).body as { token: string; user: { role: string } };

  it('creates the admin account on start', async () => {
    const { user } = await login('admin', 'admin');
    expect(user.role).toBe('admin');
  });

  it('does not create or change the admin a second time', async () => {
    await app.get(AdminSeeder).onApplicationBootstrap();
    expect(rows.filter((r) => r.username === 'admin')).toHaveLength(1);
  });

  it('lets the admin list users', async () => {
    const { token } = await login('admin', 'admin');
    const res = await request(app.getHttpServer())
      .get('/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body[0]).toMatchObject({ username: 'admin', role: 'admin' });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('refuses admin routes to normal users and guests', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'kid', displayName: 'Kid', password: 'secret1' })
      .expect(201);
    const { token } = await login('kid', 'secret1');
    await request(app.getHttpServer())
      .get('/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    await request(app.getHttpServer()).get('/admin/users').expect(401);
  });

  it('ignores a role sent when registering', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: 'sneaky',
        displayName: 'S',
        password: 'secret1',
        role: 'admin',
      })
      .expect(201);
    expect(res.body.user.role).toBe('user');
  });
});
