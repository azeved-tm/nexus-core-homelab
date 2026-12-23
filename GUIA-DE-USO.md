# NEXUS CORE 0.3.1 · Do primeiro inventário à revisão de uma falha

**NEXUS CORE Homelab · Douglas Lima de Azevedo (@azeved-tm) · Mantenedor**

[Primeira instalação](README.md#primeira-instalação) · [Atualizar para a 0.3.1](ATUALIZAR.md) · [Guia ilustrado em PDF](docs/NEXUS-CORE-guia.pdf)

Todos os exemplos são fictícios. Use uma cópia descartável em máquina autorizada. Para configurar uma ponte, proteger credenciais ou restaurar uma instalação, siga a [GUIDELINE](GUIDELINE.md).

## 1. Conheça os ambientes

O projeto surgiu de uma dúvida comum em um homelab pequeno. Ao fazer manutenção na máquina que hospeda o arquivo de som, o que mais pode parar? A primeira etapa é registrar o que depende dela. A segunda é comparar essa relação com evidências atuais.

| Ambiente | Onde começar | O que fica salvo |
| --- | --- | --- |
| Prévia | [HTML da demo](NEXUS-Universal-demo.html) | Cenários fictícios para explorar telas e rotação. Não use para guardar inventário. |
| Computador com ZIP 0.3.1 | Extraia e abra **NEXUS-CORE.html** | Perfil do navegador. Exporte o JSON antes de mover o arquivo. |
| Computador antigo 0.2 | `python3 app.py` na raiz e [painel](http://localhost:8765) | O modo Local grava em SQLite. A demo pode ser recarregada. |
| Universal em navegador | `python3 -B nexus-core-universal/serve.py` e [aplicativo](http://127.0.0.1:8768/) | Perfil e origem do navegador. Abra sempre pelo mesmo endereço. |
| Universal no Android | Aplicativo **NEXUS RC** | Perfil próprio, independente dos pilotos anteriores. |
| iPhone, iPad ou web instalada | Endereço HTTPS privado autorizado, configurado pelo administrador | Armazenamento da origem e do perfil do navegador; exporte o inventário antes de fazer alterações. |

A versão 0.3.1 pode ser instalada do zero, sem passar pelas versões anteriores. Se ainda não instalou, escolha seu aparelho no [guia da primeira instalação](README.md#primeira-instalação); se já tem dados, use [Atualizar](ATUALIZAR.md).

O aplicativo Universal novo abre a demonstração. Para iniciar um inventário persistente, abra o seletor **Demo → Usar inventário local**. Em telas pequenas, procure o seletor em **Ajustes**. Verifique o rótulo **Local** antes de importar. Não misture uma amostra de teste com um inventário que será usado na operação.

<img src="docs/universal-031-celular.png" width="260" alt="Tela de celular em Demo"> <img src="docs/universal-031-local.png" width="45%" alt="Confirmação para usar o inventário local">

## 2. Comece com um mapa pequeno

1. Em um inventário vazio, use **Adicionar host**. Dê o nome fictício **Estação Papel** e o grupo **Oficina**. Mantenha **Não verificado** se ainda não houve observação.
2. Adicione o serviço fictício **Acervo**. Se a atribuição ao host estiver confirmada, selecione **Estação Papel**. Essa escolha registra uma declaração manual. Caso falte evidência, mantenha **Sem host**.
3. Abra **Inventário**. Procure o nome do host e confira o serviço. Em **Grupos**, renomeie **Oficina** para **Estúdio**. Abra o detalhe do serviço e confira se o horário da evidência permaneceu o mesmo.
4. No mapa, escolha **Simular queda**. O serviço vinculado deve aparecer em risco. Encerre a simulação e confira que o estado observado foi mantido. A ação não desliga equipamento.
5. Confira **Ajustes → Histórico**. Até 50 atividades ficam no perfil do Universal. Para consultar após uma falha, use o horário UTC no detalhe e confira o fuso do histórico.

![Simulação com Orion-02 na demonstração fictícia](docs/universal-031-impacto.png)

## 3. Importe e confira um exemplo

Em outro perfil vazio do Universal, abra **Integrações → Escolher JSON → Abrir arquivos**. Se a leitura periódica estiver ativa, encerre-a primeiro. Escolha [evidence.json](nexus-core-universal/mobile/evidence.json). Compare a prévia com a tabela e confirme **Importar seleção**.

| Item fictício | Evidência | Interpretação |
| --- | --- | --- |
| Nebulosa-01 | Execução do host, volume e alerta | O volume usa 85 GiB de 100 GiB, com 14 GiB disponíveis. A diferença pode incluir reserva. |
| Arquivo de som | Consulta direta e vínculo observado com Nebulosa-01 | O último registro indica online. Uma falha do host exige nova confirmação do serviço. |
| Transcrição | Carga em execução, sem prova de host | Saúde não verificada. Não vincule por semelhança de nome ou grupo. |

<img src="docs/universal-031-volume.png" width="410" alt="Detalhes do volume fictício de Nebulosa-01">

Importe o mesmo arquivo novamente. O total esperado continua em três itens e um vínculo. A amostra tem datas fixas. A idade cresce mesmo se o arquivo for importado de novo. Se aparecer conflito, compare origem, IDs, vínculos e horários antes de tentar outra vez.

No computador 0.2 use [o modelo v1](fixtures/inventory.json) em **Integrações → Arquivo JSON → Importar arquivo**. Clique **Verificar arquivo**, confira a seleção, aplique e abra o mapa. A amostra do computador usa outro cenário, Estúdio Aurora.

<a id="transferencia"></a>

## 4. Transfira entre o computador 0.2 e o Universal

Esta etapa é exclusiva da edição antiga com SQLite. Se abriu NEXUS-CORE.html, use o JSON v2 da seção anterior.

**Do computador ao Universal.** Pare o servidor 0.2 com **Ctrl+C**. Trabalhe sobre uma cópia privada do banco, fora desta árvore. O banco deve conter entre 1 e 250 itens. O exemplo abaixo pressupõe uma cópia de teste chamada `base-ficticia.db` em uma pasta privada previamente criada e um nome de saída novo. Execute na raiz.

```sh
python3 -B nexus-core-universal/desktop_export.py \
  "$HOME/ensaio-privado/base-ficticia.db" \
  "$HOME/ensaio-privado/mapa-ficticio.json" \
  --origem "Oficina fictícia"
```

O conversor lê SQLite em modo de consulta e cria JSON v1. O nome da origem deve permanecer estável. A identidade dos itens convertidos deriva do nome, então revise renomeações. Transfira o arquivo por canal privado e siga a seção 3.

**Do Universal ao computador.** Em **Local → Integrações → Exportar inventário**, guarde primeiro **Salvar JSON v2** para recuperação. Depois use **Salvar JSON v1** para o computador. Na versão reduzida, o vínculo de dependência pode permanecer, mas sem sua prova detalhada. Compare itens e horários no destino. Não tente combinar a cópia exportada com o fluxo original em um mesmo perfil.

## 5. Acompanhe uma fonte

[Experimente a leitura simulada passo a passo](docs/integracoes.md).

![Integrações em Demo na edição Universal](docs/universal-031-integracoes.png)

- **Só arquivo.** Escolher JSON faz uma leitura pontual. **Acompanhar arquivo v2** no Android relê o documento escolhido. Um canal privado separado precisa atualizá-lo. Se o provedor substituir o documento, selecione-o novamente.
- **Ponte HTTPS.** Use o [procedimento de pareamento](nexus-core-universal/PILOTO.md). Confirme o conjunto completo. A retomada após reabrir é opcional no Android 0.3.1. Na web, a rota deve pertencer à própria origem autenticada.
- **Interrupção.** Identifique o horário da última resposta e a idade da coleta e do item. Um documento repetido não renova a evidência. Após uma falha de transporte em sessão aprovada, observe a nova tentativa. Após recusa de acesso, refaça a autorização antes de conectar.
- **Devolução do aparelho.** Selecione **Encerrar e esquecer acesso** quando disponível. Revogue o token na ponte. Guarde a cópia privada e siga o procedimento de limpeza do responsável pelo aparelho.

## 6. Tome uma decisão

Se um host ficar indisponível, abra seus dependentes e confira os horários. Separe os já indisponíveis dos que apenas podem sofrer impacto. Verifique diretamente cada serviço pelo canal autorizado. Mantenha **Não verificado** se não houver evidência. Registre somente o resultado agregado em comunicações externas.

Antes de encerrar o ensaio, exporte, restaure em outro perfil, compare os totais e volte à instalação preservada. A aprovação de uso depende do [checklist de validação física](GUIDELINE.md).
