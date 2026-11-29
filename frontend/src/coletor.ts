// Pessoa 1: tela do coletor (iniciar e encerrar coleta, enviar posição)
import {exigirPapel , usuario , sair} from './auth.js';
import {chamarAPI} from './api.js';
const iniciarColetaBtn = document.getElementById('iniciar-coleta') as HTMLButtonElement;
const botaoSair = document.getElementById('sair') as HTMLButtonElement;
const mensagem = document.getElementById('mensagem') as HTMLParagraphElement;
const select = document.getElementById('bairros') as HTMLSelectElement;
let coletaId: string | null = null;
let watchId: number | null = null;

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
        const select = document.getElementById('bairros') as HTMLSelectElement;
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

botaoSair.addEventListener('click', () => {
  if(sair()){
    window.location.href = 'login.html';
  }

});
function posicaoAtual(posicao: GeolocationPosition): void {
const latitude = posicao.coords.latitude;
const longitude = posicao.coords.longitude;

console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
}

function iniciarColeta():void{


try{
  if (navigator.geolocation){
   
  }


} catch (error){

}



}

iniciarColetaBtn.addEventListener('click', () => {

  const watchId = navigator.geolocation.watchPosition((position) => {
    posicaoAtual(position);
  });
  

});