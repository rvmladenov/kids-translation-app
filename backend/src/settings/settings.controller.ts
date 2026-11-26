import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { SettingsService } from './settings.service.js';

export const examSettingsSchema = z
  .object({
    timeLimitMinutes: z.number().int().min(0).max(120),
  })
  .strict();
type ExamSettingsDto = z.infer<typeof examSettingsSchema>;

/** Exam settings: any logged-in user can read them, only admins can change them. */
@UseGuards(AuthGuard)
@Controller('settings/exam')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  get() {
    return this.settings.exam();
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Put()
  update(@Body({ schema: examSettingsSchema }) dto: ExamSettingsDto) {
    return this.settings.updateExam(dto);
  }
}
