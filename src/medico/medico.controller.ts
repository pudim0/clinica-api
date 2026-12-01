import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Patch,
  Delete,
} from '@nestjs/common';

import { MedicoService } from './medico.service.js';
import { CreateMedicoDto } from './dto/create-medico.dto.js';
import { FilterMedicoDto } from './dto/filter-medico.dto.js';
import { UpdateMedicoDto } from './dto/update-medico.dto.js';

@Controller('medicos')
export class MedicoController {
  constructor(
    private readonly medicoService: MedicoService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateMedicoDto) {
    return this.medicoService.create(dto);
  }

  @Get()
  async findAll(@Query() dto: FilterMedicoDto) {
    return this.medicoService.findAll(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.medicoService.findOne(id);
  }
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateMedicoDto) {
    return this.medicoService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.medicoService.remove(id);
  }
}