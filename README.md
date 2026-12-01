# Clinica Medica API

API REST desenvolvida com NestJS, TypeScript e MongoDB para o cadastro e consulta de pacientes, médicos e consultas.

## Tecnologias

- Node.js
- NestJS
- TypeScript
- MongoDB
- Mongoose
- Vitest

## Pré-requisitos

- Node.js 20 ou superior
- npm
- Uma instância do MongoDB local ou na nuvem

## Configuração

1. Acesse a pasta da API:

```powershell
cd clinica-api
```

2. Instale as dependências:

```powershell
npm install
```

3. Crie o arquivo de ambiente a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

4. Configure a variável `DATABASE_URL` no arquivo `.env`:

```env
DATABASE_URL=mongodb://localhost:27017/clinica
```

Para utilizar MongoDB Atlas, use a URL de conexão fornecida pelo Atlas no lugar do exemplo acima.

## Executando o projeto

### Modo desenvolvimento

Com reinicialização automática ao alterar os arquivos:

```powershell
npm run start:dev
```

### Modo padrão

```powershell
npm start
```

### Compilar e executar em produção

```powershell
npm run build
npm run start:prod
```

A API estará disponível em `http://localhost:3000`.

## Executando e testando no Postman

Inicie a API com `npm run start:dev`, mantenha o MongoDB disponível e configure um Environment no Postman com `baseUrl` igual a `http://localhost:3000`. As rotas disponíveis são:

| Recurso | Método | Rota |
|---|---|---|
| API | `GET` | `/` |
| Pacientes | `POST` | `/pacientes` |
| Pacientes | `GET` | `/pacientes` |
| Pacientes | `GET` | `/pacientes/:id` |
| Pacientes | `PATCH` | `/pacientes/:id` |
| Pacientes | `PATCH` | `/pacientes/:id/reativar` |
| Pacientes | `DELETE` | `/pacientes/:id` |
| Médicos | `POST` | `/medicos` |
| Médicos | `GET` | `/medicos` |
| Médicos | `GET` | `/medicos/:id` |
| Médicos | `PATCH` | `/medicos/:id` |
| Médicos | `DELETE` | `/medicos/:id` |
| Consultas | `POST` | `/consultas` |
| Consultas | `GET` | `/consultas` |
| Consultas | `GET` | `/consultas/:id` |
| Consultas | `PATCH` | `/consultas/:id` |
| Consultas | `PATCH` | `/consultas/:id/finalizar` |
| Consultas | `PATCH` | `/consultas/:id/cancelar` |
| Consultas | `DELETE` | `/consultas/:id` |

Para qualquer `PATCH`, use **Body > raw > JSON**. Os DTOs de atualização aceitam campos parciais e validam os dados do schema. Por exemplo, para alterar o valor da consulta de um médico:

```json
{
  "valorConsulta": 275
}
```

Use as rotas dedicadas para alterar o status da consulta: o `PATCH /consultas/:id` não permite mudar `status`; envie `PATCH /consultas/{id}/finalizar` para finalizar ou `PATCH /consultas/{id}/cancelar` para cancelar. Consultas com status diferente de `Agendada` não podem ser finalizadas/canceladas novamente.

## Endpoints e exemplos

Os campos dos corpos correspondem aos DTOs de criação e os parâmetros da aba **Params** correspondem aos DTOs de filtro. Para requisições com corpo, selecione **Body > raw > JSON**. A API valida as entradas e retorna erro para campos inválidos.

### Pacientes

#### Criar paciente — `POST /pacientes`

Campos obrigatórios: `cpf`, `nome` e `idade`. `convenio` e `ativo` são opcionais; se omitidos, assumem `Particular` e `true`, respectivamente. Valores aceitos para `convenio`: `Particular`, `Convênio`, `SUS` ou `Outros`.

No Postman, selecione o método `POST`, use a URL `{{baseUrl}}/pacientes` e envie este JSON:

```json
{
  "cpf": "12345678900",
  "nome": "Ana Silva",
  "idade": 35,
  "convenio": "Particular",
  "ativo": true
}
```

#### Listar pacientes — `GET /pacientes`

Filtros opcionais: `nome`, `convenio`, `page` e `limit`. A paginação usa `page=1` e `limit=10` por padrão.

No Postman, use `GET {{baseUrl}}/pacientes`. Para filtrar, adicione estes valores na aba **Params**:

| Key | Value |
|---|---|
| `nome` | `Ana` |
| `convenio` | `Particular` |
| `page` | `1` |
| `limit` | `10` |

#### Buscar paciente por ID — `GET /pacientes/:id`

Use o `_id` retornado na resposta ao criar o paciente na URL `{{baseUrl}}/pacientes/{id}`. Por exemplo: `{{baseUrl}}/pacientes/665f1a2b3c4d5e6f78901234`.

#### Atualizar paciente — `PATCH /pacientes/:id`

Campos do paciente podem ser atualizados parcialmente. O estado `ativo` é controlado pelas rotas de exclusão lógica e reativação.

```json
{
  "nome": "Ana Souza"
}
```

#### Excluir logicamente paciente — `DELETE /pacientes/:id`

Retorna `204 No Content`, define `ativo` como `false` e registra `deletedAt`. A exclusão é recusada com `400` quando há consulta agendada para o paciente. Pacientes inativos deixam de aparecer em `GET /pacientes`.

#### Reativar paciente — `PATCH /pacientes/:id/reativar`

