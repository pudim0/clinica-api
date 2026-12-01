import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { PacienteService } from './paciente.service.js';
import { Paciente } from './schemas/paciente.schema.js';
import { Consulta } from '../consulta/schemas/consulta.schema.js';

describe('PacienteService', () => {
  let service: PacienteService;
  let model: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findByIdAndUpdate: ReturnType<typeof vi.fn>;
  };
  let consultaModel: {
    findOne: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    model = {
      create: vi.fn(),
      find: vi.fn(),
      findById: vi.fn(),
      findByIdAndUpdate: vi.fn(),
    };
    consultaModel = {
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PacienteService,
        {
          provide: getModelToken(Paciente.name),
          useValue: model,
        },
        {
          provide: getModelToken(Consulta.name),
          useValue: consultaModel,
        },
      ],
    }).compile();

    service = module.get<PacienteService>(PacienteService);
  });

  it('creates a patient and returns the created document', async () => {
    const dto = { cpf: '12345678900', nome: 'Ana Silva', idade: 35 };
    const paciente = { _id: 'patient-id', ...dto };
    model.create.mockResolvedValue(paciente);

    await expect(service.create(dto)).resolves.toBe(paciente);
    expect(model.create).toHaveBeenCalledWith(dto);
  });

  it('converts duplicate CPF errors to a conflict exception', async () => {
    model.create.mockRejectedValue({ code: 11000 });

    await expect(
      service.create({ cpf: '12345678900' }),
    ).rejects.toThrow(new ConflictException('CPF já cadastrado'));
  });

  it('applies patient filters, sorting, and pagination', async () => {
    const pacientes = [{ _id: 'patient-id', nome: 'Ana Silva' }];
    const query = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue(pacientes),
    };
    model.find.mockReturnValue(query);

    await expect(
      service.findAll({
        nome: 'ana',
        convenio: 'Particular',
        page: 2,
        limit: 5,
      }),
    ).resolves.toBe(pacientes);

    expect(model.find).toHaveBeenCalledWith({
      ativo: true,
      convenio: 'Particular',
      nome: { $regex: 'ana', $options: 'i' },
    });
    expect(query.select).toHaveBeenCalledWith('-__v');
    expect(query.sort).toHaveBeenCalledWith({ nome: 1 });
    expect(query.skip).toHaveBeenCalledWith(5);
    expect(query.limit).toHaveBeenCalledWith(5);
  });

  it('finds a patient by ID and excludes the version field', async () => {
    const paciente = { _id: 'patient-id', nome: 'Ana Silva' };
    const query = { select: vi.fn().mockResolvedValue(paciente) };
    model.findById.mockReturnValue(query);

    await expect(service.findOne('patient-id')).resolves.toBe(paciente);
    expect(model.findById).toHaveBeenCalledWith('patient-id');
    expect(query.select).toHaveBeenCalledWith('-__v');
  });

  it('throws NotFoundException when the patient does not exist', async () => {
    const query = { select: vi.fn().mockResolvedValue(null) };
    model.findById.mockReturnValue(query);

    await expect(service.findOne('missing-id')).rejects.toThrow(
      new NotFoundException('Paciente não encontrado'),
    );
  });

  it('updates a patient with validation and returns 404 when missing', async () => {
    const paciente = { _id: 'patient-id', nome: 'Ana Silva' };
    model.findByIdAndUpdate.mockResolvedValue(paciente);

    await expect(
      service.update('patient-id', { nome: 'Ana Souza' }),
    ).resolves.toBe(paciente);
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'patient-id',
      { $set: { nome: 'Ana Souza' } },
      { new: true, runValidators: true },
    );

    model.findByIdAndUpdate.mockResolvedValue(null);
    await expect(
      service.update('missing-id', { nome: 'Ana Souza' }),
    ).rejects.toThrow(new NotFoundException('Paciente não encontrado'));
  });

  it('soft-deletes a patient and prevents deletion with scheduled appointments', async () => {
    model.findById.mockResolvedValue({ _id: 'patient-id', ativo: true });
    consultaModel.findOne.mockResolvedValue(null);
    model.findByIdAndUpdate.mockResolvedValue({ _id: 'patient-id', ativo: false });

    await expect(service.remove('patient-id')).resolves.toBeUndefined();
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'patient-id',
      { $set: { ativo: false, deletedAt: expect.any(Date) } },
      { new: true, runValidators: true },
    );

    consultaModel.findOne.mockResolvedValue({ status: 'Agendada' });
    await expect(service.remove('patient-id')).rejects.toThrow(
      'Não é possível remover o paciente, pois ele possui consultas agendadas',
    );
  });

  it('reactivates a patient with an atomic update', async () => {
    const paciente = { _id: 'patient-id', ativo: true };
    model.findByIdAndUpdate.mockResolvedValue(paciente);

    await expect(service.reativar('patient-id')).resolves.toBe(paciente);
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'patient-id',
      { $set: { ativo: true, deletedAt: null } },
      { new: true, runValidators: true },
    );
  });
});
