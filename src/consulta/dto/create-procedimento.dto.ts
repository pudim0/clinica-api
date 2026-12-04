import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateProcedimentoDto {
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantidade?: number;

  @IsNumber()
  @Min(0)
  valorUnitario: number;
}
