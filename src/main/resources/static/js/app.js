// src/main/resources/static/js/app.js

// URL base da API — como estamos servindo do mesmo host, podemos usar caminho relativo
const API_BASE = '/api/candidatos';

// --- Elementos do DOM que usaremos ---
const form = document.getElementById('candidato-form');           // formulário
const inputId = document.getElementById('candidato-id');          // input hidden com id (se for edição)
const inputNome = document.getElementById('nome');
const inputTelefone = document.getElementById('telefone');
const inputCpf = document.getElementById('cpf');
const inputEmail = document.getElementById('email');
const tableBody = document.querySelector('#candidatos-table tbody');
const emptyMsg = document.getElementById('empty-msg');
const formTitle = document.getElementById('form-title');
const btnLimpar = document.getElementById('btn-limpar');

// Função para carregar todos os candidatos do servidor e popular a tabela
async function carregarCandidatos() {
  try {
    // GET /api/candidatos
    const resp = await fetch(API_BASE);
    if (!resp.ok) throw new Error('Falha ao buscar candidatos');
    const lista = await resp.json();

    // esvazia corpo da tabela
    tableBody.innerHTML = '';

    if (!lista || lista.length === 0) {
      emptyMsg.style.display = 'block';
      return;
    }
    emptyMsg.style.display = 'none';

    // cria uma linha por candidato
    lista.forEach(c => {
      const tr = document.createElement('tr');

      // colunas básicas
      tr.innerHTML = `
        <td>${c.id ?? ''}</td>
        <td>${escapeHtml(c.nome ?? '')}</td>
        <td>${escapeHtml(c.telefone ?? '')}</td>
        <td>${escapeHtml(c.cpf ?? '')}</td>
        <td>${escapeHtml(c.email ?? '')}</td>
        <td class="actions">
          <button class="edit" data-id="${c.id}">✏️ Editar</button>
          <button class="delete" data-id="${c.id}">🗑️ Excluir</button>
        </td>
      `;

      // Event delegation: botões Editar/Excluir
      tr.querySelector('.edit').addEventListener('click', () => preencherFormulario(c));
      tr.querySelector('.delete').addEventListener('click', () => confirmarExcluir(c.id));

      tableBody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    alert('Ocorreu um erro ao carregar candidatos. Veja o console.');
  }
}

// Função para prevenir injeção simples ao inserir texto em HTML
function escapeHtml(text) {
  return (text + '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Preenche o formulário com os dados do candidato para edição
function preencherFormulario(candidato) {
  inputId.value = candidato.id ?? '';
  inputNome.value = candidato.nome ?? '';
  inputTelefone.value = candidato.telefone ?? '';
  inputCpf.value = candidato.cpf ?? '';
  inputEmail.value = candidato.email ?? '';
  formTitle.textContent = 'Editando Candidato';
  // rola para o topo do formulário para melhor UX em telas pequenas
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Limpa o formulário para criar novo candidato
function limparFormulario() {
  inputId.value = '';
  inputNome.value = '';
  inputTelefone.value = '';
  inputCpf.value = '';
  inputEmail.value = '';
  formTitle.textContent = 'Novo Candidato';
}

// Validação simples de CPF (formato) — retorna true se válido (apenas formato)
function validarCpfFormato(cpf) {
  // aceita 000.000.000-00 ou apenas dígitos (11)
  const apenasDigitos = cpf.replace(/\D/g, '');
  return apenasDigitos.length === 11;
}

// Confirm dialog e exclusão
async function confirmarExcluir(id) {
  if (!confirm('Deseja realmente excluir este candidato?')) return;
  try {
    const resp = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (resp.status === 204) {
      // sucesso, recarrega tabela
      await carregarCandidatos();
    } else if (resp.status === 404) {
      alert('Candidato não encontrado (já removido?).');
      await carregarCandidatos();
    } else {
      throw new Error('Falha ao excluir');
    }
  } catch (err) {
    console.error(err);
    alert('Erro ao excluir candidato.');
  }
}

// Handler do submit do formulário (criar ou atualizar)
form.addEventListener('submit', async (ev) => {
  ev.preventDefault(); // previne envio tradicional do formulário

  // constrói objeto a enviar
  const candidato = {
    nome: inputNome.value.trim(),
    telefone: inputTelefone.value.trim(),
    cpf: inputCpf.value.trim(),
    email: inputEmail.value.trim()
  };

  // validações simples
  if (!candidato.nome) {
    alert('Nome é obrigatório.');
    return;
  }
  if (!candidato.cpf || !validarCpfFormato(candidato.cpf)) {
    alert('CPF inválido. Use formato 000.000.000-00 ou 11 dígitos.');
    return;
  }
  if (!candidato.email) {
    alert('E-mail é obrigatório.');
    return;
  }

  const id = inputId.value;

  try {
    let resp;
    if (id) {
      // atualização: PUT /api/candidatos/{id}
      resp = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidato)
      });
    } else {
      // criação: POST /api/candidatos
      resp = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidato)
      });
    }

    if (resp.ok) {
      // limpa formulário e recarrega lista
      limparFormulario();
      await carregarCandidatos();
      alert('Dados salvos com sucesso!');
    } else {
      // tenta extrair mensagem de erro do backend se houver
      let msg = `Erro: ${resp.status}`;
      try {
        const obj = await resp.json();
        // se o backend retornar detalhes, mostra
        if (obj && obj.message) msg = obj.message;
      } catch (e) { /* ignora */ }
      alert('Falha ao salvar: ' + msg);
    }
  } catch (err) {
    console.error(err);
    alert('Erro ao salvar candidato. Veja o console.');
  }
});

// Botão limpar
btnLimpar.addEventListener('click', (e) => {
  e.preventDefault();
  limparFormulario();
});

// Inicialização: carrega lista ao abrir a página
window.addEventListener('load', () => {
  carregarCandidatos();
});
