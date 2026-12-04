import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { MedicoController } from './medico.controller.js';
import { MedicoService } from './medico.service.js';
import { Medico, MedicoSchema } from './schemas/medico.schema.js';

import {
  Consulta,
  ConsultaSchema,
} from '../consulta/schemas/consulta.schema.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Medico.name,
        schema: MedicoSchema,
      },
      {
        name: Consulta.name,
        schema: ConsultaSchema,
      },
    ]),
  ],
  controllers: [MedicoController],
  providers: [MedicoService],
  exports: [MongooseModule],
})
export class MedicoModule {}
