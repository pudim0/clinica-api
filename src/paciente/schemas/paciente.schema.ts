import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import * as bcrypt from 'bcrypt';

export type PacienteDocument = HydratedDocument<Paciente>;

@Schema({ collection: 'pacientes', timestamps: true })
export class Paciente {
  @Prop({
    required: true,
    unique: true,
    trim: true,
  })
  cpf: string;

  @Prop({
    required: true,
    trim: true,
  })
  nome: string;
  @Prop({
    required: true,
    min: 0,
  })
  idade: number;
  @Prop({
    enum: ['Particular', 'Convênio', 'SUS', 'Outros'],
    default: 'Particular',
  })
  convenio: string;
  @Prop({
    default: true,
  })
  ativo: boolean;
  @Prop({
    default: 0,
    min: 0,
  })
  totalConsultasRealizadas: number;

  @Prop({
    default: null,
  })
  deletedAt: Date;
  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({
    required: true,
    trim: true,
  })
  senha: string;
}
export const PacienteSchema = SchemaFactory.createForClass(Paciente);

PacienteSchema.pre('save', async function (next) {
    if (!this.isModified('senha')) return;

    const salt = await bcrypt.genSalt(10);
    this.senha = await bcrypt.hash(this.senha, salt);
})