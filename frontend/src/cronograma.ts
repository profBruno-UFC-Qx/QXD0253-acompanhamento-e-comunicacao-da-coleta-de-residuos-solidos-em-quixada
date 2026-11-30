// Pessoa 2: região e cronograma (área pública)
import { chamarAPI } from './api.js';

const select = document.getElementById('regiao') as HTMLSelectElement;
const msg = document.getElementById('msg') as HTMLParagraphElement;
const tabela = document.getElementById('tabela') as HTMLTableElement;
const corpo = document.getElementById('corpo') as HTMLTableSectionElement;

// ordem e nome bonito, o Strapi manda sem acento
const dias = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const nomesDias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

function mostrarErro(texto: string) {
  msg.className = 'erro';
  msg.textContent = texto;
}

async function carregarRegioes() {
  try {
    const resposta = await chamarAPI('/regioes?sort=nome');
    const regioes = resposta.data;

    if (regioes.length == 0) {
      msg.textContent = 'Nenhuma região cadastrada';
      return;
    }

    for (let i = 0; i < regioes.length; i++) {
      const opcao = document.createElement('option');
      opcao.value = regioes[i].id;
      opcao.textContent = regioes[i].nome;
      select.appendChild(opcao);
    }
  } catch (e) {
    mostrarErro('Erro ao carregar as regiões');
  }
}

async function carregarCronograma() {
  corpo.textContent = '';
  tabela.style.display = 'none';
  msg.className = '';
  msg.textContent = '';

  if (select.value == '') return;

  try {
    const resposta = await chamarAPI('/cronogramas?filters[regiao][id][$eq]=' + select.value);
    let lista = resposta.data;

    // tira os que estão desativados
    lista = lista.filter((c: any) => c.ativo !== false);

    if (lista.length == 0) {
      msg.textContent = 'Sem cronograma para essa região';
      return;
    }

    lista.sort((a: any, b: any) => {
      if (a.dia_semana != b.dia_semana) {
        return dias.indexOf(a.dia_semana) - dias.indexOf(b.dia_semana);
      }
      return a.horario_inicio.localeCompare(b.horario_inicio);
    });

    for (let i = 0; i < lista.length; i++) {
      const linha = document.createElement('tr');

      const dia = document.createElement('td');
      dia.textContent = nomesDias[dias.indexOf(lista[i].dia_semana)];

      let textoHora = lista[i].horario_inicio.slice(0, 5);
      if (lista[i].horario_fim) {
        textoHora = textoHora + ' às ' + lista[i].horario_fim.slice(0, 5);
      }
      const hora = document.createElement('td');
      hora.textContent = textoHora;

      linha.appendChild(dia);
      linha.appendChild(hora);
      corpo.appendChild(linha);
    }

    tabela.style.display = 'table';
  } catch (e) {
    mostrarErro('Erro ao carregar o cronograma');
  }
}

select.addEventListener('change', carregarCronograma);

carregarRegioes();
