import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PacienteDocument = HydratedDocument<Paciente>;

@Schema({ collection: 'pacientes', timestamps: true })
export class Paciente {
    @Prop({ 
        required: true,
        unique: true,
        trim: true
    })
    cpf: string;

    @Prop({
        required:true,
        trim: true,
    })
    nome: string;
    @Prop({
        required: true,
        min: 0,
    })
    idade: number;
    @Prop({
        enum:['Particular', 'Convênio', 'SUS', 'Outros'],
        default: 'Particular',
    })
    convenio: string;
    @Prop({
        default: true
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
}
export const PacienteSchema = SchemaFactory.createForClass(Paciente);