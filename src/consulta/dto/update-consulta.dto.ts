import { PartialType } from '@nestjs/mapped-types';
import { CreateConsultaDto } from './create-consulta.dto.js';
import { IsOptional, IsString } from 'class-validator';

export class UpdateConsultaDto extends PartialType(
  CreateConsultaDto,
) {
  @IsOptional()
  @IsString()
  observacoesMedicas?: string;
}