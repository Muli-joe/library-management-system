import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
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

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAllForAdmin() {
    return this.service.findAll();
  }

  @Patch(':id/cancel')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.service.cancel(id);
  }
}
