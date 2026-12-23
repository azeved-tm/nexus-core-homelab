# NEXUS CORE Homelab · Universal 0.3.1

**[Primeira instalação — comece aqui](#primeira-instalação)** · [Já tenho uma versão anterior](ATUALIZAR.md) · [Guia ilustrado em PDF](docs/NEXUS-CORE-guia.pdf)

Veja quais serviços dependem de cada computador ou servidor e simule o que pode parar durante uma manutenção. A primeira tela traz uma demonstração fictícia. Você pode testar sem conta, senha ou conexão com equipamentos.

<a id="instale-e-execute"></a>

## Primeira instalação

**Você pode instalar diretamente a versão 0.3.1, mesmo se nunca usou o NEXUS.** Não precisa instalar as versões 0.2 ou 0.3.0 antes. Esta edição é uma candidata de piloto (pré-release), não uma versão de produção.

Escolha **uma** opção. No computador, basta um navegador atualizado; não precisa baixar o código-fonte, instalar Python/Node.js ou configurar um servidor.

| Meu aparelho | O que abrir | Como começar |
| --- | --- | --- |
| **Computador** | **[Baixar ZIP para computador](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Computador-0.3.1.zip)** | Abra **Downloads**. No Windows, clique com o botão direito no ZIP e escolha **Extrair Tudo**. No Mac, dê dois cliques no ZIP. No Linux, escolha **Extrair aqui**. Abra a pasta extraída e dê dois cliques em **NEXUS-CORE.html**. |
| **Celular ou tablet Android 8 ou superior** | **[Baixar APK do Android](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Piloto-0.3.1.apk)** | Com o WebView atualizado, abra **Arquivos → Downloads → NEXUS-Piloto-0.3.1.apk**. Confira a origem, toque em **Instalar → Abrir**. O ícone se chama **NEXUS RC**. |
| **iPhone ou iPad** | **[Baixar ZIP web (para o administrador)](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Web-0.3.1.zip)** | Com os seis arquivos publicados em HTTPS privado autorizado, abra o endereço no **Safari → Compartilhar → Adicionar à Tela de Início → Adicionar**. Se não tiver endereço, siga o [guia de instalação web](nexus-core-universal/PILOTO.md#6-web-iphone-e-ipad). |
| **Só quero experimentar** | **[Baixar demo HTML](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Universal-demo.html)** | Abra no navegador. A demonstração usa cenários fictícios; não use este arquivo como inventário de produção. |

Antes de abrir ou instalar, confira o SHA-256 dos arquivos em [SHA256.txt](SHA256.txt) e siga as [instruções de conferência](ATUALIZAR.md#conferir). Se o Android solicitar permissão para instalar, conceda somente ao instalador de confiança pelo tempo necessário. Respeite os bloqueios do aparelho.

**Já tem uma versão anterior?** Preserve seus dados e siga o [guia de atualização](ATUALIZAR.md), em vez de iniciar outro inventário.

**Deu certo?** Procure **Visão geral** e o indicador **Demo**. Em **Ajustes**, role até o fim e confira **Universal 0.3.1 · Candidata**. Esta edição é um piloto.

![Tela da versão 0.3.1 em Demo com três servidores fictícios e seus serviços](docs/universal-031-mapa.png)

## Faça seu primeiro teste

1. Na **Demo**, selecione **Orion-02** no mapa. No celular, use as setas para mudar de servidor.
2. Toque em **Simular queda**. **Arquivos** e **Banco de dados** entram em risco. **Backup** já estava indisponível. A simulação preserva as observações e não desliga nada.
3. Toque em **Encerrar simulação** para voltar ao mapa.

## Use seu próprio inventário

Selecione **Demo → Usar inventário local**. Em tela pequena, procure em **Ajustes**. Quando aparecer **Local**, adicione um host (a máquina que hospeda o serviço) e depois um serviço. Vincule os dois apenas se conhecer essa relação.

No computador, para treinar em um perfil vazio, abra **Integrações → Escolher JSON → Abrir arquivos**. Selecione **Exemplo-ficticio.json** na pasta extraída. Confira e toque em **Importar seleção**. O resultado é um host e dois serviços. Separe o perfil de treino do perfil de trabalho.

**Guarde uma cópia** em **Integrações → Exportar inventário → Salvar JSON v2**. O navegador pode perder os dados se você limpar o perfil, usar uma janela anônima ou mudar o arquivo de lugar. Guarde o JSON em local privado.

## Quero ver os dados mais recentes

Com uma leitura ativa, toque na faixa colorida acima do mapa e escolha **Atualizar agora**. Confira o horário da coleta. Com um arquivo importado manualmente, importe uma cópia mais recente. O ZIP para computador funciona com importação manual. Para uma fonte automática, consulte o [guia de integrações](docs/integracoes.md).

<img src="docs/universal-031-atualizar.png" alt="Menu da leitura simulada com Atualizar agora" width="370">

[Passo a passo de uso](GUIA-DE-USO.md) · [Atualizar ou voltar à versão anterior](ATUALIZAR.md) · [Notas da versão](https://github.com/azeved-tm/nexus-core-homelab/releases/tag/v0.3.1) · [Histórico](CHANGELOG.md)

<details>
<summary>Administração, integrações, código e edição anterior 0.2</summary>

[Guia de operação](GUIDELINE.md) · [Instalação Universal](nexus-core-universal/PILOTO.md) · [Como contribuir](CONTRIBUTING.md) · [Baixar o código](https://github.com/azeved-tm/nexus-core-homelab/archive/refs/heads/main.zip) · [Prévia de telas](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-Universal-demo.html)


## Como executar pelo código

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

[Demo do computador 0.2](NEXUS-CORE-demo.html) · [Manrope](ui/Manrope-LICENSE.txt) · [IBM Plex](ui/Plex-LICENSE.txt)

Os avisos de licença das fontes se aplicam a elas. O projeto ainda não define uma licença geral para o código.

</details>

**Mantenedor editorial e técnico — Douglas Lima de Azevedo (@azeved-tm)**
