import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaymentStatus, SessionMode, SessionStatus } from '@prisma/client';

export class AttemptDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(5, { each: true })
  answers: number[];
}
export class LessonDto {
  @IsUUID() chapterId: string;
  @IsString() @MinLength(3) @MaxLength(150) title: string;
  @IsString() @MinLength(3) @MaxLength(500) description: string;
  @IsString() @MinLength(10) @MaxLength(50000) contentMd: string;
  @IsInt() @Min(1) @Max(180) durationMinutes: number;
  @IsBoolean() isPublished: boolean;
}
export class QuestionDto {
  @IsString() @MinLength(3) @MaxLength(2000) prompt: string;
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  options: string[];
  @IsInt() @Min(0) @Max(5) correctIndex: number;
  @IsString() @MinLength(3) @MaxLength(5000) explanation: string;
}
export class QuizDto {
  @IsUUID() chapterId: string;
  @IsString() @MinLength(3) @MaxLength(150) title: string;
  @IsString() @MinLength(3) @MaxLength(500) description: string;
  @IsInt() @Min(1) @Max(180) durationMinutes: number;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  questions: QuestionDto[];
}
export class CreateSessionDto {
  @IsUUID() studentId: string;
  @IsString() @MinLength(3) @MaxLength(150) title: string;
  @IsString() @MinLength(2) @MaxLength(100) subject: string;
  @IsDateString() scheduledAt: string;
  @IsInt() @Min(15) @Max(240) durationMinutes: number;
  @IsEnum(SessionMode) mode: SessionMode;
  @IsInt() @Min(0) @Max(10000000) priceRupiah: number;
}
export class UpdateSessionDto {
  @IsOptional() @IsEnum(SessionStatus) status?: SessionStatus;
  @IsOptional() @IsEnum(PaymentStatus) paymentStatus?: PaymentStatus;
  @IsOptional() @IsString() @MaxLength(5000) studentNotes?: string;
  @IsOptional() @IsString() @MaxLength(5000) tutorNotes?: string;
}
export class ReportDto {
  @IsUUID() studentId: string;
  @IsInt() @Min(1) @Max(90) days: number;
}
export class EnrollmentDto {
  @IsArray()
  @ArrayMaxSize(20)
  @IsUUID('4', { each: true })
  subjectIds: string[];
}
export class ProfileDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsString() @MinLength(2) @MaxLength(100) gradeLabel: string;
}
export class StudentDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsEmail() @MaxLength(254) email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @IsString() @MinLength(2) @MaxLength(100) gradeLabel: string;
}
