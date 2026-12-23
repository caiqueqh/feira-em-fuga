# Bicho Solto

Corrida de plataforma no navegador: contra bots, treino livre ou multiplayer de 2 a 4 pessoas.

## Como o multiplayer funciona
- **Direta (recomendada):** quem cria a sala hospeda. O servidor só apresenta os jogadores; depois os dados vão direto de um para o outro. Na mesma rede, vai pela rede local.
- Se a rede de alguém não permitir a ligação direta, só essa pessoa passa pelo servidor.
- **Servidor:** a partida inteira roda no servidor. O atraso depende da distância até ele.
- O link copiado na sala é um convite: quem abre só escreve o nome (se ainda não tiver) e cai direto nela. Quem fecha a página sai da sala na hora.
- O ping de cada um aparece no placar do topo. O tipo de conexão aparece na sala de espera.

## Jogar na mesma rede, sem internet
1. Instale o Node.js 18 ou mais novo (nodejs.org).
2. No Windows, abra `iniciar-no-meu-pc.bat`. Em outros sistemas, rode `npm install` e `npm start` nesta pasta.
3. A janela mostra dois endereços. Você abre `http://localhost:3000`; os amigos na mesma rede abrem o endereço "Na mesma rede". Se o Windows perguntar sobre o firewall, permita em redes privadas.

A primeira vez precisa de internet, para o `npm install`.

## Colocar na internet
Precisa de uma hospedagem que rode Node.js e aceite WebSocket (Render, Railway ou um VPS). No Render, o arquivo `render.yaml` já traz tudo configurado. Use uma única instância: as salas ficam na memória, então reiniciar o servidor encerra as salas.

## Arquivos
- `server.js`: salas, apresentação dos jogadores e partidas no modo Servidor
- `public/sim.js`: física, pistas, itens e bots
- `public/arte.js`: desenho dos bichos, itens e cenários
- `public/rede.js`: conexão direta e pelo servidor
- `public/jogo.js`: tela, som, teclas e menus
- `public/index.html`: página
- `public/outfit.woff2`: fonte Outfit, licença livre em `outfit-LICENCA.txt`
