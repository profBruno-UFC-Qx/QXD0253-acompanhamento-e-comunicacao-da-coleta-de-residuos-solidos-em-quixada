import { exigirPapel, logado } from "./auth.js";
import {
  apagarRegiao,
  atualizarRegiao,
  criarRegiao,
  listarRegioes,
  mensagemDeErro,
  type Regiao,
} from "./avisos-service.js";

const PAPEL_ADMIN = "Administrador";

const form = document.getElementById("regiao-form") as HTMLFormElement;
const nomeInput = document.getElementById("regiao-nome") as HTMLInputElement;
const descricaoInput = document.getElementById("regiao-descricao") as HTMLInputElement;
const salvarBtn = document.getElementById("regiao-salvar") as HTMLButtonElement;
const cancelarBtn = document.getElementById("regiao-cancelar") as HTMLButtonElement;
const mensagemEl = document.getElementById("regiao-msg") as HTMLParagraphElement;
const listaEl = document.getElementById("regiao-lista") as HTMLUListElement;

let regiaoEmEdicao: string | null = null;

function mostrarMensagem(texto: string, tipo: "erro" | "ok"): void {
  mensagemEl.textContent = texto;
  mensagemEl.className = `status ${tipo}`;
  mensagemEl.hidden = texto === "";
}

function tratarErro(error: unknown): void {
  if (!logado()) {
    window.location.href = "login.html";
    return;
  }
  mostrarMensagem(mensagemDeErro(error), "erro");
}

function criarTexto(tag: "h3" | "p", classe: string, texto: string): HTMLElement {
  const elemento = document.createElement(tag);
  elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

function iniciarEdicao(regiao: Regiao): void {
  regiaoEmEdicao = regiao.documentId;
  nomeInput.value = regiao.nome;
  descricaoInput.value = regiao.descricao ?? "";
  salvarBtn.textContent = "Atualizar região";
  cancelarBtn.hidden = false;
  nomeInput.focus();
  mostrarMensagem("", "ok");
}

function cancelarEdicao(): void {
  regiaoEmEdicao = null;
  form.reset();
  salvarBtn.textContent = "Salvar região";
  cancelarBtn.hidden = true;
}

function renderizarLista(regioes: Regiao[]): void {
  listaEl.replaceChildren();

  if (regioes.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = "Nenhuma região cadastrada.";
    listaEl.appendChild(vazio);
    return;
  }

  for (const regiao of regioes) {
    const item = document.createElement("li");
    item.className = "card";
    item.appendChild(criarTexto("h3", "card-titulo", regiao.nome));

    if (regiao.descricao) {
      item.appendChild(criarTexto("p", "card-texto", regiao.descricao));
    }

    const rodape = document.createElement("div");
    rodape.className = "card-rodape";

    const editarBtn = document.createElement("button");
    editarBtn.type = "button";
    editarBtn.className = "btn";
    editarBtn.textContent = "Editar";
    editarBtn.addEventListener("click", () => iniciarEdicao(regiao));
    rodape.appendChild(editarBtn);

    const apagarBtn = document.createElement("button");
    apagarBtn.type = "button";
    apagarBtn.className = "btn btn-perigo";
    apagarBtn.textContent = "Apagar";
    apagarBtn.addEventListener("click", async () => {
      if (!window.confirm(`Apagar a região "${regiao.nome}"?`)) return;

      apagarBtn.disabled = true;
      try {
        await apagarRegiao(regiao.documentId);
        if (regiaoEmEdicao === regiao.documentId) cancelarEdicao();
        mostrarMensagem("Região apagada.", "ok");
        await recarregarLista();
      } catch (error) {
        apagarBtn.disabled = false;
        tratarErro(error);
      }
    });
    rodape.appendChild(apagarBtn);

    item.appendChild(rodape);
    listaEl.appendChild(item);
  }
}

async function recarregarLista(): Promise<void> {
  renderizarLista(await listarRegioes());
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nome = nomeInput.value.trim();
  if (!nome) {
    mostrarMensagem("Informe o nome da região.", "erro");
    return;
  }

  const dados = {
    nome,
    descricao: descricaoInput.value.trim() || null,
  };

  salvarBtn.disabled = true;
  cancelarBtn.disabled = true;
  try {
    if (regiaoEmEdicao) {
      await atualizarRegiao(regiaoEmEdicao, dados);
      mostrarMensagem("Região atualizada.", "ok");
    } else {
      await criarRegiao(dados);
      mostrarMensagem("Região criada.", "ok");
    }

    cancelarEdicao();
    await recarregarLista();
  } catch (error) {
    tratarErro(error);
  } finally {
    salvarBtn.disabled = false;
    cancelarBtn.disabled = false;
  }
});

cancelarBtn.addEventListener("click", cancelarEdicao);

async function iniciar(): Promise<void> {
  if (!exigirPapel(PAPEL_ADMIN)) return;
  try {
    await recarregarLista();
  } catch (error) {
    tratarErro(error);
  }
}

void iniciar();
