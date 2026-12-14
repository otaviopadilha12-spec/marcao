// Interface web: consome a própria API
const editando = { livros: null, leitores: null, emprestimos: null };
const formulario = (recurso) => document.getElementById(`form-${recurso}`);

function avisar(texto, erro = false) {
  const p = document.getElementById('mensagem');
  p.textContent = texto;
  p.className = erro ? 'erro' : '';
}

async function api(metodo, url, corpo) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: corpo ? { 'Content-Type': 'application/json' } : {},
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  if (resposta.status === 204) return null;
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro);
  return dados;
}

async function executar(acao, sucesso) {
  try {
    await acao();
    await carregar();
    avisar(sucesso);
  } catch (erro) {
    avisar(erro.message, true);
  }
}

// textContent evita que um texto cadastrado vire HTML
function tabela(recurso, titulos, itens, celulas, extras = () => []) {
  const t = document.getElementById(`tabela-${recurso}`);
  t.replaceChildren();
  const cabecalho = t.insertRow();
  for (const titulo of [...titulos, 'Ações']) {
    cabecalho.appendChild(document.createElement('th')).textContent = titulo;
  }
  for (const item of itens) {
    const linha = t.insertRow();
    for (const valor of celulas(item)) linha.insertCell().textContent = valor;
    const acoes = linha.insertCell();
    const botoes = [
      ['Editar', () => editar(recurso, item)],
      ...extras(item),
      ['Excluir', () => {
        if (confirm('Excluir este registro?')) {
          executar(async () => {
            await api('DELETE', `/api/${recurso}/${item.id}`);
            limpar(recurso);
          }, 'Registro excluído');
        }
      }]
    ];
    for (const [nome, aoClicar] of botoes) {
      const b = document.createElement('button');
      b.textContent = nome;
      b.onclick = aoClicar;
      acoes.appendChild(b);
    }
  }
}

function editar(recurso, item) {
  limpar(recurso);
  editando[recurso] = item.id;
  const form = formulario(recurso);
  for (const campo of form.querySelectorAll('[name]')) campo.value = item[campo.name];
  // Em um empréstimo, só as datas podem ser alteradas
  if (recurso === 'emprestimos') {
    form.livroId.disabled = form.leitorId.disabled = true;
  }
  avisar(`Editando o registro ${item.id}`);
}

function limpar(recurso) {
  editando[recurso] = null;
  const form = formulario(recurso);
  form.reset();
  for (const campo of form.querySelectorAll('select')) campo.disabled = false;
}

function opcoes(select, itens, rotulo, texto) {
  const atual = select.value;
  select.replaceChildren(new Option(rotulo, ''), ...itens.map((i) => new Option(texto(i), i.id)));
  select.value = atual;
}

async function carregar() {
  const [livros, leitores, emprestimos] = await Promise.all(
    ['livros', 'leitores', 'emprestimos'].map((r) => api('GET', `/api/${r}`))
  );

  tabela('livros', ['ID', 'Título', 'Autor', 'Ano', 'Disponível'], livros,
    (l) => [l.id, l.titulo, l.autor, l.ano, l.disponivel ? 'Sim' : 'Não']);

  tabela('leitores', ['ID', 'Nome', 'E-mail'], leitores, (l) => [l.id, l.nome, l.email]);

  const titulo = (id) => livros.find((l) => l.id === id)?.titulo ?? id;
  const nome = (id) => leitores.find((l) => l.id === id)?.nome ?? id;
  const br = (data) => data.split('-').reverse().join('/');

  tabela('emprestimos', ['ID', 'Livro', 'Leitor', 'Retirada', 'Prevista', 'Status'], emprestimos,
    (e) => [e.id, titulo(e.livroId), nome(e.leitorId), br(e.dataEmprestimo), br(e.dataDevolucaoPrevista), e.status],
    (e) => e.status === 'devolvido' ? [] : [['Devolver', () =>
      executar(() => api('PATCH', `/api/emprestimos/${e.id}/devolucao`), 'Livro devolvido')]]);

  const form = formulario('emprestimos');
  opcoes(form.livroId, livros, 'Escolha o livro', (l) => l.titulo);
  opcoes(form.leitorId, leitores, 'Escolha o leitor', (l) => l.nome);
}

for (const recurso of Object.keys(editando)) {
  const form = formulario(recurso);
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const corpo = Object.fromEntries(new FormData(form));
    for (const campo of ['ano', 'livroId', 'leitorId']) {
      if (campo in corpo) corpo[campo] = Number(corpo[campo]);
    }
    const id = editando[recurso];
    executar(async () => {
      await api(id ? 'PUT' : 'POST', `/api/${recurso}${id ? `/${id}` : ''}`, corpo);
      limpar(recurso);
    }, 'Salvo com sucesso');
  });
  form.querySelector('[type=reset]').addEventListener('click', (evento) => {
    evento.preventDefault();
    limpar(recurso);
    avisar('');
  });
}

carregar().catch((erro) => avisar(erro.message, true));
