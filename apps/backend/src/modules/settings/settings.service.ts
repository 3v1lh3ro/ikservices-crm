import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SettingEntity } from './settings.entity';

export const MASTER_PASSWORD_KEY = 'master_password_hash';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SettingEntity)
    private readonly repo: Repository<SettingEntity>,
  ) {}

  async get(key: string): Promise<string | null> {
    const rec = await this.repo.findOne({ where: { key } });
    return rec?.value ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    const existing = await this.repo.findOne({ where: { key } });
    if (existing) {
      existing.value = value;
      await this.repo.save(existing);
    } else {
      await this.repo.save({ key, value });
    }
  }

  async exists(key: string): Promise<boolean> {
    const count = await this.repo.count({ where: { key } });
    return count > 0;
  }

  async delete(key: string): Promise<void> {
    await this.repo.delete({ key });
  }
}
