import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Consulta, ConsultaDocument } from '../consulta/schemas/consulta.schema.js';
import { CreatePacienteDto } from './dto/create-paciente.dto.js';
import { FilterPacienteDto } from './dto/filter-paciente.dto.js';
import { UpdatePacienteDto } from './dto/update-paciente.dto.js';
import { Paciente, PacienteDocument } from './schemas/paciente.schema.js';

@Injectable()
export class PacienteService {
  private readonly logger = new Logger(PacienteService.name);

  constructor(
    @InjectModel(Paciente.name)
    private readonly pacienteModel: Model<PacienteDocument>,
    @InjectModel(Consulta.name)
    private readonly consultaModel: Model<ConsultaDocument>,
  ) {}

  async create(dto: CreatePacienteDto) {
    try {
      return await this.pacienteModel.create(dto);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        this.logger.warn('Tentativa de cadastrar CPF duplicado');
        throw new ConflictException('CPF já cadastrado');
      }

      this.logger.error('Erro ao cadastrar paciente', error);
      throw error;
    }
  }

  async findAll(dto: FilterPacienteDto) {
    const { convenio, nome, page = 1, limit = 10 } = dto;
    const filter: Record<string, unknown> = { ativo: true };

    if (convenio) {
      filter.convenio = convenio;
    }

    if (nome) {
      filter.nome = { $regex: nome, $options: 'i' };
    }

    return this.pacienteModel
      .find(filter)
      .select('-__v')
      .sort({ nome: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findOne(id: string) {
    const paciente = await this.pacienteModel.findById(id).select('-__v');

    if (!paciente) {
      throw new NotFoundException('Paciente não encontrado');
    }

    return paciente;
  }

  async update(id: string, dto: UpdatePacienteDto) {
    const paciente = await this.pacienteModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true, runValidators: true },
    );

    if (!paciente) {
      throw new NotFoundException('Paciente não encontrado');
    }

    return paciente;
  }

  async reativar(id: string) {
    const paciente = await this.pacienteModel.findByIdAndUpdate(
      id,
      { $set: { ativo: true, deletedAt: null } },
      { new: true, runValidators: true },
    );

    if (!paciente) {
      throw new NotFoundException('Paciente não encontrado');
    }

    return paciente;
  }

  async remove(id: string) {
    const paciente = await this.pacienteModel.findById(id);

    if (!paciente) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const consultaAgendada = await this.consultaModel.findOne({
      pacienteId: id,
      status: 'Agendada',
    });

    if (consultaAgendada) {
      throw new BadRequestException(
        'Não é possível remover o paciente, pois ele possui consultas agendadas',
      );
    }

    await this.pacienteModel.findByIdAndUpdate(
      id,
      { $set: { ativo: false, deletedAt: new Date() } },
      { new: true, runValidators: true },
    );
  }
}
