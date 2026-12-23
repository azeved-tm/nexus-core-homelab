# NEXUS CORE Universal 0.3.1 · candidata de piloto

**Douglas Lima de Azevedo (@azeved-tm)** · Mantenedor do NEXUS CORE · [Operação segura](../GUIDELINE.md) · [Notas da versão](../CHANGELOG.md)

Consulte o inventário e entenda o impacto de uma falha pelo celular ou tablet. A linha 0.3 acrescenta atualização periódica, alertas da origem, uso de armazenamento por volume e evidência própria para cada vínculo. O piloto não executa comandos em equipamentos.

**[Primeira instalação e downloads](../README.md#primeira-instalação)** · [Instalação técnica, diagnóstico e retorno](PILOTO.md) · **[Contrato NEXUS JSON v2](CONTRATO-V2.md)** · **[Amostra v2 fictícia](mobile/evidence.json)**

## Comece sem credenciais

Abra [a prévia fictícia](../NEXUS-Universal-demo.html) na raiz da cópia ou **NEXUS RC** no Android. Em **Demo → Integrações → Leitura simulada**, escolha 5 segundos, toque em **Iniciar demonstração** e depois em **Iniciar leitura**. A fonte fictícia muda a cada dez segundos. Abra o host Nebulosa-01, observe o volume e compare os serviços. Toque na faixa da fonte para desligá-la e reconectá-la.

## Um comando para iniciar a coleta

Use um terminal interativo no macOS ou Linux com Node.js 22 atualizado ou superior. Entre nesta pasta e execute o comando abaixo.

```sh
node integrar.cjs
```

Na primeira execução o assistente pede a origem HTTPS explicitamente autorizada, um alias estável, o intervalo, a CA opcional em PEM e o segredo de leitura em entrada oculta. Repetir o comando retoma a coleta. O adaptador identifica o contrato pelo caminho informado. A origem de gestão Proxmox consulta os recursos autorizados e converte os resultados. Uma URL terminada em `/nexus-feed.json` lê uma ponte NEXUS v2 existente. Não há varredura de endereços.

Para um ensaio sem rede, `node integrar.cjs --demo --uma` gera uma coleta fictícia usando o adaptador Proxmox. O teste contínuo usa `node integrar.cjs --demo`. Interrompa com Ctrl+C.

## Onde os dados mudam

| Caminho | O que se atualiza | Condição |
|---|---|---|
| Coleta no computador | O arquivo privado `nexus-feed.json` | CLI em execução e fonte acessível |
| APK Android, leitura por documento | O app relê o documento escolhido | Um processo autorizado deve atualizar o mesmo documento no aparelho |
| APK Android, HTTPS | A tela consulta a ponte com token próprio de leitura | Rota privada existente, TLS válido e app em primeiro plano |
| Web instalada em iPhone, iPad ou computador | Leitura da rota na mesma origem | Sessão privada já autenticada e app visível |
| Escolher JSON v1 ou v2 | Cópia pontual para consulta offline | Reimportação manual para mudar os dados |

A CLI não abre portas e não transfere o arquivo para o tablet. O app consulta uma fonte por sessão. O intervalo mínimo é de 5 s e a latência da coleta e da transmissão se soma a ele. O aplicativo não oferece atualização em segundo plano, notificações remotas ou garantia de tempo real. O arquivo importado, as exportações, a configuração e o histórico são locais.

## Como ler o mapa

A última observação tem fonte e hora UTC. A tela distingue execução de VM ou contêiner, disponibilidade do serviço, alertas da origem e impacto potencial de uma dependência. **Não verificado** significa ausência de confirmação da saúde do serviço. Um host online ou um processo em execução não basta. A seleção de um host no cadastro é uma declaração manual de vínculo. Escolha **Sem host** quando o vínculo não estiver comprovado.

O mapa suporta simular a queda de Orion-02 na demonstração e importar o cenário **Queda de host**. Cadastre itens por toque, edite grupos, pesquise e use **Ajustes → Histórico** para conferir as 50 últimas atividades locais. A simulação não muda evidências. No Android em modo Local, a opção **Modo painel** mantém a tela ligada enquanto o app estiver visível e volta ao reabrir. Saia do painel para editar. Mantenha o aparelho em local protegido.

## Parear e retomar no Android

1. Confira as somas em [SHA256.txt](../SHA256.txt). Instale o APK de teste **NEXUS RC** em Android 8 ou posterior com WebView atualizado. Se houver uma versão anterior, preserve seu perfil; na primeira instalação, comece em Demo.
2. Em **Local → Integrações → Atualização contínua**, escolha o intervalo e **Conectar e revisar**. Use uma origem privada já autorizada, só o token de leitura da ponte e, se necessário, o certificado público da CA confirmado por SHA-256. A seção 5 do [passo a passo](PILOTO.md) descreve a rota e o pareamento.
3. Marque **Retomar esta leitura** apenas em aparelho protegido. Sem essa escolha, o segredo fica em memória durante a sessão. Confira a origem, os itens, a evidência de cada vínculo e os horários antes de tocar em **Iniciar leitura**. O acesso persistente é cifrado com uma chave no Android Keystore.
4. Reabra em primeiro plano. Com a retomada ligada e o conjunto aprovado intacto, o APK consulta a mesma fonte. Mudanças de inventário ou vínculo exigem revisão. Use **Encerrar e esquecer acesso** para retirar a autorização local. Não há inicialização automática no boot.
5. Aos dois intervalos a evidência fica atrasada e aos quatro, expirada. O cliente aguarda até 3 s por uma coleta adiantada sem trocar o horário original. Alertas sem item e volumes só em percentual ficam fora do v2.

## Desenvolver e conferir

O código do tablet, da prévia e do app web usa os mesmos módulos de `mobile/`. Em um diretório de trabalho descartável, use Node.js 22+ e Python 3.10+.

```sh
node --test tests/*.cjs
python3 -B preview.py
python3 -B serve.py
```

Para testar o assistente, use opcionalmente `python3 -B tests/terminal.py` em macOS ou Linux com OpenSSL 3. O ensaio usa terminal e perfil temporários, certificado descartável e servidor HTTPS apenas em loopback. Ele confere entrada oculta, renovação de estados e retomada.

Abra [a prévia no mesmo computador](http://127.0.0.1:8768/demo) ou [a versão web local](http://127.0.0.1:8768/). O servidor só oferece a prévia e os seis arquivos estáticos. O modo de teste em loopback não fornece uma rota de dados. `preview.py` recompila o HTML do APK e os arquivos web e grava a prévia na pasta superior. A compilação Android requer JDK 17, Android SDK Platform 36, Build Tools 36.0.0 e ZIP. Use `ANDROID_HOME`, `NEXUS_KEYSTORE`, `NEXUS_PASS` e, se necessário, `NEXUS_ALIAS` e `BUILD_TOOLS` no ambiente local. Com uma chave de teste já preparada fora da árvore do projeto, rode `bash build.sh ../NEXUS-Piloto-0.3.1.apk`. Não distribua a chave.

O conversor `desktop_export.py` permanece compatível com o banco do computador 0.2. A exportação **Salvar JSON v1** atende essa versão. O formato reduzido não inclui métricas, alertas ou comprovação do vínculo.

Licenças das fontes [Manrope](mobile/Manrope-LICENSE.txt) e [IBM Plex](mobile/Plex-LICENSE.txt).
