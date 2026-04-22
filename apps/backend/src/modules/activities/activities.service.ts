import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityEntity } from './entities/activity.entity';
import { ActivityCommentEntity } from './entities/activity-comment.entity';
import { CreateActivityDto } from './dto/create-activity.dto';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(ActivityEntity)
    private readonly activitiesRepository: Repository<ActivityEntity>,
    @InjectRepository(ActivityCommentEntity)
    private readonly commentsRepository: Repository<ActivityCommentEntity>,
  ) {}

  async create(dto: CreateActivityDto): Promise<ActivityEntity> {
    const activity = this.activitiesRepository.create(dto);
    return this.activitiesRepository.save(activity);
  }

  async findAll(page = 1, limit = 20): Promise<{ data: ActivityEntity[]; total: number }> {
    const [data, total] = await this.activitiesRepository.findAndCount({
      relations: ['assignedTo', 'client', 'comments'],
      skip: (page - 1) * limit,
      take: limit,
      order: { dueDate: 'ASC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<ActivityEntity> {
    const activity = await this.activitiesRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'client', 'comments'],
    });
    if (!activity) throw new NotFoundException('Actividad no encontrada');
    return activity;
  }

  async update(id: string, data: Partial<ActivityEntity>): Promise<ActivityEntity> {
    await this.findById(id);
    await this.activitiesRepository.update(id, data);
    return this.findById(id);
  }

  async addComment(activityId: string, authorId: string, content: string): Promise<ActivityCommentEntity> {
    await this.findById(activityId);
    const comment = this.commentsRepository.create({ activityId, authorId, content });
    return this.commentsRepository.save(comment);
  }
}
