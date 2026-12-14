# Biblioteca — API REST e interface web

Sistema de empréstimos de biblioteca. API em **Express** (arquitetura monolítica, CRUD público, sem autenticação) com persistência em arquivo JSON (`dados.json`, criado automaticamente) e interface web servida pelo próprio Express. Não usa banco de dados externo.

## Como executar

1. Instale o Node.js (versão 18 ou superior).
2. Na pasta do projeto:
   ```
   npm install
   npm start
   ```
3. Acesse `http://localhost:3000`.

Para usar outra porta: `PORT=3001 npm start` (Linux/macOS) ou `$env:PORT=3001; npm start` (PowerShell).
Para zerar os dados, pare o servidor e apague o arquivo `dados.json`.

## Arquivos

Cada responsabilidade fica em um arquivo, todos na mesma pasta.

| Arquivo | Função |
|---|---|
| `server.js` | sobe o servidor |
| `app.js` | configura o Express e liga as rotas |
| `*.routes.js` | URLs e métodos HTTP de cada recurso |
| `*.controller.js` | requisição, resposta e regras de cada recurso |
| `validators.js` | validação dos dados |
| `errors.js` | tratamento de erros |
| `db.js` | armazenamento em arquivo JSON |
| `index.html`, `style.css`, `script.js` | interface web |

## Rotas

| Recurso | Métodos |
|---|---|
| Livros | `GET /api/livros`, `GET /api/livros/:id`, `POST /api/livros`, `PUT /api/livros/:id`, `DELETE /api/livros/:id` |
| Leitores | `GET /api/leitores`, `GET /api/leitores/:id`, `POST /api/leitores`, `PUT /api/leitores/:id`, `DELETE /api/leitores/:id` |
| Empréstimos | `GET /api/emprestimos`, `GET /api/emprestimos/:id`, `POST /api/emprestimos`, `PUT /api/emprestimos/:id`, `PATCH /api/emprestimos/:id/devolucao`, `DELETE /api/emprestimos/:id` |

### Corpos de requisição

- Livro: `{ "titulo": "Dom Casmurro", "autor": "Machado de Assis", "ano": 1899 }`
- Leitor: `{ "nome": "Maria Santos", "email": "maria@exemplo.com" }`
- Empréstimo: `{ "livroId": 1, "leitorId": 1, "dataEmprestimo": "2026-12-04", "dataDevolucaoPrevista": "2026-12-18" }`
- `PUT /api/emprestimos/:id`: `{ "dataEmprestimo": "2026-12-04", "dataDevolucaoPrevista": "2026-12-20" }`

## Status HTTP

| Status | Quando |
|---|---|
| `200` | consulta, atualização ou devolução |
| `201` | registro criado |
| `204` | registro excluído |
| `400` | dados ou ID inválidos, JSON malformado, datas incoerentes |
| `404` | registro ou rota inexistente |
| `409` | livro já emprestado, e-mail duplicado, empréstimo já devolvido, exclusão de livro/leitor com empréstimos |
| `500` | erro interno |

Todo erro retorna `{ "erro": "mensagem" }`.

## Regras de negócio

- Um livro só pode ter um empréstimo ativo.
- A data do empréstimo não pode estar no futuro, e a devolução prevista não pode ser anterior a ela.
- O status `atrasado` é calculado na consulta.
