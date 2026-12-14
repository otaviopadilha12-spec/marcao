// Armazenamento em arquivo JSON
const fs = require('fs');
const path = require('path');
const { ErroHttp } = require('./errors');

const ARQUIVO = path.join(__dirname, 'dados.json');

const vazio = () => ({
  proximoId: { livros: 1, leitores: 1, emprestimos: 1 },
  livros: [],
  leitores: [],
  emprestimos: []
});

// Se o arquivo estiver corrompido, o servidor para em vez de apagar os dados
let dados = fs.existsSync(ARQUIVO) ? JSON.parse(fs.readFileSync(ARQUIVO, 'utf8')) : vazio();

// Grava em arquivo temporário e renomeia; se falhar, desfaz na memória
function alterar(operacao) {
  const copia = structuredClone(dados);
  try {
    const resultado = operacao(dados);
    fs.writeFileSync(`${ARQUIVO}.tmp`, JSON.stringify(dados, null, 2));
    fs.renameSync(`${ARQUIVO}.tmp`, ARQUIVO);
    return resultado;
  } catch (erro) {
    dados = copia;
    throw erro;
  }
}

const listar = (colecao) => dados[colecao];

function buscar(colecao, id, nome) {
  const item = dados[colecao].find((i) => i.id === id);
  if (!item) throw new ErroHttp(404, `${nome} não encontrado`);
  return item;
}

function criar(colecao, campos) {
  return alterar((d) => {
    const item = { id: d.proximoId[colecao]++, ...campos };
    d[colecao].push(item);
    return item;
  });
}

function atualizar(colecao, id, campos) {
  return alterar((d) => Object.assign(d[colecao].find((i) => i.id === id), campos));
}

function remover(colecao, id) {
  alterar((d) => {
    d[colecao] = d[colecao].filter((i) => i.id !== id);
  });
}

module.exports = { listar, buscar, criar, atualizar, remover };
