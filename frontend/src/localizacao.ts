// Pessoa 2: ver a posição do caminhão (usuário logado)
import { chamarAPI } from './api.js';
import { logado } from './auth.js';

type Coleta = {
  documentId: string;
  latitude: number | string | null;
  longitude: number | string | null;
  observacao?: string | null;
  regiao?: { id: number | string; nome: string } | null;
};

const msg = document.getElementById('msg-caminhao') as HTMLParagraphElement;
const div = document.getElementById('coletas') as HTMLDivElement;
const select = document.getElementById('regiao') as HTMLSelectElement;
let ultimaAssinatura = '';

function mostrarErro(texto: string) {
  msg.className = 'erro';
  msg.textContent = texto;
}

function criarMapa(latitude: number, longitude: number): HTMLIFrameElement {
  const d = 0.005;
  const iframe = document.createElement('iframe');
  iframe.className = 'mapa';
  iframe.title = 'Posição do caminhão';
  iframe.src =
    'https://www.openstreetmap.org/export/embed.html' +
    '?bbox=' + (longitude - d) + ',' + (latitude - d) + ',' + (longitude + d) + ',' + (latitude + d) +
    '&layer=mapnik&marker=' + latitude + ',' + longitude;
  return iframe;
}

async function carregarColetas() {
  // se o token venceu, o api.ts apaga ele, então confere de novo aqui
  if (!logado()) {
    div.textContent = '';
    ultimaAssinatura = '';
    msg.className = '';
    msg.textContent = 'Entre na sua conta para ver a posição do caminhão.';
    return;
  }

  try {
    const resposta = await chamarAPI('/coletas?filters[status_coleta][$eq]=em_andamento&populate=regiao');
    let lista: Coleta[] = resposta.data;

    // se escolheu uma região lá em cima, mostra só dela
    if (select.value != '') {
      lista = lista.filter((c) => c.regiao && c.regiao.id == select.value);
    }

    msg.className = '';

    if (lista.length == 0) {
      div.textContent = '';
      ultimaAssinatura = '';
      msg.textContent = 'Nenhuma coleta em andamento agora.';
      return;
    }

    msg.textContent = 'Atualizado às ' + new Date().toLocaleTimeString();

    const assinatura = JSON.stringify(
      lista.map((c) => [c.documentId, c.latitude, c.longitude, c.observacao])
    );
    if (assinatura === ultimaAssinatura) return;
    ultimaAssinatura = assinatura;
    div.textContent = '';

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
        caixa.appendChild(criarMapa(lat, lng));

        const link = document.createElement('a');
        link.href = 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lng + '#map=17/' + lat + '/' + lng;
        link.target = '_blank';
        link.textContent = 'Abrir mapa maior';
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
    ultimaAssinatura = '';
    mostrarErro('Erro ao carregar a posição do caminhão');
  }
}

select.addEventListener('change', carregarColetas);

carregarColetas();
setInterval(carregarColetas, 15000); // atualiza a cada 15 segundos
