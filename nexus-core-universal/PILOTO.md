# Instalação e validação • Universal 0.3.1

**Douglas Lima de Azevedo (@azeved-tm)** · [Guia de operação e segurança](../GUIDELINE.md) · [Notas da versão](../CHANGELOG.md)

Os cenários e nomes de exemplo são fictícios. A coleta no computador, a transferência dos dados e a atualização da tela são três etapas independentes. Comece pela demo. Verifique o resultado de cada etapa antes de usar uma fonte já autorizada. O app e o coletor não modificam equipamentos.

A versão 0.3.1 é uma candidata de piloto. Pode ser instalada diretamente, sem as versões anteriores. Para os downloads e instruções de primeira instalação por aparelho, consulte o [guia principal](../README.md#primeira-instalação). A instalação em aparelho físico precisa de validação própria.

## 1. Conferir o pacote e preservar o ambiente anterior

1. Trabalhe em uma cópia local da candidata. Entre na raiz, ao lado de `GUIDELINE.md` e `SHA256.txt`. No macOS execute o primeiro bloco. No Linux, substitua `shasum -a 256` por `sha256sum`.
2. Confira as dez somas do APK, da demo, do ZIP de computador, do ZIP web e dos seis arquivos web. Se baixou apenas um pacote, confira a soma desse arquivo conforme o [guia de conferência](../ATUALIZAR.md#conferir). Se ocorrer divergência, pare antes de instalar. As somas detectam alterações nos componentes. Compare as somas com as da revisão aprovada por um canal confiável.
3. Se houver uma instalação anterior, escolha **Local → Integrações → Exportar inventário → Salvar JSON v2**. Preserve o perfil original e guarde a cópia em armazenamento privado fora do projeto e de qualquer site. Na primeira instalação, pule a etapa de preservação e comece em um perfil vazio. O JSON é legível e não restaura o histórico, a configuração, a identidade original de cada importação nem uma sessão de leitura.

```sh
shasum -a 256 -c SHA256.txt
node --version
python3 --version
```

O APK e a prévia HTML funcionam sem Node ou Python. Para coleta, use macOS ou Linux com Node.js 22 atualizado ou superior. Para abrir a versão web em loopback, use Python 3.10 ou superior. Não instale dependências com privilégios administrativos.

## 2. Fazer a primeira descoberta sem rede

Na raiz da cópia, execute o bloco abaixo. Se abriu apenas os fontes do repositório, comece já dentro de `nexus-core-universal` e pule a primeira linha.

```sh
cd nexus-core-universal
node --test tests/*.cjs
node integrar.cjs --demo --uma
```

São esperados 25 testes aprovados. A amostra de gestão contém 2 hosts, 3 cargas virtuais, 2 vínculos explícitos e 1 volume. A terceira carga não tem relação comprovada com um host. O arquivo fica em `.nexus-ficticio/nexus-feed.json`. Para gerar mudanças a cada cinco segundos use o comando abaixo. Finalize com Ctrl+C.

```sh
node integrar.cjs --demo
```

A amostra de gestão e o cenário **Estúdio Nebulosa** do aplicativo têm dados diferentes. Não inclua arquivos locais em commits, chamados ou capturas de tela.

## 3. Verificar no tablet primeiro

1. Use Android 8 ou posterior com WebView atualizado. Abra o arquivo `NEXUS-Piloto-0.3.1.apk` verificado em um aparelho de teste autorizado. O APK desta candidata de desenvolvimento tem identificador próprio, `io.github.azevedtm.nexuscore.candidate`. Ele instala **NEXUS RC** ao lado da versão anterior. Confira **Ajustes → Universal 0.3.1**.
2. Entre em **Demo → Integrações → Leitura simulada**. Escolha 5 segundos e toque em **Iniciar demonstração → Iniciar leitura**. Em até dois ciclos, confira a alteração automática de Nebulosa-01, de Arquivo de som e do volume Mídia. Transcrição aparece sem verificação mesmo quando a execução está ativa.
3. Toque na faixa da fonte e em **Simular desconexão**. A última observação deve permanecer visível. Com intervalo de 5 s, a evidência fica atrasada aos 10 s e expira aos 20 s. Toque na faixa e selecione **Reconectar fonte fictícia**. Aguarde uma nova coleta. Encerre a leitura.
4. Toque em **Demo → Usar inventário local**. Em **Integrações → Escolher JSON**, abra `mobile/evidence.json`, revise e toque em **Importar seleção**. Importe de novo. O resultado deve continuar com três itens, um vínculo e um alerta da origem. Confira 85 GiB usados, 100 GiB de capacidade e 14 GiB disponíveis. A diferença pode incluir reserva. Os horários fictícios fixos podem estar antigos.
5. Confira a rotação e a busca. Cadastre um serviço fictício, escolha **Sem host** se não houver comprovação e abra **Ajustes → Histórico**. Edite o grupo mantendo o horário da evidência. Em **Integrações → Exportar inventário**, salve o v2. Teste a recuperação em outro perfil vazio. Compare os estados, horários UTC, vínculos, alertas e volumes. Para o computador 0.2 use o botão v1, que remove os dados exclusivos do v2.
6. Feche e reabra o app offline. Verifique o inventário e a indicação de desconexão depois de encerrar a sessão. A leitura de documento e a sessão web exigem nova seleção. No Android, a retomada automática só vale para HTTPS com consentimento e revisão concluída.

## 4. Integrar uma origem privada já autorizada

Use somente um destino que o responsável tenha autorizado para leitura. Não há descoberta de rede. O comando a seguir abre um assistente na primeira execução. Faça isso em terminal local interativo, fora de gravações de sessão. O segredo não deve ser informado no chat, na URL ou nos argumentos do processo.

```sh
node integrar.cjs
```

| O que o assistente pede | O que informar |
|---|---|
| Origem HTTPS | Para Proxmox, a origem de gestão completa com porta, sem caminho, ou o caminho exato `/api2/json/cluster/resources`. Para uma ponte v2, use a URL completa que termina em `/nexus-feed.json`. |
| Alias | Para Proxmox, escolha um alias exclusivo e mantenha-o. Para a ponte, copie exatamente o valor de `origin`. |
| Intervalo | 5, 15, 30 ou 60 segundos. Enter seleciona 15. |
| Autoridade certificadora | Enter usa a confiança padrão do Node. Se necessário, informe o caminho absoluto de uma CA em PEM já verificada pelo administrador. |
| Segredo oculto | Na ponte, token Bearer exclusivo de leitura, sem escrever a palavra Bearer. No Proxmox, identificação e segredo no formato `usuário@realm!identificador=segredo`. Nunca use a senha administrativa. |

O assistente armazena `config.json` e `leitura` em `~/.nexus-privado`, com diretório 0700 e arquivos 0600. A credencial fica em texto no arquivo protegido pelo sistema. Use conta privada e disco protegido. Não sirva essa pasta. Uma configuração pronta também pode ser lida por `node integrar.cjs --config /caminho/privado/config.json`. As chaves são `url`, `origin`, `interval`, `tokenFile`, `directory` e, opcionalmente, `caFile`. Use caminhos absolutos e um diretório de saída privado já existente. Mantenha esse arquivo fora da distribuição.

**Cobertura Proxmox.** O conector faz apenas GET na API de recursos. Use token com separação de privilégios e escopo nos objetos autorizados. Para os objetos necessários, confira com o administrador os privilégios de leitura `Sys.Audit` nos nós, `Datastore.Audit` nos armazenamentos e `VM.Audit` nas cargas. Não solicite privilégios globais. Consulte o [guia oficial de permissões e tokens](https://pve.proxmox.com/pve-docs/pve-admin-guide.html) e a [implementação de recursos do Proxmox](https://github.com/proxmox/pve-manager/blob/master/PVE/API2/Cluster.pm).

A CLI converte nós, volumes com capacidade e uso conhecidos, VMs e contêineres visíveis. Gera aliases determinísticos para reduzir exposição. Esses aliases não garantem anonimato. O campo `node` de cada carga comprova a atribuição ao host. O conector não infere a aplicação dentro da carga. A execução aparece separada da saúde. O horário de coleta do Proxmox é o da consulta local ao gerenciador. O valor pode vir de cache. Volumes compartilhados podem aparecer em mais de um host. Não some os valores entre nós. Alertas externos e testes diretos do serviço exigem uma fonte v2 que os forneça.

**Confirmação.** Confira a hora UTC, idade e totais exibidos com o que a interface autorizada realmente mostra. Ausência de volumes ou de cargas pode indicar visibilidade parcial. Interrompa a integração se a cobertura não bater. Não trate falta de acesso como falha do serviço. Se a ponte indicar uma coleta até três segundos no futuro, a CLI aguarda o relógio local alcançá-la sem alterar a evidência. Desvios maiores interrompem a leitura. O resultado fica em `~/.nexus-privado/nexus-feed.json`. O processo não inicia servidor HTTP. Para consultar uma única vez com a configuração já criada, use `node integrar.cjs --uma`.

## 5. Escolher como o tablet recebe atualizações

**Sem rota privada disponível.** Transfira só o JSON revisado por um meio privado já autorizado. Para abrir uma cópia pontual use **Escolher JSON**. Para acompanhar um documento no Android, escolha **Local → Integrações → Atualização contínua → Acompanhar arquivo v2**. Selecione o documento e confirme em **Iniciar leitura**. A cada ciclo o app relê o mesmo documento pelo seletor do sistema. Outra aplicação ou uma cópia autorizada precisa atualizar o documento no aparelho. Quando o provedor troca a identidade do documento, selecione-o novamente. O app não sincroniza arquivos entre computadores e tablets.

**Com ponte privada já autorizada.** Confirme primeiro com o administrador que existe uma rota dedicada e protegida na origem de teste. Se faltar autorização de implantação, permaneça no método por arquivo. Para a adaptação da ponte, siga esta sequência dentro do ambiente autorizado.

1. Mantenha o coletor em uma conta de serviço local restrita. A ponte só precisa ler a saída v2 aprovada. Não dê acesso à credencial de gestão, às pastas de configuração ou ao inventário bruto.
2. No serviço HTTPS privado autorizado, mapeie apenas `GET /nexus-feed.json` para uma resposta da aplicação que valide a autenticação e entregue o documento v2. Mantenha a saída fora da raiz estática. Negue outros métodos. Não habilite listagem, CORS aberto, redirecionamentos ou registro de tokens e corpos de resposta.
3. Use certificado confiável pelo cliente, identidade de leitura exclusiva para o APK ou sessão autenticada de mesma origem para a web. A resposta precisa de `Content-Type: application/json` e `Cache-Control: private, no-store`. Confira o [contrato](CONTRATO-V2.md). Nenhum passo requer acesso público, encaminhamento de portas ou desativação de TLS.
4. Verifique que sem autenticação o serviço recusa a leitura. Com a autorização adequada, confirme código 200, versão 2, origem esperada e horários válidos. O fato de o certificado ser aceito e a página inicial abrir não comprova a existência dessa rota.
5. No APK, abra **Local → Integrações → Atualização contínua → Conectar e revisar**. Informe a origem HTTPS, por exemplo `https://ponte.invalid` (exemplo fictício), sem usuário, parâmetros ou fragmento. Use o token de leitura **da ponte**. Nunca informe o token de gestão no tablet. A confiança padrão do Android é usada se nenhuma CA for escolhida. Para uma CA privada, toque em **Usar CA privada desta fonte**, selecione apenas o certificado público X.509 em PEM ou DER, até 32 KiB, e compare os 64 dígitos SHA-256 com a referência do administrador. Essa CA é exclusiva para a conexão e o nome continua obrigatório. Cancele em caso de dúvida.
6. Para voltar a consultar a fonte ao reabrir, marque **Retomar esta leitura** antes de **Consultar**. Confira alias, identificação na origem, grupos, estados, horários UTC e evidência dos vínculos. Só toque em **Iniciar leitura** se aceitar o conjunto completo. O padrão mantém a credencial em memória. Com consentimento, a gravação cifrada é pedida após a revisão. Em caso de erro no armazenamento protegido, encerre e refaça o pareamento. Para importação parcial, use o arquivo pontual. No app web a leitura usa a sessão já autenticada da própria origem e o mesmo caminho na raiz.
7. Observe duas coletas independentes e compare uma mudança conhecida na fonte e no aplicativo. Não desligue equipamentos para testar. O painel indica o atraso do documento e cada item mantém seu horário. Os dados ficam atrasados com dois intervalos e expiram com quatro. Uma resposta HTTP bem-sucedida repetida não renova a evidência. Interrupções de rede durante uma sessão preservam a última cópia e têm nova tentativa. A leitura pausa durante edição, simulação e em segundo plano.
8. Ative **Modo painel**, feche e reabra o aplicativo em primeiro plano. Verifique a versão, a faixa de conexão, uma coleta nova e o mesmo número de itens e vínculos. O painel local Android mantém a tela ligada enquanto visível. O aparelho continua sujeito às políticas do sistema. Após reiniciar o Android, abra o app manualmente. Sem rede, use a cópia local e confira a idade.
9. Para trocar de origem ou credencial, toque na faixa e escolha **Encerrar e esquecer acesso**. A troca para Demo também encerra a leitura. Repita o pareamento. A revogação na ponte é uma ação separada. Veja o [procedimento de rotação e retorno](../GUIDELINE.md).

## 6. Web, iPhone e iPad

Para testar no próprio computador, rode `python3 -B serve.py` nos fontes e abra [o aplicativo local](http://127.0.0.1:8768/). Esse endereço só funciona no próprio computador. A demo HTML baixada é uma prévia.

Na instalação web de teste use exclusivamente os seis arquivos de [web/](web/) em uma origem HTTPS dedicada, privada e autorizada. Sirva `index.html` como página inicial, `sw.js` como JavaScript e `manifest.webmanifest` como manifesto. A rota autenticada de dados, quando existir, é separada dos arquivos estáticos. No Safari use **Compartilhar → Adicionar à Tela de Início → Adicionar**, com **Abrir como App da Web** se disponível. Veja as instruções da Apple para [iPhone](https://support.apple.com/pt-br/guide/iphone/iphea86e5236/ios) e [iPad](https://support.apple.com/pt-br/guide/ipad/ipad8f1f7a29/ipados).

Abra pelo ícone com conexão e confira **Ajustes → Usar offline → Disponíveis offline**. Feche, desconecte o aparelho de teste e reabra pelo ícone. Compare inventário, grupos e horários. Mantenha backup fora do navegador, pois o sistema pode liberar o armazenamento local.

Alertas globais sem item identificado e volumes com apenas percentual ficam fora do contrato v2. Consulte a origem para essas informações. Ausência no painel não comprova ausência na origem.

## 7. Diagnóstico e retorno

| Sinal | Próxima ação |
|---|---|
| TLS recusado | Confira data, nome do certificado e cadeia. A confiança do Mac, do Node e do Android pode variar. Use a CA aprovada para aquele cliente. Nunca desabilite a validação. |
| 401 ou 403 | Pare. Confirme se o token é da fonte certa, está válido e permite leitura nesse objeto. Corrija pelo responsável da origem. Não repita uma credencial recusada. |
| 404 com TLS válido | O servidor respondeu sem encontrar a rota nesse caminho. Confirme se o destino é a API de gestão ou a ponte. Continue por arquivo até existir rota autorizada funcional. |
| Página de login, redirecionamento ou HTML | A resposta não é a API JSON. Use a rota direta protegida ou renove a sessão web autorizada. |
| Fonte fora ou sem dados recentes | Confira disponibilidade da fonte e da transferência, hora da coleta, relógio do aparelho e hora de cada registro. Mantenha o último estado com sua idade. |
| Arquivo recusado | Verifique UTF-8, UTC, limite de 250 itens e 255 KiB. Um serviço com vínculo v2 exige `link` e o host no arquivo. Revise campos e datas antes de importar. |
| Conflito, remoção ou vínculo alterado | Pare a leitura, revise a nova coleta e o cadastro local. Nenhuma ausência remove automaticamente o item. Exclua manualmente apenas após comprovação e backup. |
| Erro de pasta ou configuração | Use conta local com pasta privada 0700, arquivos 0600 e espaço disponível. Preserve a pasta existente antes de corrigir a configuração. Não compartilhe o segredo. |

**Retomada.** Encerre a leitura na faixa da fonte e interrompa a CLI com Ctrl+C. Após corrigir a causa, execute `node integrar.cjs` com a mesma origem e IDs. Confirme que não surgiram duplicatas. Para atualizar o inventário continue a usar a fonte original. A exportação do app tem identidade de cópia e deve ser restaurada em perfil vazio.

**Retorno.** Preserve o JSON de recuperação em armazenamento privado. Feche **NEXUS RC** e use a instalação anterior intacta. Na web, retorne ao perfil original. Se houve atualização em origem de teste autorizada, reponha o conjunto estático anterior completo, feche todas as abas e abra novamente com rede para revalidar o cache. Confira a versão em Ajustes. Não apague a única cópia. Se o ensaio terminar, solicite ao responsável o encerramento da credencial de teste conforme o procedimento local.

**Critério de adoção no piloto.** Registre em cada plataforma a versão, instalação, uso por toque, rotação, interpretação de estados, comparação direta com a fonte, atraso, reconexão, exportação, restauração e retorno. Registre só os resultados agregados. Um teste em emulador, a demo ou uma coleta apenas no computador não comprova funcionamento físico de ponta a ponta.
