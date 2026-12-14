// Configura o Express e liga as rotas
const path = require('path');
const express = require('express');
const { rotaNaoEncontrada, tratarErros } = require('./errors');

const app = express();
app.use(express.json());

// Só estes arquivos são públicos (o código-fonte da API não é exposto)
const paginas = { '/': 'index.html', '/style.css': 'style.css', '/script.js': 'script.js' };
for (const [rota, arquivo] of Object.entries(paginas)) {
  app.get(rota, (req, res) => res.sendFile(path.join(__dirname, arquivo)));
}

app.use('/api/livros', require('./livros.routes'));
app.use('/api/leitores', require('./leitores.routes'));
app.use('/api/emprestimos', require('./emprestimos.routes'));

app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
