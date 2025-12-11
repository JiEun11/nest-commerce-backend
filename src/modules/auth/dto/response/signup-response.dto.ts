import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { User } from '../../../user/entities/user.entity';

export class SignupResponseDto {
  @ApiProperty({
    example: '97347c70-c818-471d-8641-a0bf836e70ed',
    description: '유저 UUID',
  })
  id: string;

  @ApiProperty({
    example: 'rok99',
    description: '로그인 ID',
  })
  loginId: string;

  @ApiProperty({
    example: 'rok99@gmail.com',
    description: '이메일',
  })
  email: string;

  @ApiProperty({
    example: 'test',
    description: '유저 이름',
  })
  name: string;

  @ApiHideProperty()
  password: string;

  constructor(user: User) {
    this.id = user.id;
    this.loginId = user.loginId;
    this.email = user.email;
    this.name = user.name;
    this.password = user.password;
  }
}
