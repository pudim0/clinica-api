# Clinica Medica API

API REST desenvolvida com NestJS, TypeScript e MongoDB para o cadastro e consulta de pacientes, médicos e consultas.

## Tecnologias

- Node.js
- NestJS
- TypeScript
- MongoDB
- Mongoose
- bcrypt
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

A API estará disponível em `http://localhost:3000`. As requisições com dados inválidos são respondidas com HTTP `422`. O filtro global de erros do MongoDB retorna `409` para duplicidades, `400` para erros de conversão e `422` para violações de validação do schema.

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
| Consultas | `POST` | `/consultas/:id/procedimentos` |
| Consultas | `GET` | `/consultas/:id/prontuario` |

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

Campos obrigatórios: `cpf`, `nome`, `idade`, `email` e `senha`. A senha deve ter entre 8 e 72 caracteres e é armazenada com hash bcrypt no cadastro. `convenio` e `ativo` são opcionais; se omitidos, assumem `Particular` e `true`. Valores aceitos para `convenio`: `Particular`, `Convênio`, `SUS` ou `Outros`.

No Postman, selecione o método `POST`, use a URL `{{baseUrl}}/pacientes` e envie este JSON:

```json
{
  "cpf": "12345678900",
  "nome": "Ana Silva",
  "idade": 35,
  "email": "ana@example.com",
  "senha": "SenhaForte123",
  "convenio": "Particular",
  "ativo": true
}
```

Não há rota de autenticação/login implementada neste momento.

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

Campos do paciente podem ser atualizados parcialmente. O estado `ativo` é controlado pelas rotas de exclusão lógica e reativação. **Não envie `senha` neste PATCH:** a atualização usa `findByIdAndUpdate`, que não executa o hook bcrypt de `save`, portanto a senha não seria armazenada com hash.

```json
{
  "nome": "Ana Souza"
}
```

#### Excluir logicamente paciente — `DELETE /pacientes/:id`

Retorna `204 No Content`, define `ativo` como `false` e registra `deletedAt`. Pacientes inativos deixam de aparecer em `GET /pacientes`. **Limitação:** a verificação de consultas agendadas procura o campo `pacienteId`, mas os documentos de consulta usam `paciente`; portanto, não confie atualmente nessa proteção para impedir a exclusão lógica.

#### Reativar paciente — `PATCH /pacientes/:id/reativar`

Não requer body. Restaura `ativo: true` e limpa `deletedAt`. Atualmente, a resposta desta rota inclui o documento completo do paciente; evite compartilhar a resposta porque pode conter o hash da senha.

### Médicos

#### Criar médico — `POST /medicos`

Campos obrigatórios: `crm`, `nome`, `especialidade`, `valorConsulta`, `email` e `senha`. A senha deve ter entre 8 e 72 caracteres e é armazenada com hash bcrypt no cadastro. Valores aceitos para `especialidade`: `Cardiologia`, `Ortopedia`, `Pediatria` ou `Clínica Geral`.

No Postman, selecione `POST`, use `{{baseUrl}}/medicos` e envie:

