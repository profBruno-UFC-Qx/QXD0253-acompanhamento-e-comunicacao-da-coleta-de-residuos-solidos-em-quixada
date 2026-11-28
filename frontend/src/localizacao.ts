// Pessoa 2: ver a posição do caminhão (usuário logado)
import { chamarAPI } from './api.js';
import { logado } from './auth.js';

const msg = document.getElementById('msg-caminhao') as HTMLParagraphElement;
const div = document.getElementById('coletas') as HTMLDivElement;
const select = document.getElementById('regiao') as HTMLSelectElement;

function mostrarErro(texto: string) {
  msg.className = 'erro';
  msg.textContent = texto;
}

async function carregarColetas() {
  // se o token venceu, o api.ts apaga ele, então confere de novo aqui
  if (!logado()) {
    div.textContent = '';
    msg.className = '';
    msg.textContent = 'Entre na sua conta para ver a posição do caminhão.';
    return;
  }

  try {
    const resposta = await chamarAPI('/coletas?filters[status_coleta][$eq]=em_andamento&populate=regiao');
    let lista = resposta.data;

    // se escolheu uma região lá em cima, mostra só dela
    if (select.value != '') {
      lista = lista.filter((c: any) => c.regiao && c.regiao.id == select.value);
    }

    div.textContent = '';
    msg.className = '';

    if (lista.length == 0) {
      msg.textContent = 'Nenhuma coleta em andamento agora.';
      return;
    }

    msg.textContent = 'Atualizado às ' + new Date().toLocaleTimeString();

    for (let i = 0; i < lista.length; i++) {
      const c = lista[i];

      const caixa = document.createElement('div');
      caixa.className = 'coleta';

      const titulo = document.createElement('h3');
      titulo.textContent = c.regiao ? c.regiao.nome : 'Região não informada';
      caixa.appendChild(titulo);

      const pos = document.createElement('p');
      caixa.appendChild(pos);

      if (c.latitude == null || c.longitude == null) {
        pos.textContent = 'O caminhão ainda não enviou a posição.';
      } else {
        const lat = Number(c.latitude);
        const lng = Number(c.longitude);
        pos.textContent = 'Posição: ' + lat.toFixed(5) + ', ' + lng.toFixed(5);

        // no lugar de um mapa, abre no OpenStreetMap
        const link = document.createElement('a');
        link.href = 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lng + '#map=17/' + lat + '/' + lng;
        link.target = '_blank';
        link.textContent = 'Ver no mapa';
        caixa.appendChild(link);
      }

      if (c.observacao) {
        const obs = document.createElement('p');
        obs.textContent = 'Obs: ' + c.observacao;
        caixa.appendChild(obs);
      }

      div.appendChild(caixa);
    }
  } catch (e) {
    div.textContent = '';
    mostrarErro('Erro ao carregar a posição do caminhão');
  }
}

select.addEventListener('change', carregarColetas);

carregarColetas();
setInterval(carregarColetas, 15000); // atualiza a cada 15 segundos
