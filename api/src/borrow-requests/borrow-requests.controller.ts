import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(@Req() req: { user: { id: number } }, @Body() dto: CreateBorrowRequestDto) {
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

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}
