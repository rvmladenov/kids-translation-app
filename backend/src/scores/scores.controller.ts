import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { type CreateScoreDto, createScoreSchema } from './scores.schemas.js';
import { ScoresService } from './scores.service.js';

@UseGuards(AuthGuard)
@Controller('scores')
export class ScoresController {
  constructor(private readonly scores: ScoresService) {}

  /** Save the result of one game. Returns the saved score and the updated progress. */
  @Post()
  create(
    @UserId() userId: string,
    @Body({ schema: createScoreSchema }) dto: CreateScoreDto,
  ) {
    return this.scores.create(userId, dto);
  }

  /** Latest 20 games of the logged-in user. */
  @Get('me')
  history(@UserId() userId: string) {
    return this.scores.history(userId);
  }

  /** Stars, streak, learned words, daily goal and this week's activity. */
  @Get('me/progress')
  progress(@UserId() userId: string) {
    return this.scores.progress(userId);
  }
}
