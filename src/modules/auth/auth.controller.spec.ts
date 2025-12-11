import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    signup: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('signup route should call authService.signup', async () => {
    const dto: SignupDto = {
      loginId: 'u1',
      email: 'a@b.com',
      name: 'u1',
      password: '1234',
    };
    mockAuthService.signup.mockResolvedValue({ id: 'u1', ...dto });
    const res = await controller.signup(dto);
    expect(mockAuthService.signup).toHaveBeenCalledWith(dto);
    expect(res.id).toBe('u1');
  });

  it('login route should validate and return token', async () => {
    const dto: LoginDto = { loginId: 'u1', password: '1234' };
    mockAuthService.validateUser.mockResolvedValue({
      id: 'u1',
      loginId: 'u1',
      email: 'a@b.com',
    });
    mockAuthService.login.mockResolvedValue({ accessToken: 'token-123' });

    const res = await controller.login(dto);
    expect(mockAuthService.validateUser).toHaveBeenCalledWith(
      dto.loginId,
      dto.password,
    );
    expect(mockAuthService.login).toHaveBeenCalled();
    expect(res).toEqual({ accessToken: 'token-123' });
  });
});
