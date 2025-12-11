import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // NOTE: 모든 API는 /api prefix
  app.setGlobalPrefix('api');

  // Swagger 설정
  const config = new DocumentBuilder()
    .setTitle('Imweb Payment API')
    .setDescription('Imweb 결제/상품/쿠폰/주문 API 문서')
    .setVersion('1.0.0')
    .addBearerAuth() // JWT 인증 버튼 추가
    .build();

  const document = SwaggerModule.createDocument(app, config);
  document.tags = [
    { name: 'Auth', description: '인증/인가' },
    { name: 'User', description: '사용자' },
    { name: 'Product', description: '상품' },
    { name: 'Coupon', description: '쿠폰' },
    { name: 'Order', description: '주문/결제' },
  ];

  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
  console.log('🚀 Server running on http://localhost:3000');
}

bootstrap();
