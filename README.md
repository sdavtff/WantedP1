# Site Wanted P1 — Hostinger

Site da Wanted P1 com login pela conta Roblox. Funciona em qualquer plano de hospedagem da Hostinger (PHP + cURL, que já vêm ativos).

## Configuração única (faça uma vez só)

### 1. Coloque o projeto no GitHub
1. Crie uma conta em https://github.com.
2. Clique em **New repository**, dê o nome `wanted-p1-site` e deixe como **Public** (é mais simples; não há nada secreto nos arquivos).
3. Clique em **uploading an existing file** e arraste todos os arquivos deste zip (incluindo as pastas `api` e o arquivo `.htaccess`). Confirme com **Commit changes**.

### 2. Ligue o GitHub à Hostinger
1. No hPanel, abra o site → **Avançado → GIT**.
2. Em **Repositório**, cole `https://github.com/SEU-USUARIO/wanted-p1-site.git`.
3. **Branch:** `main`. **Diretório:** deixe vazio (vai para a `public_html`).
   A `public_html` precisa estar vazia. Se houver o arquivo padrão da Hostinger, apague antes.
4. Clique em **Criar** e depois em **Implantar** (Deploy).

### 3. Ative a atualização automática
1. Na mesma tela GIT, clique em **Implantação automática** e copie a **URL do webhook**.
2. No GitHub, no repositório: **Settings → Webhooks → Add webhook**.
3. Cole a URL em **Payload URL**, deixe o resto como está e salve.

Pronto. A partir daqui, toda vez que um arquivo for alterado no GitHub, a Hostinger atualiza o site sozinha em alguns segundos.

### 4. Ative o SSL
No hPanel, em **Segurança → SSL**, ative o certificado gratuito. O login só funciona com `https://`.

## Como atualizar o site depois
Altere ou envie o arquivo direto no GitHub (pelo site ou app) e confirme. Não precisa mexer na Hostinger.

## Chave de segurança
Não há nada para configurar. No primeiro login, o servidor cria sozinho uma chave aleatória no arquivo `wp1_secret.php`, fora da pasta pública. Ela não vai para o GitHub e não é apagada nas atualizações. Se um dia quiser deslogar todo mundo, apague esse arquivo pelo Gerenciador de Arquivos da Hostinger.

## Estrutura
```
*.html            páginas do site
styles.css        visual compartilhado
app.js            cabeçalho, rodapé, menu do jogador e formulário (CONFIG no topo)
logo.png
.htaccess         HTTPS obrigatório e bloqueio de arquivos internos
api/auth/start.php    procura o usuário e gera o código
api/auth/verify.php   confere o código no perfil e cria a sessão
api/auth/me.php       informa quem está logado (com avatar)
api/auth/logout.php   encerra a sessão
api/_lib/core.php     sessão assinada e chamadas à API do Roblox (bloqueado para acesso direto)
```

## Limites conhecidos
- O filtro do Roblox às vezes troca palavras por `####`. Nesse caso o jogador toca em "Trocar usuário" e gera outro código.
- A descrição do perfil pode levar alguns segundos para atualizar depois de salva.
- O formulário de sugestões ainda não salva em lugar nenhum.
