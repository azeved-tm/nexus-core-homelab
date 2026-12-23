# NEXUS CORE Homelab · Notas de versão

**Mantenedor — Douglas Lima de Azevedo (@azeved-tm)**

## Universal 0.3.1 · Piloto em avaliação

- Distribuição esclarecida: primeira instalação direta da 0.3.1, ZIP para computador também disponível no [release](https://github.com/azeved-tm/nexus-core-homelab/releases/tag/v0.3.1), APK Android e ZIP web para hospedagem privada. Revisão documental, sem mudança do software ou da etiqueta de pré-release.

- Acesso por HTTPS com leitura exclusiva, sem seguir redirecionamentos. O APK permite escolher a CA pública da fonte e comparar sua impressão digital. A verificação de nome permanece ativa.
- Retomada opcional no Android após aprovar a primeira leitura. Acesso cifrado com chave do Android Keystore. O modo painel local é lembrado ao reabrir.
- Mudanças de inventário, identificação remota ou vínculo exigem revisão. A tolerância de até três segundos aguarda o relógio local sem reescrever a coleta.
- O pacote **NEXUS RC** usa identificador separado e assinatura de desenvolvimento. Teste o perfil novo antes de qualquer migração. Não há migração automática.
- Pendente nesta candidata a validação em Android físico por HTTPS sem USB, inclusive após reinicialização do aparelho, e em iPhone e iPad físicos. O ensaio em emulador não substitui esse aceite.

## Universal 0.3 · Piloto anterior

O manifesto Android identifica a versão 0.3.0 como **NEXUS Piloto**. Introduziu o fluxo v2 com atualização em primeiro plano, leitura por documento ou HTTPS, sinais por item e vínculos com evidência. A sessão precisa ser selecionada novamente ao reabrir. Preserve o perfil anterior para retorno.

## Computador 0.2

Núcleo Python com SQLite, inventário manual, simulação e importação revisada de JSON v1 ou nós do Proxmox. A edição Universal usa armazenamento separado. Veja o [guia de transferência](GUIA-DE-USO.md).
