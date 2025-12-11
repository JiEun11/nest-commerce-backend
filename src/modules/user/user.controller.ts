import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

// Swagger에서 비밀번호 노출 방지용 Response DTO
class UserResponseDto {
  id: string;
  loginId: string;
  email: string;
  name: string;
}

class CreateUserRequestDto {
  loginId: string;
  email: string;
  name: string;
  password: string;
}

@ApiTags('User')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get()
  @ApiOperation({
    summary: '전체 사용자 조회 (개발/관리자용)',
    description: '등록된 모든 사용자를 조회합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    type: [UserResponseDto],
  })
  findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Post()
  @ApiOperation({
    summary: '사용자 생성',
    description: '새로운 사용자를 생성합니다.',
  })
  @ApiBody({ type: CreateUserRequestDto })
  @ApiResponse({
    status: 201,
    description: '사용자 생성 성공',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 데이터',
  })
  create(@Body() body: CreateUserRequestDto): Promise<User> {
    return this.userService.createUser(body);
  }

  @Post('test-user')
  @ApiOperation({
    summary: '테스트 사용자 자동 생성 (개발/테스트용)',
    description:
      '랜덤 정보로 테스트 사용자를 생성합니다. 실제 운영에서는 사용 금지.',
  })
  @ApiResponse({
    status: 201,
    description: '테스트 사용자 생성 성공',
    type: UserResponseDto,
  })
  createTestUser(): Promise<User> {
    return this.userService.createTestUser();
  }
}
