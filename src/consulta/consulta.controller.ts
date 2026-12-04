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

import { ConsultaService } from './consulta.service.js';
import { CreateConsultaDto } from './dto/create-consulta.dto.js';
import { FilterConsultaDto } from './dto/filter-consulta.dto.js';
import { UpdateConsultaDto } from './dto/update-consulta.dto.js';
import { FinalizarConsultaDto } from './dto/finalizar-consulta.dto.js';
import { CreateProcedimentoDto } from './dto/create-procedimento.dto.js';

@Controller('consultas')
export class ConsultaController {
  constructor(private readonly consultaService: ConsultaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateConsultaDto) {
    return this.consultaService.create(dto);
  }

  @Get()
  async findAll(@Query() dto: FilterConsultaDto) {
    return this.consultaService.findAll(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.consultaService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateConsultaDto) {
    return this.consultaService.update(id, dto);
  }

  @Patch(':id/finalizar')
  async finalizar(@Param('id') id: string, @Body() dto: FinalizarConsultaDto) {
    return this.consultaService.finalizar(id, dto.observacoesMedicas);
  }

  @Patch(':id/cancelar')
  async cancelar(@Param('id') id: string) {
    return this.consultaService.cancelar(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.consultaService.remove(id);
  }
  @Post(':id/procedimentos')
  adicionarProcedimento(
    @Param('id') id: string,
    @Body() dto: CreateProcedimentoDto,
  ) {
    return this.consultaService.adicionarProcedimento(id, dto);
  }
  @Get(':id/prontuario')
  buscarProntuario(@Param('id') id: string) {
    return this.consultaService.buscarProntuario(id);
  }
}
