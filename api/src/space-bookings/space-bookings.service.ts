import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class SpaceBookingsService extends BookingsService {
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}
