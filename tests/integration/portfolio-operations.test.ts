import request from 'supertest';

import { prisma } from '@infrastructure/database/prisma/client.js';
import { resetRateLimiters } from '@infrastructure/http/middlewares/rateLimiters.js';
import { app } from '@main/app.js';
import { resetDatabase } from '@tests/helpers/resetDatabase.js';

type InvestorCredentials = {
  name: string;
  email: string;
  password: string;
};

async function registerAndAuthenticate(credentials: InvestorCredentials) {
  const createResponse = await request(app).post('/api/v1/investors').send(credentials).expect(201);
  const loginResponse = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: credentials.email, password: credentials.password })
    .expect(200);

  return {
    investorId: createResponse.body.id as string,
    accessToken: loginResponse.body.accessToken as string,
  };
}

describe('operacoes protegidas de carteira', () => {
  beforeEach(async () => {
    await resetDatabase();
    await resetRateLimiters();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('adiciona, lista e remove um ativo da propria carteira', async () => {
    const investor = await registerAndAuthenticate({
      name: 'Samuel Detone',
      email: 'samuel@example.com',
      password: 'senha-segura',
    });

    const addResponse = await request(app)
      .post(`/api/v1/investors/${investor.investorId}/holdings`)
      .set('Authorization', `Bearer ${investor.accessToken}`)
      .send({ ticker: 'MCHI', quantity: 2 })
      .expect(201);

    const holdingId = addResponse.body.id as string;

    await request(app)
      .get(`/api/v1/investors/${investor.investorId}/portfolio`)
      .set('Authorization', `Bearer ${investor.accessToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual([
          expect.objectContaining({
            id: holdingId,
            investorId: investor.investorId,
            assetTicker: 'MCHI',
            quantity: 2,
            active: true,
          }),
        ]);
      });

    await request(app)
      .delete(`/api/v1/investors/${investor.investorId}/holdings/${holdingId}`)
      .set('Authorization', `Bearer ${investor.accessToken}`)
      .expect(204);

    await request(app)
      .get(`/api/v1/investors/${investor.investorId}/portfolio`)
      .set('Authorization', `Bearer ${investor.accessToken}`)
      .expect(200)
      .expect([]);

    await expect(prisma.holding.findUnique({ where: { id: holdingId } })).resolves.toEqual(
      expect.objectContaining({ active: false }),
    );
  });

  it('bloqueia investidor USER ao remover ativo da carteira de outra pessoa', async () => {
    const owner = await registerAndAuthenticate({
      name: 'Dono da Carteira',
      email: 'owner@example.com',
      password: 'senha-segura',
    });
    const otherInvestor = await registerAndAuthenticate({
      name: 'Outro Investidor',
      email: 'other@example.com',
      password: 'senha-segura',
    });
    const addResponse = await request(app)
      .post(`/api/v1/investors/${owner.investorId}/holdings`)
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ ticker: 'MCHI', quantity: 1 })
      .expect(201);

    const response = await request(app)
      .delete(`/api/v1/investors/${owner.investorId}/holdings/${addResponse.body.id as string}`)
      .set('Authorization', `Bearer ${otherInvestor.accessToken}`)
      .expect(403);

    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'error',
        statusCode: 403,
      }),
    );
  });
});