Não requer body. Restaura `ativo: true` e limpa `deletedAt`.

### Médicos

#### Criar médico — `POST /medicos`

Todos os campos são obrigatórios. Valores aceitos para `especialidade`: `Cardiologia`, `Ortopedia`, `Pediatria` ou `Clínica Geral`.

No Postman, selecione `POST`, use `{{baseUrl}}/medicos` e envie:

```json
{
  "crm": "CRM12345",
  "nome": "Carlos Souza",
  "especialidade": "Cardiologia",
  "valorConsulta": 250
}
```

#### Listar médicos — `GET /medicos`

Filtros opcionais: `especialidade`, `minValor`, `maxValor`, `page` e `limit`. Os valores padrão da paginação são `page=1` e `limit=10`.

No Postman, use `GET {{baseUrl}}/medicos`. Para filtrar, adicione estes valores na aba **Params**:

| Key | Value |
|---|---|
| `especialidade` | `Cardiologia` |
| `minValor` | `100` |
| `maxValor` | `300` |
| `page` | `1` |
| `limit` | `10` |

#### Buscar médico por ID — `GET /medicos/:id`

Use o `_id` retornado na resposta ao criar o médico na URL `{{baseUrl}}/medicos/{id}`. Por exemplo: `{{baseUrl}}/medicos/665f1a2b3c4d5e6f78901234`.

#### Excluir médico — `DELETE /medicos/:id`

Retorna `204 No Content`. A exclusão física é bloqueada com `400` se o médico estiver marcado como protegido ou possuir qualquer consulta vinculada; um ID inexistente retorna `404`.

### Consultas

#### Criar consulta — `POST /consultas`

`codigoAtendimento`, `pacienteId`, `medicoId`, `valorCobrado` e `status` são obrigatórios. `erroCadastro` é opcional. `pacienteId` e `medicoId` devem ser IDs MongoDB válidos; use os IDs retornados ao criar os registros. Valores aceitos para `status`: `Agendada`, `Realizada` ou `Cancelada`.

Crie primeiro o paciente e o médico e copie os respectivos `_id` das respostas. No Postman, selecione `POST`, use `{{baseUrl}}/consultas` e substitua os IDs de exemplo:

```json
{
  "codigoAtendimento": "ATD-0001",
  "pacienteId": "665f1a2b3c4d5e6f78901234",
  "medicoId": "665f1a2b3c4d5e6f78901235",
  "valorCobrado": 250,
  "status": "Agendada",
  "erroCadastro": false
}
```

`erroCadastro` é opcional e assume `false`. Marque `true` apenas quando a consulta agendada tiver sido cadastrada por engano; essa marca permite sua exclusão física.

#### Listar consultas — `GET /consultas`

Filtros opcionais: `status`, `minValor`, `maxValor`, `page` e `limit`. Os valores padrão da paginação são `page=1` e `limit=10`.

No Postman, use `GET {{baseUrl}}/consultas`. Para filtrar, adicione estes valores na aba **Params**:

| Key | Value |
|---|---|
| `status` | `Agendada` |
| `minValor` | `100` |
| `maxValor` | `300` |
| `page` | `1` |
| `limit` | `10` |

#### Buscar consulta por ID — `GET /consultas/:id`

Use o `_id` retornado na resposta ao criar a consulta na URL `{{baseUrl}}/consultas/{id}`. Por exemplo: `{{baseUrl}}/consultas/665f1a2b3c4d5e6f78901236`.

#### Atualizar consulta — `PATCH /consultas/:id`

Aceita campos parciais, mas não permite alterar `status`; use as rotas de negócio abaixo. Valores inválidos, incluindo status fora da enumeração suportada quando enviado por DTO, recebem `400`.

```json
{
  "valorCobrado": 275,
  "observacoesMedicas": "Retorno recomendado"
}
```

#### Finalizar consulta — `PATCH /consultas/:id/finalizar`

Opcionalmente, envie observações médicas:

```json
{
  "observacoesMedicas": "Atendimento concluído"
}
```

O status muda de `Agendada` para `Realizada` e `totalConsultasRealizadas` do paciente associado é incrementado em 1. Para conferir, consulte a resposta da finalização e depois envie `GET {{baseUrl}}/pacientes/{pacienteId}`.

#### Cancelar consulta — `PATCH /consultas/:id/cancelar`

Não requer body. A consulta deve estar `Agendada`; o status muda para `Cancelada`.

#### Excluir consulta com erro de cadastro — `DELETE /consultas/:id`

Retorna `204 No Content`. A exclusão física só é permitida para consultas ainda `Agendada` e explicitamente marcadas com `"erroCadastro": true`. Consultas realizadas ou canceladas não podem ser excluídas.

### Verificar a API

No Postman, envie `GET {{baseUrl}}/` para conferir se a API está respondendo.

## Testes

Os testes unitários usam providers mockados, cobrem as operações dos services e não precisam conectar ao MongoDB. Os testes E2E inicializam o módulo completo da aplicação e verificam `GET /` e a rejeição de status inválido em `PATCH /consultas/:id`; para executá-los, mantenha o MongoDB disponível e configure `DATABASE_URL` no `.env`.

Execute os testes unitários:

```powershell
npm test
```

Execute os testes E2E:

```powershell
npm run test:e2e
```

Gere o relatório de cobertura:

```powershell
npm run test:cov
```
