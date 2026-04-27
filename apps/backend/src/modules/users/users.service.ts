import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async create(dto: CreateUserDto): Promise<UserEntity> {
    const existing = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('El email ya esta registrado');
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepository.create({ ...dto, password: hashedPassword });
    return this.usersRepository.save(user);
  }

  async findAll(): Promise<UserEntity[]> {
    return this.usersRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<UserEntity> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserEntity> {
    await this.findById(id);
    const data: Partial<UserEntity> = { ...dto };
    if (dto.password) data.password = await bcrypt.hash(dto.password, 10);
    await this.usersRepository.update(id, data);
    return this.findById(id);
  }

  async toggleActive(id: string, requesterId: string): Promise<UserEntity> {
    if (id === requesterId) throw new ForbiddenException('No puedes desactivarte a ti mismo');
    const user = await this.findById(id);
    await this.usersRepository.update(id, { isActive: !user.isActive });
    return this.findById(id);
  }

  async remove(id: string, requesterId: string): Promise<void> {
    if (id === requesterId) throw new ForbiddenException('No puedes eliminarte a ti mismo');
    await this.findById(id);
    await this.usersRepository.delete(id);
  }

  async changePassword(id: string, newPassword: string): Promise<void> {
    const hashed = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.update(id, { password: hashed });
  }

  async setAvatar(id: string, avatarPath: string | null): Promise<UserEntity> {
    await this.findById(id);
    await this.usersRepository.update(id, { avatar: avatarPath });
    return this.findById(id);
  }
}
