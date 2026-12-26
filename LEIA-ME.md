# Surto na Cidade: como colocar no ar

Esta pasta tem o jogo inteiro. Fontes, desenhos e salas vêm todos daqui.

## Como ele funciona

- **Um aparelho só:** não usa servidor. Depois da primeira visita, abre até sem internet e pode ser instalado no celular ou no computador.
- **Em sala:** o servidor só apresenta os aparelhos na entrada. Depois, cada celular fala direto com o aparelho do anfitrião.
- **Se a rede bloquear a ligação direta,** o aparelho passa sozinho a usar o servidor. A partida funciona do mesmo jeito, só gasta mais da cota.

O aparelho do anfitrião é o centro da sala. Deixe-o ligado, na tomada se possível, e com o jogo aberto na tela.

## Opção A: Cloudflare (recomendada)

O plano gratuito basta para uso em aula, e o jogo não "dorme".

1. Crie uma conta gratuita em cloudflare.com.
2. No painel, abra **Workers & Pages**, toque em **Create application** e escolha **GitHub**.
3. Escolha este repositório. O `wrangler.jsonc` precisa estar na raiz dele.
4. O nome do projeto precisa ser `surto-na-cidade`, igual ao que está no `wrangler.jsonc`.
5. Deixe o comando de construção (*build*) vazio e o de publicação (*deploy*) como `npx wrangler deploy`.
6. Toque em **Save and Deploy**. O endereço termina em `workers.dev`.

Depois disso, cada mudança enviada ao GitHub atualiza o jogo sozinha.

**Atenção:** o projeto precisa ser do tipo **Worker**. Se o endereço terminar em `pages.dev`, ele foi criado no Pages: o jogo abre num aparelho só, mas as salas não funcionam.

Sem GitHub, dá para fazer pelo terminal, nesta pasta: `npx wrangler deploy`. Ele pede para entrar na sua conta do Cloudflare e precisa do Node.js 22 ou mais novo.

Se a cota gratuita do dia acabar, novas entradas em salas param até as 21h de Brasília. Quem já está ligado direto continua jogando, e o modo de um aparelho não é afetado.

## Opção B: no seu computador, sem internet

1. Instale o Node.js 18 ou mais novo (nodejs.org).
2. Abra o terminal nesta pasta e escreva `node servidor.js`. Não precisa instalar mais nada.
3. O terminal mostra o endereço para este computador e para os celulares no mesmo Wi-Fi.

Algumas redes de escola não deixam um aparelho enxergar o outro. Nesse caso, use o roteador do seu celular ou a opção A. Por esse endereço local, o navegador não oferece instalar o jogo.

## Opção C: outro servidor

Qualquer hospedagem com Node.js serve, como um servidor da universidade. O comando é `npm start`. Use uma única instância, porque as salas ficam na memória.

## Mudar de lugar

Nada prende o jogo a uma hospedagem: copie esta pasta para outra e siga a opção correspondente. As páginas (`jogo/`) também podem ficar separadas do servidor. Nesse caso, escreva o endereço do servidor em `jogo/config.js`.

## Privacidade

- O jogo pede só um nome ou apelido. Ele não vai para arquivo nem banco de dados.
- Na ligação direta, os aparelhos da mesma sala conhecem o endereço de rede uns dos outros, como em uma chamada de vídeo.
- Para aparelhos de redes diferentes se acharem, o jogo consulta um serviço público do Cloudflare (STUN), que vê o endereço de rede do aparelho. Dá para trocar ou desligar em `jogo/config.js`.
- Quem tem o código entra na sala. Mostre só para a turma.

## O que há na pasta

- `jogo/`: páginas, desenhos e regras. `config.js` guarda os ajustes.
- `nucleo.js`: o ponto de encontro das salas, igual nas três opções.
- `cloudflare.js` e `wrangler.jsonc`: para a opção A.
- `servidor.js` e `ws/`: para as opções B e C.
- `licencas/`: Patrick Hand e Grenze Gotisch (SIL Open Font License 1.1) e a biblioteca ws (MIT).
