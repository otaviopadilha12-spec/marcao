// Erros da aplicação e respostas de erro
class ErroHttp extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// O Express reconhece o tratador de erros pelos 4 parâmetros
function tratarErros(erro, req, res, next) {
  if (erro instanceof ErroHttp) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON malformado' });
  }
  if (erro.status >= 400 && erro.status < 500) {
    return res.status(erro.status).json({ erro: 'Requisição inválida' });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor' });
}

module.exports = { ErroHttp, rotaNaoEncontrada, tratarErros };
