import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

@Schema()
export class ProcedimentoExtra {
  @Prop({ required: true, trim: true })
  descricao: string;

  @Prop({ type: Number, min: 1, default: 1 })
  quantidade: number;

  @Prop({ type: Number, required: true, min: 0 })
  valorUnitario: number;

  @Prop({ type: Number, default: 0 })
  subtotal: number;
}

export const ProcedimentoExtraSchema =
  SchemaFactory.createForClass(ProcedimentoExtra);

export type ConsultaDocument = HydratedDocument<Consulta>;

@Schema({ collection: 'consultas', timestamps: true })
export class Consulta {
  @Prop({ required: true, unique: true })
  codigoAtendimento: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paciente',
    required: true,
  })
  paciente: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medico',
    required: true,
  })
  medico: mongoose.Types.ObjectId;

  @Prop({
    enum: ['Agendada', 'Realizada', 'Cancelada'],
    default: 'Agendada',
  })
  status: string;

  @Prop({ trim: true })
  observacoesMedicas: string;

  @Prop({ default: null })
  deletedAt: Date;

  @Prop({ default: false })
  erroCadastro: boolean;

  @Prop({ required: true, min: 0 })
  valorBaseConsulta: number;

  @Prop({ type: Number, default: 0 })
  valorTotal: number;

  @Prop({
    type: [ProcedimentoExtraSchema],
    default: [],
  })
  procedimentosExtras: ProcedimentoExtra[];
}

export const ConsultaSchema = SchemaFactory.createForClass(Consulta);

ConsultaSchema.pre('save', function () {
  const totalProcedimentos = this.procedimentosExtras.reduce(
    (acumulador, procedimento) => {
      return acumulador + procedimento.subtotal;
    },
    0,
  );

  this.valorTotal = this.valorBaseConsulta + totalProcedimentos;
});
