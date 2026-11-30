// tela do administrador (criar e apagar avisos)
import { exigirPapel, logado, temPapel, sair } from "./auth.js";
import {
  listarAvisos, listarRegioes, criarAviso, atualizarAviso, apagarAviso, mensagemDeErro, Aviso,
} from "./avisos-service.js";

const PAPEL_ADMIN = "Administrador";

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const form = document.getElementById("form-aviso") as HTMLFormElement;
const titulo = document.getElementById("titulo") as HTMLInputElement;
const mensagem = document.getElementById("mensagem") as HTMLTextAreaElement;
const geral = document.getElementById("geral") as HTMLInputElement;
const regiao = document.getElementById("regiao") as HTMLSelectElement;
const btnSalvar = document.getElementById("btn-salvar") as HTMLButtonElement;
const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao") as HTMLButtonElement;
const listaEl = document.getElementById("lista-avisos") as HTMLUListElement;
const btnSair = document.getElementById("btn-sair") as HTMLButtonElement;
const conteudo = document.getElementById("conteudo") as HTMLElement;
let avisoEmEdicao: string | null = null;

function mostrarStatus(msg: string, tipo: "erro" | "info" | "ok"): void {
  statusEl.textContent = msg; // textContent: nunca innerHTML
  statusEl.className = `status ${tipo}`;
  statusEl.hidden = msg === "";
}

function tratarErro(e: unknown): void {
  // api.ts apaga o jwt quando a API responde 401 (token expirado): pedir login de novo
  if (!logado()) {
    window.location.href = "login.html";
    return;
  }
  mostrarStatus(mensagemDeErro(e), "erro");
}

function criar(tag: string, classe: string, texto: string): HTMLElement {
  const e = document.createElement(tag);
  e.className = classe;
  e.textContent = texto;
  return e;
}

function cancelarEdicaoAviso(): void {
  avisoEmEdicao = null;
  form.reset();
  regiao.disabled = false;
  btnSalvar.textContent = "Publicar aviso";
  btnCancelarEdicao.hidden = true;
}

function iniciarEdicaoAviso(aviso: Aviso): void {
  avisoEmEdicao = aviso.documentId;
  titulo.value = aviso.titulo;
  mensagem.value = aviso.mensagem;
  geral.checked = aviso.geral;
  regiao.value = aviso.geral ? "" : aviso.regiao?.documentId ?? "";
  regiao.disabled = aviso.geral;
  btnSalvar.textContent = "Salvar alterações";
  btnCancelarEdicao.hidden = false;
  mostrarStatus("", "info");
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  titulo.focus();
}

function renderizar(avisos: Aviso[]): void {
  listaEl.replaceChildren();
  if (avisos.length === 0) {
    listaEl.appendChild(criar("li", "vazio", "Nenhum aviso cadastrado."));
    return;
  }
  for (const a of avisos) {
    const li = document.createElement("li");
    li.className = "card";
    li.appendChild(criar("h3", "card-titulo", a.titulo));
    li.appendChild(criar("p", "card-texto", a.mensagem));

    const rodape = document.createElement("div");
    rodape.className = "card-rodape";
    rodape.appendChild(
      criar("span", a.geral ? "tag tag-geral" : "tag", a.geral ? "Geral" : a.regiao?.nome ?? "Região")
    );

    const btnEditar = criar("button", "btn", "Editar") as HTMLButtonElement;
    btnEditar.type = "button";
    btnEditar.addEventListener("click", () => iniciarEdicaoAviso(a));
    rodape.appendChild(btnEditar);

    const btn = criar("button", "btn btn-perigo", "Apagar") as HTMLButtonElement;
    btn.type = "button";
    btn.addEventListener("click", async () => {
      if (!window.confirm(`Apagar o aviso "${a.titulo}"?`)) return;
      btn.disabled = true;
      try {
        await apagarAviso(a.documentId);
        if (avisoEmEdicao === a.documentId) cancelarEdicaoAviso();
        mostrarStatus("Aviso apagado.", "ok");
        await recarregarLista();
      } catch (e) {
        btn.disabled = false;
        tratarErro(e);
      }
    });
    rodape.appendChild(btn);
    li.appendChild(rodape);
    listaEl.appendChild(li);
  }
}

async function recarregarLista(): Promise<void> {
  renderizar(await listarAvisos());
}

geral.addEventListener("change", () => {
  regiao.disabled = geral.checked;
  if (geral.checked) regiao.value = "";
});

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const t = titulo.value.trim();
  const m = mensagem.value.trim();
  if (!t || !m) {
    mostrarStatus("Preencha o título e a mensagem.", "erro");
    return;
  }
  if (!geral.checked && regiao.value === "") {
    mostrarStatus("Escolha uma região ou marque o aviso como geral.", "erro");
    return;
  }
  btnSalvar.disabled = true;
  btnCancelarEdicao.disabled = true;
  try {
    const dados = {
      titulo: t,
      mensagem: m,
      geral: geral.checked,
      regiaoDocumentId: geral.checked ? null : regiao.value,
    };
    if (avisoEmEdicao === null) {
      await criarAviso(dados);
      cancelarEdicaoAviso();
      mostrarStatus("Aviso criado com sucesso.", "ok");
    } else {
      await atualizarAviso(avisoEmEdicao, dados);
      cancelarEdicaoAviso();
      mostrarStatus("Aviso atualizado com sucesso.", "ok");
    }
    await recarregarLista();
  } catch (e) {
    tratarErro(e);
  } finally {
    btnSalvar.disabled = false;
    btnCancelarEdicao.disabled = false;
  }
});

btnCancelarEdicao.addEventListener("click", () => {
  cancelarEdicaoAviso();
  mostrarStatus("", "info");
});

btnSair.addEventListener("click", () => {
  sair();
  window.location.href = "login.html";
});

async function iniciar(): Promise<void> {
  // só Administrador entra; senão exigirPapel() manda para login.html
  exigirPapel(PAPEL_ADMIN);
  if (!logado() || !temPapel(PAPEL_ADMIN)) return;

  conteudo.hidden = false;
  try {
    const [regioes, avisos] = await Promise.all([listarRegioes(), listarAvisos()]);
    for (const r of regioes) {
      const o = document.createElement("option");
      o.value = r.documentId;
      o.textContent = r.nome;
      regiao.appendChild(o);
    }
    renderizar(avisos);
  } catch (e) {
    tratarErro(e);
  }
}

void iniciar();
