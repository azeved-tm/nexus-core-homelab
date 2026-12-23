# NEXUS CORE · Guia de operação e manutenção

**Universal 0.3.1 · Candidata de piloto**

**Douglas Lima de Azevedo (@azeved-tm)** · Mantenedor

[Primeira instalação](README.md#primeira-instalação) · [Atualizar para a 0.3.1](ATUALIZAR.md) · [Guia ilustrado em PDF](docs/NEXUS-CORE-guia.pdf)

**Para conferir a instalação**, abra Ajustes e role até o fim. Procure Universal 0.3.1. Se precisar apenas de uma coleta nova, siga [Atualizar os dados](ATUALIZAR.md#dados).

<img src="docs/universal-031-versao.png" width="360" alt="Identificação da candidata em Ajustes">

Use este guia para avaliar o inventário e o impacto de uma indisponibilidade em um ambiente de teste autorizado. Conheça o [guia de uso](GUIA-DE-USO.md) e siga o [passo a passo](nexus-core-universal/PILOTO.md). Todos os cenários e endereços de exemplo são fictícios. Os únicos testes de rede incluídos usam a própria máquina.

## 1. Antes de instalar

- [ ] Registre quem autorizou a leitura, quais objetos e rotas estão no escopo, por quanto tempo e quem pode revogar o acesso. Separe uma conta de teste e um perfil descartável.
- [ ] Se já existir uma instalação, preserve o aplicativo, o perfil, a versão dos arquivos web e a configuração anteriores. Na primeira instalação, comece em um perfil vazio. Com o núcleo 0.2 parado, guarde uma cópia privada do SQLite. No Universal, exporte o inventário v2 e valide sua restauração em um perfil vazio. Proteja os arquivos e o disco.
- [ ] Compare as somas com as da revisão aprovada. Guarde o commit de referência fora do aparelho. Pare se a integridade, a assinatura ou a origem do instalador forem incertas.
- [ ] Confira espaço, relógio automático e UTC nos dois lados. Desative gravações de sessão. Confirme que o painel ficará em um local com acesso restrito.
- [ ] Android 8 ou posterior com WebView atualizado para o APK. Para a web instalada, navegador com armazenamento local e service worker em HTTPS privado. Safari em iPhone ou iPad usa **Adicionar à Tela de Início**. A [prévia HTML](NEXUS-Universal-demo.html) oferece a demo sem instalação.
- [ ] Para o coletor, use macOS ou Linux, terminal interativo e Node.js 22 atualizado ou superior. Python 3.10+ atende a prévia local e os testes do núcleo. O APK e a demo pronta dispensam esses programas.

Na raiz do código extraído, use o primeiro bloco no macOS ou o segundo no Linux. Confira os dez resultados (incluindo o ZIP de computador) antes de instalar. Se você baixou apenas um pacote, confira a soma desse arquivo pelo [procedimento de conferência](ATUALIZAR.md#conferir).

```sh
shasum -a 256 -c SHA256.txt
```

```sh
sha256sum -c SHA256.txt
```

## 2. Escolha o caminho dos dados

| Caso | Entrada e resultado | O que fica por conta do operador |
| --- | --- | --- |
| Aprender | Demo do aplicativo ou `node integrar.cjs --demo --uma` | Usar apenas os cenários fictícios. A demo do app e a do coletor são independentes. |
| Ler o gerenciador | API Proxmox → coletor → arquivo v2 privado | Autorizar apenas os objetos necessários, conferir a cobertura e providenciar o transporte. |
| Receber uma cópia | **Escolher JSON** no Universal | Transferir o arquivo por canal privado e repetir a importação para obter dados novos. |
| Acompanhar um documento | Android relê o mesmo documento v2 | Atualizar o documento por um meio autorizado. Selecioná-lo novamente após reabrir ou trocar o documento. |
| Acompanhar uma ponte | APK com token próprio ou web com sessão de mesma origem | Disponibilizar previamente uma rota HTTPS privada autenticada. O app precisa estar visível. |

O comando de integração descobre objetos pela API declarada. Ele não procura equipamentos na rede. O pacote distribui o coletor e os clientes. A ponte HTTPS é um serviço separado, sob responsabilidade do ambiente autorizado. Não use um servidor de arquivos para publicar o diretório da coleta.

### Verificação inicial

Na raiz do código, execute os comandos abaixo. A partir daqui os comandos do coletor partem de `nexus-core-universal`.

```sh
cd nexus-core-universal
node --version
node --test tests/*.cjs
node integrar.cjs --demo --uma
```

Espere 25 testes aprovados e uma coleta fictícia com dois hosts, três cargas, dois vínculos e um volume. O arquivo fica em `.nexus-ficticio/nexus-feed.json`. Para ver mudanças automáticas, retire `--uma` e encerre com **Ctrl+C**.

### Coleta autorizada

1. Restrinja uma identidade exclusiva à leitura. No Proxmox, use token com separação de privilégios. Confira as permissões de auditoria por objeto indicadas na [seção 4 da instalação](nexus-core-universal/PILOTO.md). Para ler uma ponte já existente, use outro token que só leia o documento.
2. Execute `node integrar.cjs --uma`. O assistente abre apenas na primeira vez. Informe a origem completa. Os exemplos fictícios `https://gestao.invalid:8006` e `https://ponte.invalid/nexus-feed.json` ilustram os dois formatos. Substitua pelo destino privado autorizado. O caminho distingue a ponte do gerenciador. Nunca digite uma credencial na URL.
3. Defina um alias estável. Ao consumir v2 ele deve coincidir com `origin`. Escolha o período e, se necessário, o caminho absoluto da CA previamente verificada em PEM. Forneça a credencial no prompt oculto. O assistente não pede a senha pessoal do administrador.
4. Confira totais e horário na interface autorizada. Só então rode `node integrar.cjs` para repetir. A saída, `~/.nexus-privado/nexus-feed.json`, é substituída após validação. Uma resposta repetida conserva a coleta inicial. Confira também a idade de cada item.
5. O diretório privado deve pertencer à conta de serviço e ter modo 0700. Arquivos de configuração e leitura usam 0600. A credencial do computador fica em texto no arquivo `leitura`. Proteja o volume e não inclua esses arquivos em Git, sincronização pública, diagnóstico ou backup sem proteção. Não compartilhe o diretório com a ponte.
6. Para várias origens use diretórios privados e arquivos de configuração independentes, conforme o [manual](nexus-core-universal/PILOTO.md). Não misture origens na mesma saída. No aplicativo há uma leitura ativa por vez.

### Contrato para uma ponte privada

O administrador deve mapear só a rota abaixo na aplicação HTTPS de teste existente. O produtor pode entregar à ponte uma cópia atômica do último JSON aprovado em uma pasta dedicada. A ponte deve ter acesso de leitura somente a essa cópia, sem acesso ao segredo do coletor. Nenhuma porta pública é necessária.

| Verificação | Resultado esperado |
| --- | --- |
| Certificado | Cadeia válida, nome da origem no certificado e validade vigente. Valide o nome também com CA privada. |
| Requisição | `GET /nexus-feed.json`. Negar os demais métodos. Sem parâmetros, redirecionamentos ou listagem. |
| Autenticação | APK usa Bearer de leitura exclusivo da ponte. Web usa sessão privada autenticada da mesma origem. Sem CORS aberto. Acesso ausente ou negado deve produzir 401 ou 403, sem página HTML. |
| Resposta | 200 com `Content-Type: application/json` e `Cache-Control: private, no-store`. Documento completo no [contrato v2](nexus-core-universal/CONTRATO-V2.md), até 255 KiB e 250 itens. |
| Privacidade | Não registrar cabeçalhos de autorização, corpo ou inventário. Servir apenas os seis arquivos do pacote web como conteúdo estático. A rota de dados fica fora desse conjunto e do cache offline. |

Teste a recusa sem credencial e a leitura autorizada separadamente. Confirme duas coletas distintas. O site inicial abrir por HTTPS não demonstra que o caminho de dados existe. Se faltar uma rota autorizada, prossiga pela importação de arquivo.

## 3. Pareamento, evidência e retomada

1. Instale o APK verificado **NEXUS RC**, pacote independente de piloto. Em **Demo**, experimente a leitura simulada, a queda e a reconexão. Depois selecione **Usar inventário local** em um perfil vazio.
2. Entre em **Integrações → Atualização contínua**. Escolha o período e **Conectar e revisar**. No APK use a origem HTTPS da ponte, por exemplo `https://ponte.invalid`, e somente o token de leitura dessa ponte. A versão web restringe a consulta à mesma origem. Não forneça a credencial de gestão ao tablet.
3. No APK, por padrão o sistema verifica a cadeia. Se a ponte tiver CA própria, receba só o certificado público X.509 da autoridade por canal aprovado. Toque em **Usar CA privada desta fonte**, selecione um único PEM ou DER até 32 KiB e compare o SHA-256 completo com o administrador por canal independente. Para calcular a referência de um PEM fictício local use `openssl x509 -in ca-exemplo.pem -noout -fingerprint -sha256`. Desconsidere separadores ao comparar os 64 dígitos. Cancele se houver diferença. A confiança fica limitada àquela CA para essa conexão.
4. Deixe a opção de retomada desmarcada em aparelhos compartilhados. Para retomar em um aparelho protegido marque **Retomar esta leitura** e toque em **Consultar**. Confira alias, nomes recebidos, grupos, IDs estáveis na fonte, estado, horários UTC e vínculo de cada serviço. A leitura contínua exige o conjunto inteiro. Rejeite divergências. Para selecionar apenas alguns itens use o arquivo pontual.
5. Toque em **Iniciar leitura**. Quando autorizada, a persistência cifra origem, credencial e eventual CA com AES-GCM e chave do Android Keystore. O inventário e o histórico ficam no armazenamento local do aplicativo. A proteção da credencial não cifra o JSON exportado. Veja as referências do Android sobre [Keystore](https://developer.android.com/privacy-and-security/keystore) e [validação TLS](https://developer.android.com/privacy-and-security/security-ssl).
6. Observe uma segunda coleta e a ausência de duplicatas. Reinicie o aplicativo. A retomada optativa deve consultar a última origem HTTPS somente se a revisão salva ainda for válida. Um novo conjunto de IDs, tipo, nome ou grupo na origem, base ou fonte de evidência ou mudança de vínculo exige nova revisão. O operador mantém as edições locais de nome e grupo. Uma ausência nunca apaga o registro anterior automaticamente.
7. Em **Modo painel** o Android preserva essa escolha no modo Local e solicita tela ligada enquanto visível. Sair do painel permite editar. O modo painel não impede acesso por terceiros. A leitura pausa durante edição, simulação e em segundo plano. Após reiniciar o aparelho, desbloqueie e abra o aplicativo. Não há serviço de inicialização, notificação remota nem garantia de latência.

### Interpretar estados e horários

| Intervalo selecionado | Atrasada a partir de | Expirada a partir de |
| --- | --- | --- |
| 5 s | 10 s | 20 s |
| 15 s, padrão | 30 s | 60 s |
| 30 s | 60 s | 120 s |
| 60 s | 120 s | 240 s |

A periodicidade soma tempo de coleta, transporte e processamento. A faixa mostra a idade de `captured_at`. Cada evidência tem seu próprio `stamp`. Compare sempre em UTC. A tela de histórico usa hora local. Os contadores preservam o último estado mesmo quando expirado. Importação manual usa aviso de 24 h. Falha de comunicação não confirma falha de host.

- **Online** e **Indisponível confirmado** descrevem a última observação do item. Verifique a base da evidência. Um teste direto de serviço é distinto de uma declaração manual.
- **Não verificado** inclui saúde desconhecida de uma aplicação em VM ou contêiner em execução. Verifique o serviço por uma fonte própria autorizada.
- **Impacto potencial** depende de um vínculo comprovado. A simulação não altera observações. Use **Sem host** em caso de dúvida.
- Uma coleta até 3.000 ms à frente aguarda o relógio local. Acima disso, sincronize os relógios antes de retomar. Nunca corrija a hora do documento manualmente. A evidência não pode ser posterior à coleta. Regressão de horário ou conflito exige investigação.
- Alertas ativos por item e volumes com bytes conhecidos têm cobertura parcial. Alertas globais sem item e volumes só em percentual precisam ser conferidos na origem. Não fabrique vínculos ou capacidade. Uma lista omitida preserva a última medição conhecida. Uma lista vazia confirma a ausência na fonte.

## 4. Rotação e revogação

- **Token do tablet.** Em rotação programada, prepare nova identidade com o mesmo escopo mínimo. Na faixa da fonte escolha **Encerrar e esquecer acesso**. Faça novo pareamento, valide duas leituras e revogue o acesso antigo na ponte. Sem armazenamento persistente, use **Encerrar leitura**. Esquecer localmente não revoga o token no servidor.
- **Token do coletor.** Pare o processo com **Ctrl+C**. Substitua o conteúdo do arquivo privado de leitura por meio do gerenciador de segredos ou editor local protegido, sem histórico de terminal e mantendo proprietário e modo 0600. Verifique com `node integrar.cjs --uma` antes de retomar. Revogue o token substituído no gerenciador.
- **Certificado.** Antes do vencimento, confira nome, cadeia completa, datas e CA em ambiente de teste. Se mudar a CA, verifique a nova impressão digital, atualize a referência do coletor e faça novo pareamento no APK. A web requer confiança válida no dispositivo. Retire a confiança antiga pelo procedimento do administrador.
- **Aparelho perdido, vazamento ou suspeita.** Revogue imediatamente o acesso afetado na origem e invalide sessões web. Interrompa o piloto, aplique a política de incidentes e só retome com credencial nova e escopo revisto. Nunca cole segredos em chamados, mensagens, código ou capturas.

## 5. Diagnóstico

| Sinal | Verificação e ação |
| --- | --- |
| TLS, CA ou nome recusado | Confira o relógio, o nome solicitado, o certificado público certo, os intermediários e a validade. Confirme a CA em cada cliente. Nunca desabilite TLS ou a verificação de nome. |
| 401 | A credencial pode estar ausente, expirada ou revogada. Pare, valide a identidade com o responsável e refaça o pareamento com acesso válido. |
| 403 | Confirme o escopo do objeto e a autorização da rota. Não repita o segredo recusado nem amplie permissões automaticamente. O app agrupa 401 e 403. |
| 404 ou HTML | Confirme o caminho exato da API ou da ponte. Remova a dependência de redirecionamento no serviço autorizado. Use arquivo enquanto não houver rota. |
| Desconectado, rede ou 503 | Compare a conectividade privada e o andamento da coleta. Depois de uma leitura aprovada, a sessão tenta novamente em falha transitória. Na primeira conexão, confira e inicie novamente. |
| Coleta parada ou expirada | Separe falha da fonte, transferência parada e app em segundo plano. Confira `captured_at` e `stamp` em UTC. Um 200 com o mesmo documento não renova a evidência. |
| Relógio, conflito ou item ausente | Sincronize os dois relógios. Confira o cadastro anterior, a origem, os IDs, os vínculos e a cobertura. Preserve a cópia anterior e revise a próxima coleta válida. |
| Sessão protegida indisponível | Confirme espaço e proteção do dispositivo. Refaça o pareamento. Se houver dúvida sobre a remoção local, revogue na ponte. Não apague o único perfil. |

## 6. Atualização e retorno

1. **Congele a referência.** Registre o commit, a versão e os hashes aceitos. Antes da atualização, encerre a leitura, guarde o perfil anterior intacto, exporte o inventário e teste sua restauração em outro perfil. Preserve a configuração e a versão estática por canal privado.
2. **Teste lado a lado.** Use outro diretório para o código e outro perfil ou origem privada para a web. O APK usa `io.github.azevedtm.nexuscore.candidate` e não migra o banco da instalação anterior. Se já existir um pacote com esse identificador e assinatura diferente, pare. Não desinstale para contornar o conflito.
3. **Interrompa a ponte se preciso.** Desconecte o cliente, pare o coletor com **Ctrl+C** e confirme que não há gravações novas. Isso deixa o último arquivo no disco. Se houver serviço HTTPS externo, o responsável deve desativar somente a rota de teste ou parar a instância dedicada pelo gerenciador que a iniciou. Não derrube o servidor compartilhado. Confirme que a rota deixou de entregar o JSON e revogue os acessos de ensaio.
4. **Restaure a versão anterior.** Feche o aplicativo candidato e volte ao aplicativo e perfil preservados. Reponha o conjunto web completo anterior, incluindo `sw.js`, na origem de teste autorizada. Feche todas as abas e reabra com rede para atualizar o cache. Confira a versão em Ajustes. Se necessário restaure a configuração privada compatível e a rota anterior com acesso válido. Inicie o coletor anterior só se ele já fazia parte da instalação.
5. **Compare antes de encerrar.** Valide os totais, vínculos e horários contra a cópia de referência. Abra offline. Se só restar JSON, importe em perfil vazio e revise. O JSON tem identidade de cópia e não recupera o histórico de até 50 atividades, as credenciais, a configuração ou a identidade das importações. A versão v1 também perde alertas, métricas e evidência detalhada. Sem o perfil anterior não há garantia de recuperação integral.

## 7. Validação e aceite

Para manter o projeto, execute na raiz em cópia descartável. O teste de terminal requer OpenSSL 3 e terminal Unix. A prévia regenera os arquivos web, o HTML do APK e a demo. Para compilar o APK com chave própria fora da árvore siga o [manual de desenvolvimento](nexus-core-universal/README.md).

```sh
python3 -B -m unittest -q
cd nexus-core-universal
node --test tests/*.cjs
python3 -B tests/terminal.py
python3 -B preview.py
python3 -B serve.py
```

Abra [a prévia](http://127.0.0.1:8768/demo) e [o app web](http://127.0.0.1:8768/) no mesmo computador. Encerre o servidor com **Ctrl+C**. Use uma ponte fictícia descartável para testes de recusa, falha e alteração de topologia. Em teste real autorizado, use apenas leitura, respeite o escopo e compare mudanças já ocorridas. Não provoque indisponibilidade.

- [ ] Confirme versão, assinatura, consulta por toque e rotação no dispositivo-alvo. Reabra em primeiro plano após fechar o processo e depois de reiniciar o dispositivo.
- [ ] Compare duas coletas com a origem independente. Confira ao menos um host, um serviço, a evidência direta do serviço quando existir e a prova do vínculo. Aceite **Não verificado** na falta de evidência.
- [ ] Repita uma coleta, verifique ausência de duplicação e compare nomes locais. Na simulação, teste mudança de vínculo, horário antigo, desvio de 3.000 e 3.001 ms e recusa de novo inventário antes de revisão.
- [ ] Com dados fictícios, valide CA desconhecida, credencial recusada, erro de rota, perda de rede, atraso, expiração e retomada. Confirme que parar e esquecer impede nova consulta após reabrir.
- [ ] Valide exportação e recuperação em perfil separado. Confira o retorno ao perfil anterior. Registre a cobertura parcial de métricas e alertas.
- [ ] Antes de distribuir, revise a lista de arquivos, o histórico, os binários, os hashes e as licenças de terceiros. Não inclua arquivos locais, configurações privadas, chaves, certificados de ambiente, relatórios com dados reais ou capturas.

Registre somente versão, plataforma, critérios aprovados, falhas e pendências agregadas. Emulador e navegadores de teste não substituem o aceite físico. Falha de privacidade, integridade, recuperação ou revisão de vínculo impede a promoção para uso operacional.

**Douglas Lima de Azevedo (@azeved-tm)** · Mantenedor do NEXUS CORE
