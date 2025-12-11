import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserService, CreateUserDto } from './user.service';
import { User } from './entities/user.entity';

describe('UserService', () => {
  let service: UserService;
  let repository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    repository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a user', async () => {
    const dto: CreateUserDto = {
      loginId: 'user01',
      email: 'test@example.com',
      name: 'Test User',
      password: '1234',
    };

    const mockUser: User = {
      id: 'uuid-1',
      ...dto,
      password: 'hashedPassword',
    };

    repository.create.mockReturnValue(mockUser as unknown as User);
    repository.save.mockResolvedValue(mockUser as unknown as User);

    const result = await service.createUser(dto);

    expect(repository.create).toHaveBeenCalledWith({
      ...dto,
      password: expect.any(String), // bcrypt hash 대응
    });
    expect(repository.save).toHaveBeenCalled();
    expect(result).toEqual(mockUser);
  });
});
