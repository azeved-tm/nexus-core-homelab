# NEXUS JSON v2 • contrato do piloto

[Exemplo fictício completo](mobile/evidence.json). JSON UTF-8 sem BOM com até 255 KiB. Sem campos extras. Todos os horários usam UTC com segundos inteiros no formato `AAAA-MM-DDThh:mm:ssZ`. Use relógios sincronizados. O horário de cada evidência deve ser anterior ou igual a `captured_at`. Nunca avance uma observação antiga para a hora da consulta.

**Mantenedor — Douglas Lima de Azevedo (@azeved-tm)**

## Leitura privada

O APK de piloto consulta apenas `GET https://<autoridade>/nexus-feed.json` em um endereço de teste **já autorizado**, com `Authorization: Bearer <segredo de leitura>` fornecido no diálogo nativo da sessão. Retorne `200`, `Content-Type: application/json` e `Cache-Control: private, no-store`. Sem redirecionamentos ou parâmetros. Certificado confiável para o aparelho e nome correto são obrigatórios. Não abra porta, não crie um site público e não coloque o JSON na pasta estática. Se não existir rota privada autorizada, use a importação por arquivo. A versão web aceita a mesma rota na própria origem HTTPS com sessão autenticada preexistente. O app não envia o inventário.

A primeira coleta exige revisão local. Atualização em primeiro plano a cada 5, 15, 30 ou 60 segundos. O padrão é 15. O operador pode parar. Não altere a origem nem os IDs entre coletas. Envie o conjunto completo. Mudanças de topologia exigem revisão e ausências nunca apagam itens. Uma resposta antiga não revalida o estado. Erros de transporte preservam o último resultado. Use 401 ou 403 para interromper a leitura sem novas tentativas com a mesma credencial.

O cliente aguarda o relógio local alcançar `captured_at` quando a coleta está até 3.000 ms à frente. Acima desse limite há recusa. Nenhum horário é reescrito. Evidências posteriores à coleta continuam inválidas. O limite não altera a validade de certificados TLS.

O cliente pede nova revisão se mudarem a origem, o conjunto de IDs, o tipo, o nome ou grupo recebido, a fonte ou a base da evidência ou os vínculos. Renomeações locais de itens e grupos são preservadas. A data de uma leitura pode avançar sem trocar a identidade. Exclusões precisam de decisão manual. Na reabertura, só o Android com consentimento pode consultar novamente a origem HTTPS aprovada.

## Documento

- `version` deve ser o inteiro 2, `origin` é o alias estável da origem, `captured_at` é a hora da coleta e `items` contém de 1 a 250 itens. Textos curtos, de 1 a 80 caracteres, sem controles. Use IDs estáveis e nomes distintos. O prefixo `PVE / ` é reservado.
- Cada item requer `id`, `kind` (Host ou Serviço), `name`, `team`, `source` (alias da fonte da evidência), `stamp`, `state` e `basis`. Estados aceitos são `Online`, `Indisponível confirmado` e `Não verificado`. O campo `icon` de serviço é opcional e segue o v1.
- `direct` indica consulta do próprio alvo. `manual` indica declaração humana. `runtime` em host indica execução do host. Em serviço, use `basis` igual a `runtime`, `state` igual a `Não verificado` e `runtime` igual a `running`, `stopped` ou `unknown`. Execução não confirma saúde. `unknown` exige `Não verificado`. Na ausência de observação use a hora do registro dessa ausência. `declared` identifica dados legados.
- Só envie `parent_id` se houver vínculo explícito. Inclua o host no documento e `link` com `basis` igual a `observed` ou `manual`, `source` e `stamp` do vínculo. Sem prova, omita ambos. `declared` com fonte e hora opcional identifica vínculos declarados ou legados. Não deduza vínculo por grupo, nome ou estado.
- `alerts` por item é uma lista opcional de alertas ativos da origem com `id` estável, `severity` (info, warning ou critical), `title` curto sanitizado e `stamp`. Não envie logs nem conteúdo bruto. O estado do item independe dos alertas.
- `storage` por host é uma lista opcional por volume com `name` único, `stamp`, `total_bytes` positivo, `used_bytes` e opcionalmente `available_bytes` disponíveis para uso. Inteiros não negativos até o máximo exato do JavaScript. Uso e disponibilidade somados não podem exceder a capacidade. O restante pode incluir espaço reservado.
- Cada lista admite até 32 registros. Lista vazia significa que a origem confirmou a ausência. Omitir mantém as últimas medições conhecidas com os respectivos horários. Não transforme falha de leitura em lista vazia.
- Não envie endereços, tokens, nomes de usuário, comandos, inventário bruto ou caminhos. Mantenha dados reais fora da distribuição e do Git. O arquivo não fornece autenticação por si só.

## Cobertura parcial

O produtor deve omitir alertas globais sem associação comprovada e métricas que tragam apenas percentuais. Não invente item, vínculo ou capacidade. Registre a limitação no relatório privado de cobertura e confira a interface de origem. Nunca use `[]` para indicar dados inacessíveis.