```json
{
  "crm": "CRM12345",
  "nome": "Carlos Souza",
  "especialidade": "Cardiologia",
  "valorConsulta": 250,
  "email": "carlos@example.com",
  "senha": "SenhaForte123"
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

Retorna `204 No Content`; um ID inexistente retorna `404` e médicos marcados como protegidos são bloqueados com `400`. **Limitação:** a verificação de consultas vinculadas procura `medicoId`, mas as consultas guardam a referência no campo `medico`; portanto, atualmente essa verificação não protege contra a exclusão de médico com consulta associada. Não use a exclusão física enquanto essa divergência não for corrigida.

Como no paciente, **não envie `senha` pelo PATCH de médico**: a atualização não executa o hook bcrypt de `save`.

### Consultas

#### Criar consulta — `POST /consultas`

`codigoAtendimento`, `paciente`, `medico` e `valorBaseConsulta` são obrigatórios. `status` e `erroCadastro` são opcionais; o status padrão é `Agendada` e `erroCadastro` é `false`. `paciente` e `medico` devem ser IDs MongoDB válidos, obtidos ao criar os registros. Valores aceitos para `status`: `Agendada`, `Realizada` ou `Cancelada`.

Crie primeiro o paciente e o médico e copie os respectivos `_id` das respostas. No Postman, selecione `POST`, use `{{baseUrl}}/consultas` e substitua os IDs de exemplo:

```json
{
  "codigoAtendimento": "ATD-0001",
  "paciente": "665f1a2b3c4d5e6f78901234",
  "medico": "665f1a2b3c4d5e6f78901235",
  "valorBaseConsulta": 250,
  "erroCadastro": false
}
```

O schema calcula `valorTotal` somando `valorBaseConsulta` e os subtotais de `procedimentosExtras` antes de salvar a consulta. Marque `erroCadastro: true` apenas quando a consulta agendada tiver sido cadastrada por engano; essa marca permite sua exclusão física.

#### Listar consultas — `GET /consultas`

Filtros opcionais: `status`, `minValor`, `maxValor`, `page` e `limit`. Os valores padrão da paginação são `page=1` e `limit=10`. **Limitação:** os filtros de valor consultam o campo `valorCobrado`, mas o schema atual contém `valorBaseConsulta` e `valorTotal`; não conte com `minValor`/`maxValor` até alinhar a implementação.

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

Aceita campos parciais, mas não permite alterar `status`; use as rotas de negócio abaixo. Com o servidor iniciado normalmente, valores rejeitados pelo DTO resultam em `422 Unprocessable Entity`; um status válido enviado por esta rota é recusado pela regra de negócio com `400 Bad Request`.

```json
{
  "valorBaseConsulta": 275,
  "observacoesMedicas": "Retorno recomendado"
}
```

#### Adicionar procedimento — `POST /consultas/:id/procedimentos`

Só pode ser usado enquanto a consulta estiver `Agendada`. `quantidade` é opcional (padrão `1`); subtotal é calculado como `quantidade * valorUnitario`.

```json
{
  "descricao": "Exame complementar",
  "quantidade": 2,
  "valorUnitario": 75
}
```

Exemplo de URL: `{{baseUrl}}/consultas/{id}/procedimentos`.

#### Consultar prontuário — `GET /consultas/:id/prontuario`

Retorna a consulta com os dados relacionados de paciente (`nome`, `cpf`, `convenio`, `totalConsultasRealizadas`) e médico (`nome`, `crm`, `especialidade`) populados.

#### Finalizar consulta — `PATCH /consultas/:id/finalizar`

Opcionalmente, envie observações médicas:

```json
{
  "observacoesMedicas": "Atendimento concluído"
}
```

O status muda de `Agendada` para `Realizada` e o contador do paciente associado é incrementado. A implementação atual acessa `consulta.paciente`, em linha com o nome da referência no schema.

#### Cancelar consulta — `PATCH /consultas/:id/cancelar`

Não requer body. A consulta deve estar `Agendada`; o status muda para `Cancelada`.

#### Excluir consulta com erro de cadastro — `DELETE /consultas/:id`

Retorna `204 No Content`. A exclusão física só é permitida para consultas ainda `Agendada` e explicitamente marcadas com `"erroCadastro": true`. Consultas realizadas ou canceladas não podem ser excluídas.

### Verificar a API

No Postman, envie `GET {{baseUrl}}/` para conferir se a API está respondendo.

## Testes

Os testes unitários usam providers mockados e não precisam conectar ao MongoDB. Os testes E2E inicializam o módulo completo da aplicação e verificam `GET /` e a rejeição de status inválido em `PATCH /consultas/:id`; para executá-los, mantenha o MongoDB disponível e configure `DATABASE_URL` no `.env`.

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
