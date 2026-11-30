import { jest } from '@jest/globals';
import request from 'supertest';

import { prisma } from '@infrastructure/database/prisma/client.js';
import { app } from '@main/app.js';

describe('healthcheck da API', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('confirma que a API e o banco de dados estao saudaveis', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'healthy',
        database: 'connected',
        uptime: expect.any(Number),
        timestamp: expect.any(String),
      }),
    );
  });

  it('indica indisponibilidade quando a consulta ao banco falha', async () => {
    const queryRawSpy = jest
      .spyOn(prisma, '$queryRaw')
      .mockRejectedValueOnce(new Error('Database offline'));

    const response = await request(app).get('/health').expect(503);

    expect(queryRawSpy).toHaveBeenCalledTimes(1);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'unhealthy',
        database: 'disconnected',
        timestamp: expect.any(String),
      }),
    );
  });
});
