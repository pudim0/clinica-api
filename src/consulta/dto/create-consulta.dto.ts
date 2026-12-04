import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  IsBoolean,
} from 'class-validator';

export class CreateConsultaDto {
  @IsString()
  @IsNotEmpty()
  codigoAtendimento: string;

  @IsMongoId()
  paciente: string;

  @IsMongoId()
  medico: string;

  @IsNumber()
  @Min(0)
  valorBaseConsulta: number;

  @IsOptional()
  @IsEnum(['Agendada', 'Realizada', 'Cancelada'])
  status?: string;

  @IsOptional()
  @IsBoolean()
  erroCadastro?: boolean;
}
