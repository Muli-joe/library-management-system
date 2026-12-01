import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpaceBookingDto } from './dto/create-space-booking.dto';

@Injectable()
export class SpaceBookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateSpaceBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new BadRequestException('Invalid booking time');
    }
    if (endTime <= startTime) throw new BadRequestException('End time must be after start time');
    if (startTime < new Date()) throw new BadRequestException('Booking time cannot be in the past');

    const conflicting = await this.prisma.spaceBooking.findFirst({
      where: {
        space: dto.space,
        status: 'CONFIRMED',
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
    if (conflicting) throw new ConflictException('This space is already booked for the selected time');

    return this.prisma.spaceBooking.create({
      data: { userId, space: dto.space, startTime, endTime },
    });
  }

  findForUser(userId: number) {
    return this.prisma.spaceBooking.findMany({
      where: { userId },
      orderBy: { startTime: 'asc' },
    });
  }
}
