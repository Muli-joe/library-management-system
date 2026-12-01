import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSpaceBookingDto } from './dto/create-space-booking.dto';
import { SpaceBookingsService } from './space-bookings.service';

@Controller('space-bookings')
@UseGuards(JwtAuthGuard)
export class SpaceBookingsController {
  constructor(private readonly service: SpaceBookingsService) {}

  @Post()
  create(@Req() req: { user: { id: number } }, @Body() dto: CreateSpaceBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: { user: { id: number } }) {
    return this.service.findForUser(req.user.id);
  }
}
