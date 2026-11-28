import { logado, sair, temPapel } from './auth.js';

const btnEntrar = document.getElementById('entrar') as HTMLAnchorElement;
const btnAvisos = document.getElementById('avisos') as HTMLAnchorElement;
const btnAdmin = document.getElementById('admin') as HTMLAnchorElement;
const btnColetor = document.getElementById('coletor') as HTMLAnchorElement;
const btnSair = document.getElementById('sair') as HTMLButtonElement;

if (logado()) {
    btnEntrar.hidden = true;
    btnAvisos.hidden = false;
    btnSair.hidden = false;

    if (temPapel('Administrador')) {
        btnAdmin.hidden = false;
    }

    if (temPapel('Coletor')) {
        btnColetor.hidden = false;
    }
}

btnSair.addEventListener('click', () => {
    sair();
    window.location.href = 'index.html';
});