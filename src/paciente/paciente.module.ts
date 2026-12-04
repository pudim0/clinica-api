import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PacienteController } from './paciente.controller.js';
import { PacienteService } from './paciente.service.js';
import { Paciente, PacienteSchema } from './schemas/paciente.schema.js';
import {
  Consulta,
  ConsultaSchema,
} from '../consulta/schemas/consulta.schema.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Paciente.name,
        schema: PacienteSchema,
      },
      {
        name: Consulta.name,
        schema: ConsultaSchema,
      },
    ]),
  ],
  controllers: [PacienteController],
  providers: [PacienteService],
  exports: [MongooseModule],
})
export class PacienteModule {}
