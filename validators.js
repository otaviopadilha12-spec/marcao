// Validação dos dados recebidos
const { ErroHttp } = require('./errors');

const invalido = (mensagem) => new ErroHttp(400, mensagem);

function corpo(dados) {
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw invalido('Envie um objeto JSON com o cabeçalho Content-Type: application/json');
  }
  return dados;
}

function id(valor) {
  if (!/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
    throw invalido('ID inválido: use um número inteiro positivo');
  }
  return Number(valor);
}

function texto(valor, campo) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw invalido(`O campo '${campo}' é obrigatório e deve ser um texto`);
  }
  if (valor.trim().length > 200) {
    throw invalido(`O campo '${campo}' aceita no máximo 200 caracteres`);
  }
  return valor.trim();
}

function inteiroPositivo(valor, campo) {
  if (!Number.isSafeInteger(valor) || valor < 1) {
    throw invalido(`O campo '${campo}' deve ser um número inteiro positivo`);
  }
  return valor;
}

// Data de hoje no fuso do servidor, no formato AAAA-MM-DD
function hoje() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function data(valor, campo) {
  const formato = typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor);
  const d = formato ? new Date(`${valor}T00:00:00Z`) : null;
  // A comparação rejeita datas que não existem, como 2026-02-30
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== valor) {
    throw invalido(`O campo '${campo}' deve ser uma data válida no formato AAAA-MM-DD`);
  }
  return valor;
}

function livro(entrada) {
  const b = corpo(entrada);
  const titulo = texto(b.titulo, 'titulo');
  const autor = texto(b.autor, 'autor');
  const anoAtual = new Date().getFullYear();
  if (!Number.isInteger(b.ano) || b.ano < 1 || b.ano > anoAtual) {
    throw invalido(`O campo 'ano' deve ser um número inteiro entre 1 e ${anoAtual}`);
  }
  return { titulo, autor, ano: b.ano };
}

function leitor(entrada) {
  const b = corpo(entrada);
  const nome = texto(b.nome, 'nome');
  const email = texto(b.email, 'email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalido("O campo 'email' não é um e-mail válido");
  }
  return { nome, email };
}

function datas(entrada) {
  const b = corpo(entrada);
  const dataEmprestimo = data(b.dataEmprestimo, 'dataEmprestimo');
  const dataDevolucaoPrevista = data(b.dataDevolucaoPrevista, 'dataDevolucaoPrevista');
  if (dataEmprestimo > hoje()) {
    throw invalido('A data do empréstimo não pode estar no futuro');
  }
  if (dataDevolucaoPrevista < dataEmprestimo) {
    throw invalido('A devolução prevista não pode ser anterior à retirada');
  }
  return { dataEmprestimo, dataDevolucaoPrevista };
}

function emprestimo(entrada) {
  const b = corpo(entrada);
  return {
    livroId: inteiroPositivo(b.livroId, 'livroId'),
    leitorId: inteiroPositivo(b.leitorId, 'leitorId'),
    ...datas(b)
  };
}

module.exports = { id, hoje, livro, leitor, datas, emprestimo };
