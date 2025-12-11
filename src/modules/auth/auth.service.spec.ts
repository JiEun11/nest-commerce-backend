import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UserService, CreateUserDto } from '../user/user.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserService = {
    findByLoginId: jest.fn(),
    createUser: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: UserService, useValue: mockUserService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('validateUser should throw for invalid user', async () => {
    mockUserService.findByLoginId.mockResolvedValue(null);
    await expect(service.validateUser('noone', 'pw')).rejects.toBeTruthy();
  });

  it('validateUser should validate and return user (without password)', async () => {
    const password = '1234';
    const hashed = await bcrypt.hash(password, 10);

    const user = {
      id: 'user-1',
      loginId: 'user1',
      email: 'a@b.com',
      password: hashed,
      name: 'User1',
    };
    mockUserService.findByLoginId.mockResolvedValue(user);

    const result = await service.validateUser('user1', password);
    expect(result).toMatchObject({
      id: 'user-1',
      loginId: 'user1',
      email: 'a@b.com',
      name: 'User1',
    });
    // 비밀번호는 제거되었는지 확인
    expect((result as any).password).toBeUndefined();
  });

  it('login should return token', async () => {
    const minimalUser = { id: 'user-1', loginId: 'user1', email: 'a@b.com' };
    const res = await service.login(minimalUser);
    expect(res).toEqual({ accessToken: 'mock-token' });
  });

  it('signup should call userService.createUser', async () => {
    const dto: CreateUserDto = {
      loginId: 'u',
      email: 'a@b.com',
      name: 'u',
      password: '1234',
    };
    mockUserService.createUser.mockResolvedValue({
      id: 'u1',
      ...dto,
      password: 'hashed',
    });
    const r = await service.signup(dto);
    expect(mockUserService.createUser).toHaveBeenCalledWith(dto);
    expect(r.id).toBe('u1');
  });
});
