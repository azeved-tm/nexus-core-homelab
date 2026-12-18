# NEXUS CORE

**Se eu reiniciar esta máquina, quais serviços podem parar?** O NEXUS CORE desenha um mapa do seu homelab para ajudar a responder antes de mexer no equipamento. A versão 0.2 roda no seu computador, guarda os dados em SQLite e funciona sem assinatura.

[Guia ilustrado em PDF](docs/NEXUS-CORE-guia.pdf) · [Baixar a demo offline](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-CORE-demo.html) · [Integrar com Proxmox ou JSON](docs/integracoes.md) · [Contribuir](CONTRIBUTING.md)

![Demonstração fictícia. O mapa mostra três hosts e nove serviços. O painel distingue um backup indisponível de uma galeria ainda não verificada.](docs/mapa.png)

## Por que criamos o NEXUS CORE

Um laboratório em casa pode começar com uma única máquina. Você instala uma biblioteca de mídia, adiciona um banco de dados e configura um backup. Quando chega a hora de fazer manutenção, lembrar onde cada serviço roda já dá trabalho.

A primeira ideia foi guardar essas relações em um inventário simples que qualquer pessoa pudesse montar pela interface. Depois veio a simulação de queda. Agora a central permite trazer dados de outras fontes, revisar cada item e decidir o que entra no mapa.

A demonstração usa apenas exemplos inventados. Assim, quem está começando pode repetir a experiência e ensinar outra pessoa sem expor a própria rede.

## Experimente sem instalar

1. Baixe a [demo em HTML](https://github.com/azeved-tm/nexus-core-homelab/raw/refs/heads/main/NEXUS-CORE-demo.html) e abra o arquivo salvo em um navegador atualizado com JavaScript. Se aparecer o código no GitHub, use **Download raw file**.
2. Escolha **Simular queda** e selecione **Orion-02**. Arquivos e Banco de dados ficam em risco. Backup já aparecia como indisponível antes da simulação.
3. Encerre a simulação e abra **Integrações**. Em **Arquivo JSON**, escolha **Explorar exemplo** e depois **Verificar arquivo**. Marque Biblioteca e observe como o host Aurora-04 também é selecionado.
4. Clique em **Aplicar seleção** e depois em **Ver mapa**. Recarregue a página para descartar as alterações.

A demo é isolada e não acessa equipamentos. Para guardar seu próprio inventário, use o aplicativo local.

## Instale e execute

Use Python 3.10 ou superior com SQLite. A aplicação utiliza a biblioteca padrão do Python e já inclui as fontes e os ícones.

1. [Baixe o ZIP](https://github.com/azeved-tm/nexus-core-homelab/archive/refs/heads/main.zip), extraia o conteúdo e abra o terminal na pasta que contém `app.py`.
2. No macOS ou Linux, execute o comando abaixo. No Windows, use `py -3 app.py` com Python 3.10 ou mais recente.

   ```sh
   python3 app.py
   ```

3. Com o terminal aberto, acesse [http://localhost:8765](http://localhost:8765) no mesmo computador. Na primeira execução, o inventário começa vazio. **Abrir demo** leva ao ambiente fictício. Use **Sair da demo** para voltar ao modo **Local**.
4. Para encerrar, pressione **Ctrl+C** no terminal. Mantenha `local.db` para preservar o inventário. Antes de atualizar, pare o servidor e faça uma cópia privada do banco.

> **Uso local e individual.** O painel não tem autenticação e o banco não é criptografado. Use uma máquina de confiança. Não exponha a porta, não use um proxy público e não publique a pasta de trabalho com os dados locais. Qualquer pessoa com acesso ao painel pode usar uma conexão configurada no servidor.

## Seu primeiro mapa

| O que você quer fazer | Onde clicar | Como conferir |
| --- | --- | --- |
| Cadastrar uma máquina | **Adicionar item → Host**. Dê um nome e um grupo. | O host aparece no mapa. |
| Vincular um serviço | **Adicionar → Serviço**. Selecione a máquina em **Depende de**. | Uma linha liga o serviço ao host. |
| Conferir um estado | Abra o item no mapa ou no inventário. | Confira a origem e o horário em UTC. Em registros manuais, escolha **Manter última evidência** se mudou apenas o grupo. |
| Organizar os grupos | Abra **Grupos** e use o lápis. | Um nome já usado reúne os itens dos dois grupos. |
| Estimar o impacto | Na visão geral, clique em **Simular queda** e escolha o host. | Veja os serviços diretamente dependentes e encerre a simulação. |

A porcentagem de saúde representa os itens cujo último registro está online, entre todos os hosts e serviços. O NEXUS não faz monitoramento contínuo. Um registro antigo pode estar desatualizado. Um serviço em risco ainda precisa de verificação direta antes de ser considerado indisponível.

## Integrações na versão 0.2

![Central de Integrações. Os dois módulos disponíveis ficam acima das oito propostas futuras.](docs/central.png)

| Fonte disponível | Como usar | Limites |
| --- | --- | --- |
| [Arquivo JSON](docs/integracoes.md#json) | Adapte uma exportação ao [modelo v1](fixtures/inventory.json) e selecione os itens para importar. | Até 250 itens por arquivo. A importação é manual. |
| [Proxmox VE](docs/integracoes.md#proxmox) | Consulte o nome e o estado dos nós por HTTPS em modo de leitura. | Somente nós. Testado com respostas simuladas, sem equipamento real. |

Veja o [tutorial de configuração e solução de erros](docs/integracoes.md). A integração com Proxmox é opcional. O cadastro manual, o mapa e o JSON funcionam sem ela.

**Planejadas** · Home Assistant, Docker, UniFi, MQTT, Prometheus, Frigate, TrueNAS e NUT. A importação de máquinas virtuais e contêineres do Proxmox, voz e Garagem também são propostas futuras.

## Ajude a comunidade

Experimente um cenário fictício e conte o que esperava ver. Para [abrir uma issue](https://github.com/azeved-tm/nexus-core-homelab/issues), inclua a versão, os passos e o resultado. Não envie arquivos de configuração, dados reais, credenciais ou capturas da sua infraestrutura.

O [guia de contribuição](CONTRIBUTING.md) mostra como escrever um conector e simular a leitura. Na pasta do projeto, execute `python3 -m unittest -v` para rodar os testes. Para recriar o HTML com dados fictícios, execute `python3 build_demo.py`.

As fontes Manrope e IBM Plex Mono acompanham o projeto com as respectivas licenças [Manrope](ui/Manrope-LICENSE.txt) e [IBM Plex](ui/Plex-LICENSE.txt).
