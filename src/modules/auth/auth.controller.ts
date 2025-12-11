import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { LoginResponseDto } from './dto/response/login-response.dto';
import { SignupResponseDto } from './dto/response/signup-response.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @ApiOperation({
    summary: '회원가입',
    description:
      '신규 사용자를 생성합니다. 비밀번호는 bcrypt로 해싱되어 저장됩니다.',
  })
  @ApiBody({ type: SignupDto })
  @ApiResponse({
    status: 201,
    description: '회원가입 성공',
    type: SignupResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: '이미 존재하는 아이디 또는 이메일',
  })
  @Post('signup')
  async signup(@Body() dto: SignupDto) {
    const user = await this.authService.signup(dto);
    return new SignupResponseDto(user);
  }

  @ApiOperation({
    summary: '로그인',
    description:
      'JWT Access Token을 발급받습니다. 발급받은 토큰은 Authorization 헤더에 "Bearer {token}" 형식으로 포함하여 사용하세요.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: '로그인 성공',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: '아이디 또는 비밀번호가 일치하지 않음',
  })
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.authService.validateUser(dto.loginId, dto.password);
    const token = await this.authService.login(user);

    return new LoginResponseDto(token);
  }
}
