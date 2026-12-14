// Requisição e resposta de empréstimos
const db = require('./db');
const validar = require('./validators');
const { ErroHttp } = require('./errors');

const achar = (req) => db.buscar('emprestimos', validar.id(req.params.id), 'Empréstimo');

// O status é calculado na consulta
function montar(e) {
  let status = 'ativo';
  if (e.dataDevolucao) status = 'devolvido';
  else if (e.dataDevolucaoPrevista < validar.hoje()) status = 'atrasado';
  return { ...e, status };
}

exports.listar = (req, res) => res.json(db.listar('emprestimos').map(montar));

exports.buscar = (req, res) => res.json(montar(achar(req)));

exports.criar = (req, res) => {
  const campos = validar.emprestimo(req.body);
  db.buscar('livros', campos.livroId, 'Livro');
  db.buscar('leitores', campos.leitorId, 'Leitor');
  if (db.listar('emprestimos').some((e) => e.livroId === campos.livroId && !e.dataDevolucao)) {
    throw new ErroHttp(409, 'Livro já emprestado');
  }
  const emprestimo = db.criar('emprestimos', { ...campos, dataDevolucao: null });
  res.status(201).location(`/api/emprestimos/${emprestimo.id}`).json(montar(emprestimo));
};

exports.atualizar = (req, res) => {
  const atual = achar(req);
  const campos = validar.datas(req.body);
  if (atual.dataDevolucao && campos.dataEmprestimo > atual.dataDevolucao) {
    throw new ErroHttp(400, 'A retirada não pode ser posterior à devolução já registrada');
  }
  res.json(montar(db.atualizar('emprestimos', atual.id, campos)));
};

exports.devolver = (req, res) => {
  const atual = achar(req);
  if (atual.dataDevolucao) throw new ErroHttp(409, 'Empréstimo já devolvido');
  res.json(montar(db.atualizar('emprestimos', atual.id, { dataDevolucao: validar.hoje() })));
};

exports.remover = (req, res) => {
  db.remover('emprestimos', achar(req).id);
  res.status(204).end();
};
