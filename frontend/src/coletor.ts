// Pessoa 1: tela do coletor (iniciar e encerrar coleta, enviar posição)
import {exigirPapel , usuario , sair , logado } from './auth.js';
import {chamarAPI} from './api.js';
const iniciarColetaBtn = document.getElementById('iniciar-coleta') as HTMLButtonElement;
const botaoSair = document.getElementById('sair') as HTMLButtonElement;
const mensagem = document.getElementById('mensagem') as HTMLParagraphElement;
const select = document.getElementById('bairros') as HTMLSelectElement;
let coletaId: string | null = null;
let watchId: number | null = null;
let ultimoEnvio = 0;


const Vlogin = exigirPapel('Coletor');

if (Vlogin){

   const usuarioLogado = usuario() ;
   if(usuarioLogado!== null){
     const span = document.getElementById('username') as HTMLSpanElement;
     span.textContent = `${usuarioLogado.username}`;
     carregarRegioes();
   }else{
        window.location.href = 'login.html';
   }
  

}

async function carregarRegioes (): Promise<void>{
 
    try {
       
        const regioes =  await chamarAPI('/regioes');
        for (const regiao of regioes.data){
            const option = document.createElement('option');
             option.textContent = regiao.nome;
             option.value = regiao.documentId;
             select.appendChild(option);

    }

    }
    catch (error){

       mostrarMensagem(error instanceof Error ? error.message : 'Erro desconhecido');
      
       
    }

  
}
function mostrarMensagem(texto: string) {
  mensagem.textContent = texto;
}

function atualizarTela(emAndamento: boolean): void {
  iniciarColetaBtn.textContent = emAndamento ? 'Encerrar Coleta' : 'Iniciar Coleta';
  iniciarColetaBtn.className = emAndamento ? 'btn btn-danger btn-lg' : 'btn btn-success btn-lg';
  select.disabled = emAndamento;
}

function pararGps(): void {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

async function posicaoAtual(posicao: GeolocationPosition): Promise <void> {
if (coletaId === null) return;
if (Date.now() - ultimoEnvio < 10000) return;
ultimoEnvio = Date.now();

const latitude = posicao.coords.latitude;
const longitude = posicao.coords.longitude;

try{
  await chamarAPI(`/coletas/${coletaId}`, 'PUT', { data: {latitude, longitude} });
  

}catch (error){
  if (!logado()) {        
      pararGps();
      window.location.href = 'login.html';
      return;
    }
    mostrarMensagem(error instanceof Error ? error.message : 'Erro ao enviar posição');

}

}

async function iniciarColeta():Promise<void> {
  try 
  {
    if (select.value === '') {
      mostrarMensagem('Escolha um bairro.');
      return;
    }
    if (!navigator.geolocation) {
      mostrarMensagem('Seu navegador não tem GPS.');
      return;
    }
    iniciarColetaBtn.disabled = true;

    const resposta = await chamarAPI('/coletas', 'POST', {
      data: { regiao: select.value, data: new Date().toISOString().slice(0, 10), status_coleta: 'em_andamento' }
    });
    coletaId = resposta.data.documentId;
    
    watchId = navigator.geolocation.watchPosition( (position) => { posicaoAtual(position); }, () => {
        mostrarMensagem('Não foi possível obter a localização. Permita o acesso ao GPS.');
      }
    );
   

    atualizarTela(true);
    mostrarMensagem('');
  }
  catch (error)
  {
    mostrarMensagem(error instanceof Error ? error.message : 'Erro desconhecido');
  } finally {
    iniciarColetaBtn.disabled = false;
  }

}


iniciarColetaBtn.addEventListener('click', () => {

  if (coletaId === null) {
    iniciarColeta();
  } else {
    encerrarColeta();
  }
  

});

async function encerrarColeta(): Promise<void> {
  iniciarColetaBtn.disabled = true;
  try{
    pararGps();
    await chamarAPI(`/coletas/${coletaId}`, 'PUT', { data: { status_coleta: 'concluida' } });
    coletaId = null;
    atualizarTela(false);
    mostrarMensagem('Coleta encerrada.');

  }catch(error){
       mostrarMensagem(error instanceof Error ? error.message : 'Erro ao encerrar');


  }finally{
     iniciarColetaBtn.disabled = false;
  }


}

botaoSair.addEventListener('click', async () => {
  if (coletaId !== null) {
    await encerrarColeta();
  }
  if (sair()) {
    window.location.href = 'login.html';
  }
});