import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { User } from '../users/user.schema.js';
import { UsersService } from '../users/users.service.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';

/** Tiny in-memory stand-in for the Mongoose User model. */
function fakeUserModel() {
  const rows: {
    id: string;
    username: string;
    displayName: string;
    passwordHash: string;
  }[] = [];
  const exec = <T>(v: T) => ({ exec: () => Promise.resolve(v) });
  return {
    findOne: (q: { username: string }) =>
      exec(rows.find((r) => r.username === q.username) ?? null),
    findById: (id: string) => exec(rows.find((r) => r.id === id) ?? null),
    create: (d: {
      username: string;
      displayName: string;
      passwordHash: string;
    }) => {
      const row = {
        ...d,
        username: d.username.toLowerCase(),
        id: String(rows.length + 1),
      };
      rows.push(row);
      return Promise.resolve(row);
    },
  };
}

describe('Auth HTTP', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true }),
        JwtModule.register({ secret: 'test-secret' }),
        ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }]),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        AuthGuard,
        UsersService,
        { provide: getModelToken(User.name), useValue: fakeUserModel() },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(() => app.close());

  it('registers, logs in and reads the current user', async () => {
    const reg = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'Mia', displayName: 'Мия', password: 'secret1' })
      .expect(201);
    expect(reg.body.user).toEqual({
      id: '1',
      username: 'mia',
      displayName: 'Мия',
      role: 'user',
    });
    expect(reg.body.token).toEqual(expect.any(String));

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'mia', password: 'secret1' })
      .expect(200);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200)
      .expect({ id: '1', username: 'mia', displayName: 'Мия', role: 'user' });
  });

  it('rejects a taken username, a wrong password and a missing token', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'mia', displayName: 'X', password: 'secret1' })
      .expect(409);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'mia', password: 'nope' })
      .expect(401);
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('validates the body', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'a', displayName: '', password: '1' })
      .expect(400);
    expect(JSON.stringify(res.body)).toContain('at least 3');
  });
});
