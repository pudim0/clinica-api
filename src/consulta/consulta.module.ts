import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ConsultaController } from './consulta.controller.js';
import { ConsultaService } from './consulta.service.js';
import {
  Consulta,
  ConsultaSchema
} from './schemas/consulta.schema.js';
import { Paciente, PacienteSchema } from '../paciente/schemas/paciente.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Consulta.name,
        schema: ConsultaSchema,
      },
      {
        name: Paciente.name,
        schema: PacienteSchema,
      },
    ]),
  ],
  controllers: [ConsultaController],
  providers: [ConsultaService],
})
export class ConsultaModule {}