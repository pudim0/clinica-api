import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Paciente,
  PacienteDocument,
} from '../paciente/schemas/paciente.schema.js';
import { CreateConsultaDto } from './dto/create-consulta.dto.js';
import { CreateProcedimentoDto } from './dto/create-procedimento.dto.js';
import { FilterConsultaDto } from './dto/filter-consulta.dto.js';
import { UpdateConsultaDto } from './dto/update-consulta.dto.js';
import { Consulta, ConsultaDocument } from './schemas/consulta.schema.js';

@Injectable()
export class ConsultaService {
  private readonly logger = new Logger(ConsultaService.name);

  constructor(
    @InjectModel(Consulta.name)
    private readonly consultaModel: Model<ConsultaDocument>,
    @InjectModel(Paciente.name)
    private readonly pacienteModel: Model<PacienteDocument>,
  ) {}

  async create(dto: CreateConsultaDto) {
    try {
      return await this.consultaModel.create(dto);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        this.logger.warn(
          'Tentativa de cadastrar código de atendimento duplicado',
        );
        throw new ConflictException('Código de atendimento já cadastrado');
      }

      this.logger.error('Erro ao cadastrar consulta', error);
      throw error;
    }
  }

  async findAll(dto: FilterConsultaDto) {
    const { status, minValor, maxValor, page = 1, limit = 10 } = dto;
    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    if (minValor !== undefined || maxValor !== undefined) {
      const valorCobrado: Record<string, number> = {};

      if (minValor !== undefined) {
        valorCobrado.$gte = minValor;
      }

      if (maxValor !== undefined) {
        valorCobrado.$lte = maxValor;
      }

      filter.valorCobrado = valorCobrado;
    }

    return this.consultaModel
      .find(filter)
      .select('-__v')
      .sort({ codigoAtendimento: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findOne(id: string) {
    const consulta = await this.consultaModel.findById(id).select('-__v');

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    return consulta;
  }

  async update(id: string, dto: UpdateConsultaDto) {
    if (dto.status !== undefined) {
      throw new BadRequestException(
        'Use as rotas de finalizar ou cancelar para alterar o status da consulta',
      );
    }

    const consulta = await this.consultaModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true, runValidators: true },
    );

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    return consulta;
  }

  async finalizar(id: string, observacoesMedicas?: string) {
    const consulta = await this.consultaModel.findById(id);

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    if (consulta.status !== 'Agendada') {
      throw new BadRequestException(
        'Apenas consultas agendadas podem ser finalizadas',
      );
    }

    const paciente = await this.pacienteModel.findById(consulta.paciente);
    if (!paciente) {
      throw new BadRequestException(
        'A consulta referencia um paciente inexistente',
      );
    }

    const consultaAtualizada = await this.consultaModel.findOneAndUpdate(
      { _id: id, status: 'Agendada' },
      {
        $set: {
          status: 'Realizada',
          observacoesMedicas,
        },
      },
      { new: true, runValidators: true },
    );

    if (!consultaAtualizada) {
      throw new BadRequestException(
        'A consulta não está mais agendada para finalização',
      );
    }

    await this.pacienteModel.findByIdAndUpdate(consulta.paciente, {
      $inc: { totalConsultasRealizadas: 1 },
    });

    return consultaAtualizada;
  }

  async cancelar(id: string) {
    const consulta = await this.consultaModel.findOneAndUpdate(
      { _id: id, status: 'Agendada' },
      { $set: { status: 'Cancelada' } },
      { new: true, runValidators: true },
    );

    if (consulta) {
      return consulta;
    }

    const existente = await this.consultaModel.findById(id);

    if (!existente) {
      throw new NotFoundException('Consulta não encontrada');
    }

    throw new BadRequestException(
      'Apenas consultas agendadas podem ser canceladas',
    );
  }

  async remove(id: string) {
    const consulta = await this.consultaModel.findById(id);

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    if (consulta.status !== 'Agendada' || consulta.erroCadastro !== true) {
      throw new BadRequestException(
        'A exclusão física só é permitida para consultas agendadas marcadas com erro de cadastro',
      );
    }

    await this.consultaModel.findByIdAndDelete(id);
  }
  async adicionarProcedimento(id: string, dto: CreateProcedimentoDto) {
    const consulta = await this.consultaModel.findById(id);

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    if (consulta.status !== 'Agendada') {
      throw new BadRequestException(
        'Só é possível adicionar procedimentos em consultas agendadas',
      );
    }

    const subtotal = (dto.quantidade ?? 1) * dto.valorUnitario;

    consulta.procedimentosExtras.push({
      descricao: dto.descricao,
      quantidade: dto.quantidade ?? 1,
      valorUnitario: dto.valorUnitario,
      subtotal,
    });

    await consulta.save();

    return this.findOne(id);
  }
  async buscarProntuario(id: string) {
    const consulta = await this.consultaModel
      .findById(id)
      .populate('paciente', 'nome cpf convenio totalConsultasRealizadas')
      .populate('medico', 'nome crm especialidade');

    if (!consulta) {
      throw new NotFoundException('Consulta não encontrada');
    }

    return consulta;
  }
}
