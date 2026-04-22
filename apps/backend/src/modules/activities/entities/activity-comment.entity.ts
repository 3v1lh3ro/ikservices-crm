import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ActivityEntity } from './activity.entity';

@Entity('activity_comments')
export class ActivityCommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  content: string;

  @Column()
  authorId: string;

  @ManyToOne(() => ActivityEntity, (activity) => activity.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'activityId' })
  activity: ActivityEntity;

  @Column()
  activityId: string;

  @CreateDateColumn()
  createdAt: Date;
}
