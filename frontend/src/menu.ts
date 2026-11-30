import { logado, sair, temPapel , usuario} from './auth.js';

const btnEntrar = document.getElementById('entrar') as HTMLAnchorElement;
const btnAvisos = document.getElementById('avisos') as HTMLAnchorElement;
const btnAdmin = document.getElementById('admin') as HTMLAnchorElement;
const btnColetor = document.getElementById('coletor') as HTMLAnchorElement;
const btnSair = document.getElementById('sair') as HTMLButtonElement;
const span = document.getElementById('username') as HTMLSpanElement;
const usuarioLogado = usuario();
if (logado()) {
    btnEntrar.hidden = true;
    btnAvisos.hidden = false;
    btnSair.hidden = false;
    span.textContent = `${usuarioLogado.username}`;

    if (temPapel('Administrador')) {
        btnAdmin.hidden = false;
    }

    if (temPapel('Coletor')) {
        btnColetor.hidden = false;
    }
}

btnSair.addEventListener('click', () => {
    sair();
    window.location.href = 'login.html';
});