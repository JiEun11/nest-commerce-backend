import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
  /** DB가 자동 생성하는 PK (uuid) */
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** 사용자가 로그인 시 입력하는 ID (loginId) */
  @Column({ name: 'login_id', unique: true })
  loginId!: string;

  /** 이메일 */
  @Column({ unique: true })
  email!: string;

  /** 사용자명 */
  @Column()
  name!: string;

  /** 비밀번호 (해시 저장 권장) */
  @Column()
  password!: string;
}
