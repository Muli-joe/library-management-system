import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingsService } from './bookings.service';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(@Req() req: { user: { id: number } }, @Body() dto: CreateBookingDto) {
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
