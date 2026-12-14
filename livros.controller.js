// Requisição e resposta de livros
const db = require('./db');
const validar = require('./validators');
const { ErroHttp } = require('./errors');

const achar = (req) => db.buscar('livros', validar.id(req.params.id), 'Livro');

// A disponibilidade é calculada a partir dos empréstimos ativos
const montar = (livro) => ({
  ...livro,
  disponivel: !db.listar('emprestimos').some((e) => e.livroId === livro.id && !e.dataDevolucao)
});

exports.listar = (req, res) => res.json(db.listar('livros').map(montar));

exports.buscar = (req, res) => res.json(montar(achar(req)));

exports.criar = (req, res) => {
  const livro = db.criar('livros', validar.livro(req.body));
  res.status(201).location(`/api/livros/${livro.id}`).json(montar(livro));
};

exports.atualizar = (req, res) => {
  const { id } = achar(req);
  res.json(montar(db.atualizar('livros', id, validar.livro(req.body))));
};

exports.remover = (req, res) => {
  const { id } = achar(req);
  if (db.listar('emprestimos').some((e) => e.livroId === id)) {
    throw new ErroHttp(409, 'Livro com empréstimos registrados não pode ser excluído');
  }
  db.remover('livros', id);
  res.status(204).end();
};
