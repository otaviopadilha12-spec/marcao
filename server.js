// Ponto de entrada: sobe o servidor
const app = require('./app');

const PORTA = process.env.PORT || 3000;

app.listen(PORTA, (erro) => {
  if (erro) throw erro;
  console.log(`Biblioteca rodando em http://localhost:${PORTA}`);
});
