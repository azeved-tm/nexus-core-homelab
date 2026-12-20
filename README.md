# NEXUS CORE Homelab 0.3.1 · Piloto Universal

**Mantenedor editorial e técnico — Douglas Lima de Azevedo (@azeved-tm)**

Quais serviços podem parar se um host ficar indisponível? Use o mapa para conferir dependências, simular uma queda e decidir o que verificar primeiro. O estado exibido tem origem e horário. Uma dependência em risco pode continuar online.

**A versão 0.3.1 está disponível para avaliação.** Acompanhe uma fonte HTTPS privada, revise mudanças de inventário e retome uma sessão aprovada no Android. O APK instala em paralelo ao piloto anterior. A versão web atende também iPhone, iPad e computador. Consulte as [mudanças e pendências](CHANGELOG.md).

[Baixar APK Android](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-Piloto-0.3.1.apk) · [Baixar web](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-Web-0.3.1.zip) · [Baixar demo offline](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-Universal-demo.html) · [Código completo](https://github.com/azeved-tm/nexus-core-homelab/archive/refs/heads/main.zip) · [SHA-256](SHA256.txt)

[Guia de uso](GUIA-DE-USO.md) · [Guia do operador](GUIDELINE.md) · [Instalação Universal](nexus-core-universal/PILOTO.md) · [Integrações do computador](docs/integracoes.md) · [Contribuir](CONTRIBUTING.md)

## Experimente em dois minutos

1. Baixe a demo offline acima e abra o HTML salvo no navegador. Selecione Android, iPad, iPhone ou Desktop e use o controle de rotação. A prévia simula o tamanho da tela com dados fictícios.
2. Em **Integrações → Leitura simulada**, escolha 5 segundos. Toque em **Iniciar demonstração** e confirme em **Iniciar leitura**. Observe dois ciclos.
3. No cenário fictício Estúdio Nebulosa, abra **Nebulosa-01**. Compare o estado do host, o serviço **Arquivo de som** e a execução de **Transcrição**. Uma carga em execução sem teste direto fica **Não verificado**.
4. Toque na faixa da fonte e escolha **Simular desconexão**. A evidência continua visível, fica atrasada aos 10 segundos e expira aos 20. Reconecte a fonte fictícia. Para voltar ao início, restaure a demo.

A demonstração dispensa acesso à rede e credenciais. Para guardar um inventário, abra o aplicativo instalado ou o servidor local e escolha **Usar inventário local**. O modo Local grava dados no dispositivo. Comece em perfil descartável.

![Exemplo fictício do mapa do núcleo 0.2 com três hosts e seus serviços](docs/mapa.png)

<a id="instale-e-execute"></a>

## Escolha onde usar

Para executar os comandos, baixe o código completo, extraia em uma pasta nova e abra o terminal na pasta que contém `app.py`. Para instalar apenas a web, extraia o ZIP web em uma origem HTTPS privada já autorizada. Confira as somas antes de instalar. O núcleo SQLite 0.2 permanece disponível para compatibilidade com JSON v1.

| Opção | Requisito | Início |
| --- | --- | --- |
| Computador 0.2 | Python 3.10+ com SQLite | Na raiz, execute `python3 app.py`. No Windows use `py -3 app.py`. Abra [localhost:8765](http://localhost:8765). |
| Universal em navegador local | Python 3.10+ | Na raiz, execute `python3 -B nexus-core-universal/serve.py`. Abra [o aplicativo](http://127.0.0.1:8768/) ou [a prévia](http://127.0.0.1:8768/demo). |
| Android, celular ou tablet | Android 8+ com WebView atualizado | [Confira o hash](SHA256.txt) e instale [NEXUS RC](NEXUS-Piloto-0.3.1.apk) em aparelho autorizado. Preserve a instalação anterior. |
| iPhone, iPad e web instalada | Navegador com armazenamento local e origem HTTPS privada autorizada | Sirva apenas os seis arquivos de [web/](nexus-core-universal/web/). Abra no Safari e escolha **Compartilhar → Adicionar à Tela de Início**. |
| Coletor opcional | macOS ou Linux e Node.js 22+ | Consulte os comandos abaixo. O APK e a demo pronta dispensam Node.js. |

Os servidores locais atendem somente o próprio computador. Encerre com **Ctrl+C**. O núcleo usa `local.db` ao lado de `app.py`, sem autenticação nem criptografia própria. O Universal usa o armazenamento do aplicativo ou do navegador. Os dois inventários são independentes. Não exponha os servidores locais nem a pasta do projeto na rede.

## Monte e confira seu inventário

- **Cadastro.** Adicione um host e depois um serviço. Escolha um grupo. Vincule apenas quando houver comprovação. Em dúvida, deixe **Sem host**. Abra o host e simule uma queda. Confira o impacto potencial e encerre a simulação.
- **Importação no Universal.** Em **Local → Integrações → Escolher JSON**, selecione a [amostra v2 fictícia](nexus-core-universal/mobile/evidence.json), revise e importe. Repita. O perfil vazio deve terminar com um host, dois serviços e um vínculo. As datas fixas podem aparecer antigas.
- **Transferência.** Use **Exportar inventário** e guarde o v2 em local privado. Para o computador 0.2 use a opção v1, que perde métricas, alertas e evidência detalhada dos vínculos. Consulte o [guia de intercâmbio](GUIA-DE-USO.md) para o caminho inverso.
- **Leitura de estados.** Online e Indisponível confirmado são os últimos registros. Confira fonte, tipo e UTC. Serviço em risco precisa de verificação própria. No Universal, veja também **Ajustes → Histórico**. Dados antigos permanecem nos contadores.

## Integre uma origem autorizada

Teste primeiro o coletor sem rede. Na raiz da cópia, execute os comandos abaixo.

```sh
cd nexus-core-universal
node integrar.cjs --demo --uma
```

Espere dois hosts, três cargas, dois vínculos e um volume. O arquivo fica em `.nexus-ficticio/nexus-feed.json`. A demo do coletor tem um inventário próprio.

1. Para consultar uma fonte autorizada, nessa mesma pasta execute `node integrar.cjs --uma`. Na primeira execução, o assistente pede a origem HTTPS, o alias, o intervalo, a CA opcional e o segredo em entrada oculta. Use leitura mínima. O coletor consulta a API informada, sem varredura de rede.
2. Confira a cobertura e execute `node integrar.cjs` para repetir. Proteja `~/.nexus-privado`. O token do computador fica em arquivo local restrito. Mantenha essa pasta fora do Git e de diretórios servidos.
3. Transfira o JSON por canal privado ou use uma ponte HTTPS já autorizada que implemente o [contrato v2](nexus-core-universal/CONTRATO-V2.md). O coletor grava o arquivo local. A entrega automática ao tablet exige transporte separado.
4. Em **Local → Integrações → Atualização contínua**, escolha **Conectar e revisar**. No APK, use apenas o token de leitura da ponte. Confirme a CA privada, se necessária. A opção de retomada cifra o acesso com chave do Android Keystore após a revisão. Na web, a rota precisa estar na mesma origem com sessão autenticada.
5. Confira os itens e vínculos antes de **Iniciar leitura**. Em primeiro plano o padrão é 15 segundos, com atraso aos 30 e expiração aos 60. O cliente aguarda até 3 segundos de diferença de relógio sem alterar o horário recebido. A sincronização é periódica e não oferece alertas remotos.

## Se algo falhar

| Sinal | Próxima ação |
| --- | --- |
| A prévia não abre | Abra o arquivo extraído no navegador ou inicie `serve.py` e use o endereço da prévia no mesmo computador. |
| TLS recusado | Confira data, nome e cadeia da CA. Mantenha a verificação ativa. |
| 401 ou 403 | Encerre a leitura e valide o token e seu escopo com o responsável. |
| 404 ou HTML | Confira a rota privada `/nexus-feed.json`. O servidor da prévia não oferece essa rota. Use arquivo enquanto a ponte estiver indisponível. |
| Horário antigo ou desconexão | Compare o UTC da fonte e do aparelho. Verifique a coleta e o transporte separadamente. |
| Mudança de inventário ou vínculo | Revise a nova origem e os itens. Não descarte registros ausentes sem confirmação. |

## Atualização, retorno e limites

Antes de atualizar, pare o coletor e o servidor. Preserve o perfil, os arquivos anteriores e o banco fechado. Exporte o v2 e teste o retorno em perfil vazio. Instale em paralelo. Para reverter, encerre a sessão da candidata, volte ao perfil anterior e restaure o conjunto web completo se necessário. O JSON não recupera o histórico, a configuração nem a identidade de cada importação. Consulte o [procedimento detalhado](GUIDELINE.md).

Faltam testes da candidata 0.3.1 em Android físico por HTTPS sem USB e em iPhone e iPad físicos. Após reiniciar o Android, abra o aplicativo. A retomada é opcional e restrita a uma fonte HTTPS revisada. Alertas sem item associado e volumes apenas em percentual exigem consulta na origem.

Home Assistant, Prometheus, UniFi, Frigate, voz e Garagem continuam no planejamento. O coletor Universal reconhece cargas virtuais autorizadas do Proxmox. O conector do núcleo 0.2 consulta apenas nós.

[Guia ilustrado do computador](docs/NEXUS-CORE-guia.pdf) · [Demo do computador](NEXUS-CORE-demo.html) · [Manrope](ui/Manrope-LICENSE.txt) · [IBM Plex](ui/Plex-LICENSE.txt)

Os avisos de licença das fontes se aplicam a elas. O projeto ainda não define uma licença geral para o código.
