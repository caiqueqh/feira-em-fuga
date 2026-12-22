# Feira em Fuga

Corrida de plataforma no navegador: contra bots, treino livre ou online, até 4 pessoas por sala.

## Testar no seu computador
1. Instale o Node.js 18 ou mais novo (nodejs.org).
2. Nesta pasta, rode `npm install` e depois `npm start`.
3. Abra http://localhost:3000.

Para jogar com quem está na mesma rede, a outra pessoa abre `http://IP-DO-SEU-PC:3000`.

## Subir para a internet
Precisa de uma hospedagem que rode Node.js e aceite WebSocket (Render, Railway, Fly.io ou um VPS). Hospedagem só de arquivos, como GitHub Pages, roda contra bots e treino, sem online.

1. Coloque esta pasta em um repositório do GitHub (sem a pasta `node_modules`).
2. Na hospedagem, crie um serviço web a partir do repositório.
3. Comando de build: `npm install`. Comando de início: `npm start`.
4. Abra o endereço que ela der, escolha "Online com amigos", crie a sala e mande o link. Ninguém precisa de conta.

A porta vem da variável `PORT`, que essas hospedagens definem sozinhas. Use uma única instância: as salas ficam na memória, então reiniciar o servidor encerra as partidas. Escolha uma região perto dos jogadores para ter menos atraso.

## Arquivos
- `server.js`: salas e partidas online
- `public/sim.js`: física, pistas, itens e bots
- `public/arte.js`: desenho dos corredores, itens e cenário
- `public/jogo.js`: tela, som, teclas, menu e conexão
- `public/index.html`: página
- `public/outfit.woff2`: fonte Outfit, licença livre em `outfit-LICENCA.txt`
