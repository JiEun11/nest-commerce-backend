import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcryptjs';

export interface CreateUserDto {
  loginId: string;
  email: string;
  name: string;
  password: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }

  /** 전체 사용자 조회 */
  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  /** 로그인용 조회 */
  async findByLoginId(loginId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { loginId } });
  }

  /** 회원가입용 메서드 */
  async createUser(dto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      loginId: dto.loginId,
      email: dto.email,
      name: dto.name,
      password: hashedPassword,
    });
    return this.userRepository.save(user);
  }

  /** 테스트용 임시 사용자 생성 */
  async createTestUser(): Promise<User> {
    const testPassword = await bcrypt.hash('1234', 10);
    const user = this.userRepository.create({
      loginId: 'test-user',
      email: 'test@example.com',
      name: '테스트유저',
      password: testPassword,
    });
    return this.userRepository.save(user);
  }
}
