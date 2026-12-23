# Como atualizar o NEXUS CORE para a 0.3.1

[Primeira instalação](README.md) · [Guia com imagens, página 4](docs/NEXUS-CORE-guia.pdf) · [Ajuda técnica](GUIDELINE.md)

Este guia é para quem já usa uma versão do NEXUS. Se nunca instalou, comece pela [primeira instalação](README.md#primeira-instalação); você não precisa de uma versão anterior.

**Abra Ajustes e role até o fim.** Já aparece **Universal 0.3.1**? Você está na versão deste guia. Para trazer uma coleta nova, vá direto a [Atualizar os dados](#dados). A instalação de versões é manual.

<img src="docs/universal-031-versao.png" width="380" alt="Ajustes com a versão Universal 0.3.1 no rodapé">

## 1. Guarde os dados antes de começar

- **Só usou a Demo?** Vá para a etapa 2.
- **Usa o inventário Local?** Abra **Integrações → Exportar inventário → Salvar JSON v2**. Se houver apenas v1, guarde essa opção. Confira se o arquivo foi salvo e preserve a instalação antiga. O JSON é legível e deve ficar em uma pasta privada.
- **Usa o computador 0.2 com banco de dados?** Pare o servidor com **Ctrl+C** e guarde uma cópia da pasta com o banco fechado. Siga a [transferência da seção 4](GUIA-DE-USO.md#transferencia) para gerar o JSON. Preserve o original.
- **Usa leitura automática?** Anote o horário e os totais. Preserve a fonte e o perfil originais. Encerre a leitura antes de trocar de versão.

<img src="docs/universal-031-exportar.png" width="420" alt="Opções de exportação do inventário local">

## 2. Escolha seu aparelho

### Android

1. [Baixe o APK 0.3.1](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Piloto-0.3.1.apk) no aparelho autorizado. Mantenha o aplicativo anterior instalado.
2. Abra **Arquivos → Downloads → NEXUS-Piloto-0.3.1.apk**. Confira a procedência. Toque em **Instalar → Abrir**. Se o sistema bloquear a instalação, consulte o administrador.
3. Abra **NEXUS RC**. O piloto 0.3 usa outro pacote. Os dois ficam lado a lado. É esperado que o novo abra em Demo e que os dados antigos permaneçam no aplicativo anterior.

### Computador

1. [Baixe o ZIP 0.3.1](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Computador-0.3.1.zip). Extraia em uma **pasta nova**. No Windows, clique com o botão direito e escolha **Extrair Tudo**. No Mac, dê dois cliques no ZIP.
2. Abra a pasta extraída e dê dois cliques em **NEXUS-CORE.html**. Se abrir um editor, clique com o botão direito e escolha **Abrir com** e seu navegador. Use uma janela comum.
3. Guarde a pasta anterior. Este modo funciona localmente, com importação manual. O servidor antigo aberto por `app.py` continua sendo o 0.2.

### iPhone, iPad ou site privado

Peça ao responsável pela instalação que atualize o site. Depois, com rede, feche todas as abas do NEXUS e o aplicativo. Abra o mesmo endereço ou ícone e confira **Ajustes**. Se ainda aparecer a versão anterior, feche e reabra mais uma vez. **Não limpe os dados do navegador**.

<details>
<summary>Para quem mantém o site privado</summary>

Preserve o perfil e faça uma cópia dos seis arquivos em uso. [Baixe o ZIP web 0.3.1](https://github.com/azeved-tm/nexus-core-homelab/releases/download/v0.3.1/NEXUS-Web-0.3.1.zip). Confira a soma e substitua o conjunto completo na mesma origem HTTPS e caminho, mantendo autenticação e rota da ponte. Siga o [procedimento de operação](GUIDELINE.md). Teste com rede antes de testar offline.

</details>

## 3. Recupere e confira

**Escolha um caminho** para evitar duplicar o inventário.

- **Se os dados já aparecem**, compare os totais e os vínculos. Evite uma nova importação.
- **Se vai usar uma cópia manual**, selecione **Demo → Usar inventário local** em um perfil vazio. Em **Integrações → Escolher JSON → Abrir arquivos**, escolha sua cópia, revise e confirme **Importar seleção**.
- **Se acompanha uma fonte**, reconecte a [fonte original](nexus-core-universal/PILOTO.md) em perfil vazio e revise os itens e vínculos antes de iniciar. Evite combinar a fonte com a cópia manual. No Android, a retomada de HTTPS é opcional.

Confira **Ajustes → Universal 0.3.1**, número de máquinas e serviços, vínculos e horários. Feche e reabra. O JSON preserva o inventário, mas não recria histórico, configuração ou identidade original das importações.

**Se algo faltar**, pare a leitura, guarde separadamente as alterações novas e volte ao aplicativo ou pasta anterior com o perfil preservado. Para o site, peça a restauração do conjunto anterior. Não desinstale nem apague a versão antiga durante a conferência.

<a id="dados"></a>

## Atualizar os dados

Com a fonte conectada, toque na faixa acima do mapa e em **Atualizar agora**. Compare o horário da coleta antes e depois. A mesma coleta mantém a idade anterior. Para uma importação avulsa, obtenha um JSON novo e revise a importação. [Ver o exercício ilustrado](docs/integracoes.md).

<img src="docs/universal-031-atualizar.png" width="380" alt="Botão Atualizar agora na leitura simulada">

<a id="conferir"></a>

## Conferência do download

Antes de instalar, compare o SHA-256 de cada arquivo baixado com [as somas da distribuição atual](SHA256.txt), que incluem o ZIP de computador. O SHA256.txt original anexado ao release em 20/12 não incluía esse ZIP; seu valor verificado é `2f1395f6c8d9d64f2d730973ead962fce498643a8daacb87f723c1f5658e43ba`.

Abra um terminal na pasta do download. No PowerShell use `Get-FileHash .\NEXUS-Computador-0.3.1.zip`. No macOS use `shasum -a 256 NEXUS-Computador-0.3.1.zip`. No Linux use `sha256sum NEXUS-Computador-0.3.1.zip`. Para outros arquivos, troque o nome no comando. Se o valor divergir, interrompa a instalação.

Douglas Lima de Azevedo (@azeved-tm) · Mantenedor
