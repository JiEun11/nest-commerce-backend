import { IsString, MinLength, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SignupDto {
  @ApiProperty({
    description: '로그인 ID',
    example: 'testuser1',
    minLength: 4,
  })
  @IsString()
  @MinLength(4, { message: '로그인 ID는 최소 4자 이상이어야 합니다' })
  loginId: string;

  @ApiProperty({
    description: '이메일',
    example: 'testuser1@example.com',
  })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다' })
  email: string;

  @ApiProperty({
    description: '사용자 이름',
    example: '테스트유저1',
  })
  @IsString()
  @MinLength(2, { message: '이름은 최소 2자 이상이어야 합니다' })
  name: string;

  @ApiProperty({
    description: '비밀번호',
    example: 'password1234',
    minLength: 4,
  })
  @IsString()
  @MinLength(4, { message: '비밀번호는 최소 4자 이상이어야 합니다' })
  password: string;
}
