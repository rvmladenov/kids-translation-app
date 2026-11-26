import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsersService } from '../users/users.service.js';
import { Setting } from './setting.schema.js';
import { SettingsController } from './settings.controller.js';
import { SettingsService } from './settings.service.js';

/** In-memory stand-in for the Setting model (only what SettingsService uses). */
function fakeSettingModel() {
  const docs = new Map<string, { key: string; timeLimitMinutes?: number }>();
  const exec = <T>(v: T) => ({ exec: () => Promise.resolve(v) });
  return {
    findOne: (q: { key: string }) => ({
      lean: () => exec(docs.get(q.key) ?? null),
    }),
    updateOne: (
      q: { key: string },
      u: { $set: { timeLimitMinutes: number } },
    ) => {
      docs.set(q.key, { ...(docs.get(q.key) ?? { key: q.key }), ...u.$set });
      return exec({});
    },
  };
}

const users = {
  '1': { id: '1', role: 'admin' },
  '2': { id: '2', role: 'user' },
} as const;

describe('Exam settings', () => {
  let app: INestApplication;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'test-secret' })],
      controllers: [SettingsController],
      providers: [
        SettingsService,
        AuthGuard,
        RolesGuard,
        {
          provide: UsersService,
          useValue: {
            findById: (id: '1' | '2') => Promise.resolve(users[id] ?? null),
          },
        },
        { provide: getModelToken(Setting.name), useValue: fakeSettingModel() },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
    const jwt = app.get(JwtService);
    adminToken = await jwt.signAsync({
      sub: '1',
      username: 'admin',
      role: 'admin',
    });
    userToken = await jwt.signAsync({
      sub: '2',
      username: 'kid',
      role: 'user',
    });
  });

  afterAll(() => app.close());

  it('defaults to a 5 minute limit', async () => {
    await request(app.getHttpServer())
      .get('/settings/exam')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200)
      .expect({ timeLimitMinutes: 5 });
  });

  it('lets only admins change it', async () => {
    await request(app.getHttpServer())
      .put('/settings/exam')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ timeLimitMinutes: 1 })
      .expect(403);

    await request(app.getHttpServer())
      .put('/settings/exam')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ timeLimitMinutes: 10 })
      .expect(200)
      .expect({ timeLimitMinutes: 10 });

    await request(app.getHttpServer())
      .get('/settings/exam')
      .set('Authorization', `Bearer ${userToken}`)
      .expect({ timeLimitMinutes: 10 });
  });

  it('accepts 0 (no limit) and rejects bad values', async () => {
    const put = (body: unknown) =>
      request(app.getHttpServer())
        .put('/settings/exam')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(body as object);
    await put({ timeLimitMinutes: 0 }).expect(200);
    await put({ timeLimitMinutes: -1 }).expect(400);
    await put({ timeLimitMinutes: 2.5 }).expect(400);
    await put({ timeLimitMinutes: 500 }).expect(400);
  });

  it('needs a login to read it', async () => {
    await request(app.getHttpServer()).get('/settings/exam').expect(401);
  });
});
