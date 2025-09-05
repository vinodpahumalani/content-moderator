import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// Type for validation error response
interface ValidationErrorResponse {
  message: string | string[];
  error: string;
  statusCode: number;
}

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Enable validation pipes like in main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/content/analyze (POST)', () => {
    it('should accept valid text', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({ text: 'This is valid content to analyze' })
        .expect(200);
    });

    it('should reject empty text', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({ text: '' })
        .expect(400)
        .expect((res) => {
          const body = res.body as ValidationErrorResponse;
          expect(body.message).toContain('Text is required');
        });
    });

    it('should reject whitespace-only text', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({ text: '   ' })
        .expect(400)
        .expect((res) => {
          const body = res.body as ValidationErrorResponse;
          expect(body.message).toContain('Text must contain at least one word');
        });
    });

    it('should reject non-string text', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({ text: 123 })
        .expect(400)
        .expect((res) => {
          const body = res.body as ValidationErrorResponse;
          expect(body.message).toContain('Text must be a string');
        });
    });

    it('should reject missing text property', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({})
        .expect(400)
        .expect((res) => {
          const body = res.body as ValidationErrorResponse;
          expect(body.message).toContain('Text is required');
        });
    });

    it('should reject extra properties', () => {
      return request(app.getHttpServer())
        .post('/content/analyze')
        .send({
          text: 'Valid text',
          extraProperty: 'should be rejected',
        })
        .expect(400)
        .expect((res) => {
          const body = res.body as ValidationErrorResponse;
          expect(body.message).toContain(
            'property extraProperty should not exist',
          );
        });
    });
  });
});
