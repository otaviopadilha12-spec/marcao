// Requisição e resposta de leitores
const db = require('./db');
const validar = require('./validators');
const { ErroHttp } = require('./errors');

const achar = (req) => db.buscar('leitores', validar.id(req.params.id), 'Leitor');

function emailLivre(email, ignorarId) {
  if (db.listar('leitores').some((l) => l.email === email && l.id !== ignorarId)) {
    throw new ErroHttp(409, 'E-mail já cadastrado');
  }
}

exports.listar = (req, res) => res.json(db.listar('leitores'));

exports.buscar = (req, res) => res.json(achar(req));

exports.criar = (req, res) => {
  const campos = validar.leitor(req.body);
  emailLivre(campos.email);
  const leitor = db.criar('leitores', campos);
  res.status(201).location(`/api/leitores/${leitor.id}`).json(leitor);
};

exports.atualizar = (req, res) => {
  const { id } = achar(req);
  const campos = validar.leitor(req.body);
  emailLivre(campos.email, id);
  res.json(db.atualizar('leitores', id, campos));
};

exports.remover = (req, res) => {
  const { id } = achar(req);
  if (db.listar('emprestimos').some((e) => e.leitorId === id)) {
    throw new ErroHttp(409, 'Leitor com empréstimos registrados não pode ser excluído');
  }
  db.remover('leitores', id);
  res.status(204).end();
};
