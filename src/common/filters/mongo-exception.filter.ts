import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { MongoServerError } from 'mongodb';
import mongoose from 'mongoose';

@Catch(
  MongoServerError,
  mongoose.Error.CastError,
  mongoose.Error.ValidationError,
)
export class MongoExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(MongoExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erro interno no banco de dados';

    if (exception instanceof MongoServerError && exception.code === 11000) {
      statusCode = HttpStatus.CONFLICT;

      const campo = Object.keys(exception.keyPattern ?? {})[0];

      const nomesCampos: Record<string, string> = {
        email: 'E-mail',
        cpf: 'CPF',
        crm: 'CRM',
        codigoAtendimento: 'Código de atendimento',
      };

      const nomeCampo = campo ? (nomesCampos[campo] ?? campo) : 'Campo';

      message = `${nomeCampo} já cadastrado`;
    } else if (exception instanceof mongoose.Error.CastError) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'ID ou valor inválido';
    } else if (exception instanceof mongoose.Error.ValidationError) {
      statusCode = HttpStatus.UNPROCESSABLE_ENTITY;

      message = Object.values(exception.errors)
        .map((erro) => erro.message)
        .join('; ');
    }

    this.logger.error(
      `${request.method} ${request.url} - ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
