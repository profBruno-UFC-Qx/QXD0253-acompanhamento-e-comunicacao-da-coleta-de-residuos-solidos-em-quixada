# :package: Entrega Final

## :computer: Como executar o projeto

Pré-requisitos: Node.js (testado com v24.19.0) e npm 11.

**1. Backend (Strapi 5)**

```bash
cd backend
npm install
cp .env.example .env
npm run develop
```

O banco SQLite em `backend/.tmp/data.db` é local e não está versionado. Em uma instalação
limpa, configure os papéis, usuários e dados de teste pelo painel do Strapi. A API fica em
http://localhost:1337/api e o painel em http://localhost:1337/admin.

**2. Frontend (HTML, CSS e TypeScript)**

Em outro terminal, na raiz do repositório:

```bash
cd frontend
npm install
npx tsc
python3 -m http.server 8000
```

Abra http://localhost:8000/index.html. Não abra os arquivos por `file://`, pois os módulos
do navegador não carregam assim. A pasta `dist/` é gerada pelo `npx tsc`.

## :key: Credenciais de acesso para teste

| Perfil | Login (e-mail) | Senha |
|---|---|---|
| Visitante (área pública) | sem login | Não se aplica |
| Usuário logado | usuario@gmail.com |q7uY!R@P;LzB6q |
| Coletor | coletor@gmail.com | 4vK!5&wC79j4B>+ |
| Administrador | administrador@gmail.com | Z!Dx=~SU#%@5iaa|
| Painel do Strapi (/admin) | e-mail configurado localmente | Solicite as credenciais ao responsável pela configuração local |

O visitante vê regiões e cronogramas. O usuário logado também vê avisos e a posição do
caminhão. O coletor inicia e encerra coletas enviando a posição. O administrador cria,
edita e apaga avisos e regiões.

## :robot: Uso de ferramentas de Inteligência Artificial

## :robot: Uso de ferramentas de Inteligência Artificial

- Ronaldo: usei o Claude (Anthropic) durante o projeto: tirar dúvidas, revisar o código
  que escrevi, gerar os schemas do Strapi e sugerir trechos que adaptei (coletor, CRUD de
  Regiões, edição de avisos)
- Eduarda: não informou o uso até o fechamento da entrega.
- Nicollas: usei o Claude para estruturar o código e adaptá-lo ao api.ts e auth.ts do grupo.

## :construction: Maiores dificuldades encontradas

- Entender fetch, async/await e promessas, e o fluxo de login com JWT.
- Permissões do Strapi: erros 403 por papéis sem `find`/`me` e usuário com papel Public.
- Módulos ES no navegador (não funcionam em `file://`) e compilação do TypeScript.
- Git: branch protegida, conflitos de merge, `node_modules` e `dist` indo para o repositório.
- Testar dois papéis no mesmo navegador (o `localStorage` é compartilhado entre abas).
- Renomear o campo `status` para `status_coleta` no Strapi sem quebrar o front.

## :warning: Limitações conhecidas

- O seletor de região do formulário de aviso é carregado quando a página abre. Se uma região for criada, editada ou apagada durante a sessão, recarregue a página para atualizar as opções do seletor.
- O cronograma é gerenciado pelo painel do Strapi (`/admin`); no front é apenas consultado.
- Se o coletor fechar a aba sem encerrar a coleta, ela fica "em andamento" até ser encerrada no painel.
- A sessão expira após 6 horas (`accessTokenLifespan` em `backend/config/plugins.ts`).
- Não há tela de cadastro; os usuários são criados pelo painel do Strapi.

<!-- kit:fim-secoes-genericas -->

## :desktop_computer: Tecnologias e bibliotecas utilizadas

- Strapi 5 (Node.js, API REST, banco SQLite) com o plugin Users & Permissions (JWT)
- HTML5, CSS3 e TypeScript (compilado com `tsc`)
- Bootstrap 5.3.9 (CDN) nas telas do coletor e de login
- Fonte Nunito (Google Fonts)
- OpenStreetMap (mapa incorporado por `iframe`) e a API de Geolocalização do navegador
- Git e GitHub
