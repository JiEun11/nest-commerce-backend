# 🛍️ Imweb Payment System

> **NestJS 기반의 상품 재고 관리 및 결제 프로세스를 단순화한 결제 시스템**  
> 상품 관리, 쿠폰 적용, 주문 처리, JWT 인증을 포함한 API

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.0-red)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)

---

## 📋 목차

- [주요 기능](#-주요-기능)
- [기술 스택](#-기술-스택)
- [빠른 시작](#-빠른-시작)
- [API 문서](#-api-문서)
- [프로젝트 구조](#-프로젝트-구조)
- [테스트](#-테스트)
- [개발 가이드](#-개발-가이드)

---

## ✨ 주요 기능

### 🔐 인증 시스템

- JWT 기반 사용자 인증
- bcrypt를 이용한 안전한 비밀번호 해싱
- 회원가입 / 로그인 API

### 📦 상품 관리

- 상품 등록, 조회, 수정
- 카테고리별 분류 (전자제품, 의류, 홈인테리어)
- 실시간 재고 관리

### 🎟️ 쿠폰 시스템

- **정률 할인** (PERCENT): 주문 금액의 N% 할인
- **정액 할인** (FIXED): 고정 금액 할인
- 최소 주문 금액 설정
- 최대 할인 금액 제한
- 카테고리별 쿠폰 적용

### 🛒 주문 처리

- 주문 미리보기 (결제 전 금액 계산)
- 실제 주문 생성 및 결제
- 쿠폰 자동 적용 (정률 → 정액 순서)
- 트랜잭션 기반 안전한 재고 차감

---

## 🛠️ 기술 스택

| 분야                  | 기술                               |
| --------------------- | ---------------------------------- |
| **Backend**           | NestJS 11, TypeScript 5.7          |
| **Database**          | PostgreSQL 16, TypeORM 0.3         |
| **Cache**             | Redis 7                            |
| **Authentication**    | JWT, Passport, bcryptjs            |
| **API Documentation** | Swagger (OpenAPI 3.0)              |
| **Containerization**  | Docker, Docker Compose             |
| **Testing**           | Jest, Supertest                    |
| **Validation**        | class-validator, class-transformer |

---

## 🚀 빠른 시작

### 사전 요구사항

다음 소프트웨어가 설치되어 있어야 합니다:

- **Docker Desktop** ([설치 가이드](https://docs.docker.com/get-docker/))
- **Git**

> 💡 **Docker만 있으면 됩니다!**  
> PostgreSQL, Redis, Node.js를 로컬에 설치할 필요가 없습니다.

---

### 1️⃣ 프로젝트 클론

```bash
git clone https://github.com/JiEun11/imweb-payment-system.git
cd imweb-payment-system
```

---

### 2️⃣ Docker로 실행

```bash
# 컨테이너 빌드 및 실행
docker-compose up --build

# 또는 백그라운드 실행
docker-compose up -d --build
```

**자동으로 실행되는 것들:**

- ✅ PostgreSQL 16 데이터베이스 생성
- ✅ Redis 7 캐시 서버 실행
- ✅ NestJS API 서버 빌드 및 실행
- ✅ TypeORM으로 데이터베이스 스키마 자동 생성

**서버 준비 완료!** 🎉

- API 서버: http://localhost:3000/api
- Swagger 문서: http://localhost:3000/api/docs

---

### 3️⃣ 초기 데이터 생성

테스트를 위한 샘플 데이터를 생성합니다:

```bash
# Docker 컨테이너 내부에서 실행
docker-compose exec app npm run init-data
```

**생성되는 데이터:**

- 👥 **사용자 3명** (테스트유저1, 테스트유저2, 테스트유저3)
- 📦 **상품 10개** (카테고리별 분류)
- 🎟️ **쿠폰 6개** (사용자별 2개씩)

**테스트 계정:**

```
로그인 ID: testuser1
비밀번호: password1234

로그인 ID: testuser2
비밀번호: password1234

로그인 ID: testuser3
비밀번호: password1234
```

---

## 📖 API 문서

### Swagger UI로 API 테스트하기

1. 브라우저에서 http://localhost:3000/api/docs 접속
2. **인증이 필요한 API 사용 방법:**
   - `/api/auth/login`으로 로그인
   - 응답에서 `accessToken` 복사
   - 페이지 상단의 🔒 **Authorize** 버튼 클릭
   - `Bearer {token}` 형식으로 입력

### 주요 API 엔드포인트

#### 🔐 인증 (Auth)

```http
POST /api/auth/signup
POST /api/auth/login
```

**로그인 예시:**

```json
POST /api/auth/login
{
  "loginId": "testuser1",
  "password": "password1234"
}
```

---

#### 📦 상품 (Product)

```http
GET  /api/product           # 전체 상품 목록
GET  /api/product/:id       # 특정 상품 조회
POST /api/product           # 상품 등록 (관리자)
```

---

#### 🎟️ 쿠폰 (Coupon)

```http
GET  /api/coupon/my-coupons  # 내 쿠폰 조회 (인증 필요)
POST /api/coupon             # 쿠폰 생성 (관리자)
```

---

#### 🛒 주문 (Order)

```http
POST /api/order/preview      # 주문 미리보기 (인증 필요)
POST /api/order              # 주문 생성 (인증 필요)
```

**주문 미리보기 예시:**

```json
POST /api/order/preview
Authorization: Bearer {your-token}

{
  "orderItems": [
    {
      "productId": "550e8400-e29b-41d4-a716-446655440000",
      "quantity": 2
    }
  ],
  "couponIds": [
    "770e8400-e29b-41d4-a716-446655440002"
  ]
}
```

**응답:**

```json
{
  "success": true,
  "originalAmount": 2980000,
  "discountAmount": 298000,
  "finalAmount": 2682000
}
```

---

## 📁 프로젝트 구조

```
imweb-payment-system/
├── src/
│   ├── modules/
│   │   ├── auth/          # 인증 모듈 (JWT, 로그인, 회원가입)
│   │   ├── user/          # 사용자 관리
│   │   ├── product/       # 상품 관리
│   │   ├── coupon/        # 쿠폰 시스템
│   │   └── order/         # 주문 처리
│   ├── common/
│   │   └── guards/        # JWT 인증 가드
│   ├── app.module.ts      # 루트 모듈
│   └── main.ts            # 애플리케이션 진입점
├── init-data.ts           # 초기 데이터 생성 스크립트
├── docker-compose.yml     # Docker 설정
├── Dockerfile            # 앱 컨테이너 설정
└── README.md
```

---

## 🧪 테스트

### 유닛 테스트 실행

```bash
# 전체 테스트
npm test

# 특정 파일 테스트
npm test -- auth.service.spec.ts

# 커버리지 포함
npm run test:cov
```

### E2E 테스트

```bash
npm run test:e2e
```

---

## 💻 개발 가이드

### 로컬 개발 환경 (Docker 없이)

1. **의존성 설치:**

```bash
npm install
```

2. **PostgreSQL 및 Redis 설치 필요**

3. **환경변수 설정 (.env):**

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=imweb
DATABASE_PASSWORD=imweb123
DATABASE_NAME=imweb

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your-secret-key
```

4. **개발 서버 실행:**

```bash
npm run start:dev
```

---

### 데이터베이스 초기화

```bash
# 컨테이너 중지 및 볼륨 삭제
docker-compose down -v

# 새로 시작
docker-compose up --build

# 초기 데이터 생성
docker-compose exec app npm run init-data
```

---

### 유용한 명령어

```bash
# 로그 확인
docker-compose logs -f app

# 컨테이너 내부 접속
docker-compose exec app sh

# PostgreSQL 접속
docker-compose exec postgres psql -U imweb -d imweb

# Redis CLI 접속
docker-compose exec redis redis-cli
```

---

## 🔧 쿠폰 할인 로직

### 적용 순서

1. **정률 쿠폰 (PERCENT)** 먼저 적용 (할인율 높은 순)
2. **정액 쿠폰 (FIXED)** 나중에 적용 (할인 금액 높은 순)

### 할인 계산 예시

**주문 금액: 1,000,000원**

**보유 쿠폰:**

- 쿠폰 A: 10% 할인 (최대 50,000원)
- 쿠폰 B: 20,000원 할인

**계산 과정:**

1. 쿠폰 A 적용: 1,000,000 × 10% = 100,000원 → 최대 50,000원 제한 → **50,000원 할인**
2. 남은 금액: 950,000원
3. 쿠폰 B 적용: **20,000원 할인**
4. **최종 결제액: 930,000원**

---

## 🐛 문제 해결

### 포트 충돌 발생 시

```bash
# 포트 사용 확인
lsof -i :3000
lsof -i :5432
lsof -i :6379

# 프로세스 종료
kill -9 {PID}
```

### Docker 관련 문제

```bash
# Docker 리소스 정리
docker system prune -a

# 캐시 없이 재빌드
docker-compose build --no-cache
```

---

## 📞 문의

프로젝트 관련 문의사항은 이슈를 등록해주세요.
