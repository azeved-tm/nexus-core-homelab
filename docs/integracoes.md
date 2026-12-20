# Integrações · Universal 0.3.1

[Instalar](../README.md) · [Atualizar o aplicativo](../ATUALIZAR.md) · [Guia ilustrado](NEXUS-CORE-guia.pdf) · [Computador antigo 0.2](#antigo)

## Veja o painel mudar sem conectar equipamentos

Todos os dados das telas são fictícios. Este exercício funciona na demonstração, inclusive no computador sem rede.

1. Confira se o topo diz **Demo**. Abra **Integrações → Leitura simulada**.
2. Escolha **5 segundos** e toque em **Iniciar demonstração**.
3. Confira os três itens do **Estúdio Nebulosa** e toque em **Iniciar leitura**.

<img src="universal-031-intervalo.png" alt="Escolha de intervalo da demonstração" width="38%"> <img src="universal-031-revisao.png" alt="Revisão dos itens antes de iniciar" width="40%">

A faixa colorida acima do mapa mostra o estado da fonte. Observe por pelo menos dez segundos. Selecione **Nebulosa-01** e compare o horário da coleta com o horário do item.

![Mapa 0.3.1 com a leitura fictícia conectada](universal-031-leitura.png)

## Teste uma interrupção

Toque na faixa da fonte e escolha **Simular desconexão**. Com o intervalo de 5 segundos, a coleta fica atrasada aos 10 segundos de idade e expira aos 20. Os itens continuam visíveis. Uma interrupção de leitura sozinha não confirma uma queda.

![Faixa de desconexão com o inventário fictício preservado](universal-031-offline.png)

Toque na faixa e escolha **Reconectar fonte fictícia**. Confira se o horário avança. Use **Atualizar agora** para pedir uma leitura sem esperar o próximo ciclo.

## Escolha como receber seus dados

Saia da demonstração em **Demo → Usar inventário local**. Comece em um perfil vazio. Confira a origem, o horário e cada dependência na prévia.

| O que você tem | Caminho em Integrações | Como chegam as mudanças |
| --- | --- | --- |
| Um arquivo JSON | **Escolher JSON → Abrir arquivos → Importar seleção** | Importe novamente quando receber uma cópia mais recente. Funciona no ZIP para computador. |
| Um documento v2 no Android | **Acompanhar arquivo v2** | O aplicativo relê o documento escolhido. Um processo separado precisa atualizar o arquivo. |
| Uma ponte HTTPS autorizada no Android ou no site instalado | **Atualização contínua → Conectar e revisar** | Confira a origem e os vínculos. Toque em **Iniciar leitura**. Mantenha o aplicativo aberto em primeiro plano. |

![Área de integrações no modo Local da versão 0.3.1](universal-031-arquivo.png)

Na leitura contínua padrão, a consulta acontece a cada 15 segundos. Aos 30 segundos a coleta está atrasada e aos 60 está expirada. Confira também a idade de cada item. Uma resposta nova pode conter observações antigas.

**Para quem administra a rede.** O coletor Proxmox grava um arquivo local. Para levá-lo ao aplicativo, prepare um transporte privado autorizado. Consulte a [instalação e o pareamento](../nexus-core-universal/PILOTO.md), o [formato v2](../nexus-core-universal/CONTRATO-V2.md) e o [diagnóstico de acesso](../GUIDELINE.md). Nunca coloque credenciais no inventário.

<a id="antigo"></a>

---

<details>
<summary>Arquivo histórico · Instruções e telas exclusivas do computador 0.2</summary>

## Núcleo de computador 0.2 · Importação manual e JSON v1

[Voltar ao projeto](../README.md) · [Guia histórico 0.2](https://github.com/azeved-tm/nexus-core-homelab/blob/v0.3.1/docs/NEXUS-CORE-guia.pdf) · [Arquivo JSON](#json) · [Proxmox VE](#proxmox) · [Revisão](#revisao) · [Solução de erros](#erros)

Na [instalação local](../README.md#instale-e-execute), abra [Integrações](http://localhost:8765/#integracoes) no mesmo computador do servidor. Confira o indicador no topo da tela.

- **Dados fictícios** permite treinar com respostas simuladas. Para recomeçar, recarregue. Não informe credenciais na demo.
- **Local** permite importar e salvar os itens no banco desse computador. Não há sincronização automática.

Comece com o JSON se quiser aprender sem conectar equipamentos. Se já usa Proxmox, pode ir direto ao [passo a passo de leitura de nós](#proxmox). Para cadastrar uma máquina já disponível na fonte, prefira a importação ao cadastro manual duplicado.

<a id="json"></a>
## 1. Trazer um inventário por JSON

### Faça primeiro o exercício do Estúdio Aurora

1. Na demo, abra **Integrações → Arquivo JSON → Explorar exemplo**. Na base local vazia, use **Baixar modelo** e depois **Importar arquivo**. Escolha o arquivo baixado. O [modelo no repositório](../fixtures/inventory.json) tem os mesmos dados.
2. Clique em **Verificar arquivo**. Confira a origem **Estúdio Aurora** e os três registros. Até aqui o inventário não mudou.
3. Marque **Biblioteca**. A seleção deve incluir **Aurora-04** porque o host é novo e a Biblioteca depende dele. Marque também **Rádio Estelar**.
4. Clique em **Aplicar seleção** e em **Ver mapa**. Confira duas ligações saindo de Aurora-04. Biblioteca tem registro online. Rádio Estelar aparece como não verificada por falta de evidência direta.
5. Na base local, repita a consulta com o mesmo arquivo. Os três itens devem aparecer como **Vinculado**. Use **Voltar** ou feche a janela se não precisar atualizar.

<p align="center"><img src="json.png" width="540" alt="Revisão do Estúdio Aurora. Os três itens fictícios estão selecionados, com origem, horário e estado."></p>

### Adapte a exportação de outro sistema

Crie um arquivo de texto UTF-8 com a extensão `.json`. A estrutura abaixo representa um host e um serviço. Ambos começam como **Não verificado** porque os registros não declaram estado nem horário.

```json
{
  "version": 1,
  "origin": "Oficina de Papel",
  "items": [
    {"id": "mesa", "kind": "Host", "name": "Mesa-01", "team": "Oficina"},
    {"id": "acervo", "kind": "Serviço", "name": "Acervo", "team": "Oficina", "parent_id": "mesa", "icon": "folder"}
  ]
}
```

| Campo | Como preencher |
| --- | --- |
| `version` | Número inteiro 1. |
| `origin` | Nome estável da fonte. Em conjunto com o ID, identifica o registro nas atualizações. A origem é declarada pelo arquivo. Use arquivos de confiança. |
| `items` | Lista de 1 a 250 registros. O arquivo deve ter até 255 KiB. |
| `id`, `name`, `team` | Identificador estável, nome e grupo obrigatórios. Use textos com até 80 caracteres. Não repita nomes nem IDs. O prefixo `PVE / ` é reservado. |
| `kind` | `Host` ou `Serviço`. |
| `parent_id` | Opcional para serviços. Indique o ID de um host presente no mesmo arquivo. Omitir o campo em uma atualização remove o vínculo do serviço. |
| `state` | `Online`, `Indisponível confirmado` ou `Não verificado`. Só confirme falhas com evidência direta. |
| `stamp` | Horário em UTC como `2026-04-12T10:20:00Z`. Só pode faltar se o estado for não verificado. Nesse caso, o horário será o da consulta. |
| `icon` | Opcional para serviços. Use `box`, `globe`, `network`, `shield`, `folder`, `database`, `cloud`, `play`, `image` ou `music`. |

Remova outras chaves da exportação. Nunca inclua segredos, logs ou dados pessoais. Omitir um registro não apaga o item do mapa. Uma atualização preserva o nome, o grupo e o ícone existentes. A evidência e a dependência seguem a prévia aprovada.

<a id="proxmox"></a>
## 2. Consultar nós do Proxmox VE

**Escopo.** O conector faz uma consulta manual por HTTPS na porta 8006. Usa apenas `GET /api2/json/nodes`, valida a cadeia do certificado e o nome do servidor, e não segue redirecionamentos. O NEXUS importa apenas os nomes e estados dos nós selecionados. Não envia comandos ao cluster. A validação desta versão usou respostas simuladas.

### A. Treine sem equipamento

Em **Abrir demo → Integrações → Proxmox VE → Testar na demo**, escolha **Conexão bem-sucedida** e clique em **Testar conexão**. Selecione Lua e Sol. Deixe Mar fora. Após aplicar e abrir o mapa, a demo passa de três para cinco hosts. Recarregue para recomeçar. Experimente também os cenários **Acesso recusado** e **Sem resposta**.

### B. Prepare o acesso de leitura no Proxmox

Faça esta etapa apenas em um ambiente que você administra. Os nomes dos menus podem variar conforme a versão ou o idioma.

1. Em **Datacenter → Permissions → Users**, adicione uma conta dedicada ao inventário, sem grupos administrativos. Não use a conta de administrador.
2. Em **Permissions → API Tokens → Add**, escolha a conta dedicada, dê um nome ao token e mantenha **Privilege Separation** ativa. Configure uma validade adequada. Salve o ID completo e o segredo em um gerenciador de credenciais. O segredo é exibido na criação.
3. Comece sem conceder papéis adicionais. O código de referência do Proxmox permite a listagem básica a usuários autenticados. A verificação de `Sys.Audit` controla estatísticas adicionais que o NEXUS não importa. O índice pode listar nomes de outros nós do cluster. A seleção no NEXUS controla o que será gravado localmente.
4. Se a sua versão ou política exigir permissões adicionais, confirme a necessidade na documentação dela. Com privilégios separados, o acesso efetivo depende das permissões da conta e do token. Não conceda acesso administrativo ou de escrita para corrigir uma falha de leitura.

Referências do Proxmox sobre [tokens e permissões](https://github.com/proxmox/pve-docs/blob/master/pveum.adoc), [listagem de nós](https://github.com/proxmox/pve-manager/blob/master/PVE/API2/Nodes.pm#L2843-L2929) e [estado e estatísticas](https://github.com/proxmox/pve-manager/blob/master/PVE/API2Tools.pm#L37-L74).

### C. Configure o NEXUS

1. Saia da demo. Abra **Integrações → Proxmox VE → Conectar**. Se já houver acesso configurado, use **Consultar nós** e selecione a origem do acesso.
2. Em **Nome DNS do servidor**, informe o nome coberto pelo certificado, sem protocolo, porta ou caminho. O computador que executa o NEXUS precisa conseguir resolver esse nome.
3. Em **ID do token**, cole o identificador completo no formato `usuário@realm!nome`. Em **Segredo do token**, cole somente o valor secreto. Não use a senha da conta.
4. Para uma consulta pontual, deixe **Manter acesso na memória** desmarcado. Se marcar, o servidor guarda o acesso após uma consulta bem-sucedida, mesmo que a revisão seja cancelada. Use **Desconectar** para limpar esse acesso ou encerre o processo. Fechar apenas a aba não encerra o servidor.
5. Clique em **Testar conexão** e confira os nós antes de selecionar. Use o mesmo nome de servidor nas próximas consultas para reconhecer vínculos.

<p align="center"><img src="acesso.png" width="520" alt="Formulário vazio. O painel pede nome DNS, ID completo e segredo. A opção de guardar o acesso na memória está desmarcada."></p>

### D. Se a autoridade certificadora for privada

Se o Python já confia no certificado e o nome coincide, pule esta etapa. Caso contrário, obtenha o certificado público da autoridade certificadora (CA) por um canal confiável. Não use a chave privada. Não desative a validação de TLS.

O conector aceita um arquivo opcional `local.json` ao lado de `app.py`. Use o modelo abaixo apenas no seu computador. Substitua todos os marcadores e indique o caminho absoluto do PEM. O formulário comum não lê o campo `ca` desse arquivo.

```json
{
  "host": "<nome DNS coberto pelo certificado>",
  "token_id": "<ID completo do token>",
  "secret": "<segredo guardado localmente>",
  "ca": "<caminho absoluto para a CA em PEM>"
}
```

O arquivo contém o segredo em texto simples. Restrinja a leitura à sua conta antes de preenchê-lo. Em sistemas Unix, use permissões `600`. Nunca o inclua em commits, capturas, anexos ou backups compartilhados. Recarregue a página, abra **Consultar nós → Usar configuração local** e teste. Desconectar limpa a memória e não modifica o arquivo. Para remover o acesso, revogue o token no Proxmox e retire a configuração local.

<a id="revisao"></a>
## 3. Revise e confirme

A imagem abaixo mostra uma simulação com dois nós selecionados. Os registros reais disponíveis dependem da resposta da fonte.

<p align="center"><img src="revisao.png" width="520" alt="Na demo, Lua está online, Sol está indisponível e Mar não foi verificado. A seleção inclui apenas Lua e Sol."></p>

| Rótulo | O que acontece ao aplicar |
| --- | --- |
| **Novo** | Cria o item selecionado. |
| **Vinculado** | Atualiza a evidência sem duplicar o registro. Preserva grupo e nome locais. |
| **Ausente** | Um nó Proxmox conhecido não apareceu na resposta. Se selecionado, passa a **Não verificado**. |
| **Conflito** | Nome já usado, tipo incompatível ou dependência em conflito. O item fica bloqueado para evitar sobrescrita. |
| **Mais antigo** | O horário precede o registro existente. Essa atualização fica bloqueada. |

Marque os itens, clique em **Aplicar seleção** e escolha **Ver mapa**. Abra o host e confira a fonte e o horário em UTC. Para ligar um serviço a um host Proxmox importado, cadastre o serviço manualmente e escolha **Depende de → PVE / nome do nó**. Um novo teste de conexão é necessário para obter um estado mais recente.

O servidor aceita uma prévia por vez, com validade de dez minutos. Uma nova consulta, reiniciar o servidor ou alterar o inventário invalida a prévia anterior. Fechar a revisão sem aplicar mantém o inventário anterior.

<a id="erros"></a>
## 4. Quando algo não funciona

| Sintoma | O que conferir |
| --- | --- |
| O painel não abre | Verifique se o servidor permanece ativo, se a porta está disponível e se você abriu exatamente `http://localhost:8765` no mesmo computador. |
| Só vejo cenários fictícios | Saia da demo. Se abriu o HTML portátil, inicie o aplicativo com `python3 app.py`. |
| O arquivo não passa na validação | Compare com o modelo. Confira acentos, campos desconhecidos, IDs, limites, horário UTC e relógio do computador. |
| Certificado não validado | Confira o nome DNS, a validade do certificado e a cadeia de confiança. Para CA privada, siga a seção D. |
| Acesso recusado | Confira conta ativa, validade do token, ID completo, segredo e permissões efetivas. Se o segredo foi exposto, revogue o token. |
| Sem resposta | Verifique o endereço e a disponibilidade da API a partir do computador que executa o NEXUS. Uma falha de consulta não comprova a queda do nó. |
| A seleção não pode ser aplicada | Marque pelo menos um item elegível, confira os hosts novos e repita a consulta se a prévia expirou. |
| O cadastro desapareceu | Confira se estava na demo. Na instalação local, use a mesma pasta do projeto e preserve `local.db`. |

Para relatar um erro, use o [roteiro de contribuição](../CONTRIBUTING.md) e reproduza o caso com informações inventadas. A aplicação não precisa de dados da sua infraestrutura para receber uma contribuição.

</details>
