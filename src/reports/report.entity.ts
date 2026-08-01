import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'reports' })
export class ReportEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  submittedCategory!: string;

  @Column({ type: 'varchar', length: 255 })
  submittedLocation!: string;

  @Column({ type: 'text' })
  submittedDescription!: string;

  @Column({ type: 'varchar', length: 255 })
  imageName!: string;

  @Column({ type: 'varchar', length: 100 })
  imageMimeType!: string;

  @Column({ type: 'int' })
  imageSize!: number;

  @Column({ type: 'varchar', length: 255 })
  storageBucket!: string;

  @Column({ type: 'varchar', length: 1024 })
  storageKey!: string;

  @Column({ type: 'varchar', length: 2048 })
  storageUrl!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  storageEtag!: string | null;

  @Column({ type: 'int', nullable: true })
  incidentId!: number | null;

  @Column({ type: 'boolean' })
  detected!: boolean;

  @Column({ type: 'varchar', length: 255 })
  detectedLocation!: string;

  @Column({ type: 'varchar', length: 100 })
  detectedCategory!: string;

  @Column({ type: 'varchar', length: 100 })
  detectedSubcategory!: string;

  @Column({ type: 'text' })
  detectedDescription!: string;

  @Column({ type: 'varchar', length: 50 })
  detectedPriority!: string;

  @Column({ type: 'text' })
  detectedJustification!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
