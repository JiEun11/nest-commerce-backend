import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'test1', description: '로그인 ID' })
  @IsString()
  loginId: string;

  @ApiProperty({ example: '1234', description: '비밀번호' })
  @IsString()
  password: string;
}
