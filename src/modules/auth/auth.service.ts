import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService, CreateUserDto } from '../user/user.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) { }

  /**
   * 로그인 시 인증 체크
   * - loginId로 유저를 찾고 bcrypt 비교
   */
  async validateUser(loginId: string, password: string) {
    const user = await this.userService.findByLoginId(loginId);
    if (!user) {
      throw new UnauthorizedException('존재하지 않는 사용자입니다.');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('비밀번호가 올바르지 않습니다.');
    }

    // 비밀번호 제거
    const { password: _removedPassword, ...safeUser } = user;

    return safeUser;
  }

  /**
   * 로그인 성공 시 토큰 발급
   */
  async login(user: any) {
    const payload = {
      sub: user.id,
      loginId: user.loginId,
      email: user.email,
    };

    return {
      accessToken: this.jwtService.sign(payload),
    };
  }

  /**
   * 회원가입
   * - UserService.createUser가 비밀번호 해시를 담당 (중복 체크 등은 UserService에서 처리)
   */
  async signup(dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }
}
