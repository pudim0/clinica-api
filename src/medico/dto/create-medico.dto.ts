import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  IsEmail,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateMedicoDto {
  @IsString()
  @IsNotEmpty()
  crm: string;

  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsEnum(['Cardiologia', 'Ortopedia', 'Pediatria', 'Clínica Geral'])
  especialidade: string;

  @IsNumber()
  @Min(0)
  valorConsulta: number;
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha: string;
}
