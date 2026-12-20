# Contribuir com o NEXUS CORE Homelab

**Mantenedor — Douglas Lima de Azevedo (@azeved-tm)**

## Arquitetura e responsabilidades

| Área | Caminho | Responsabilidade |
| --- | --- | --- |
| Computador 0.2 | `app.py`, `ui/`, `connectors/` | Servidor local, SQLite, normalização e confirmação de importações v1. |
| Coletor Universal | `nexus-core-universal/integrar.cjs` e `connectors/proxmox.cjs` dentro do Universal | Consulta HTTPS autorizada, validação e troca do arquivo local. |
| Inventário e interface Universal | `mobile/inventory.js`, `mobile/live.js`, `mobile/app.js` e `mobile/universal.js` | Validação, revisão, atualização e persistência da interface. Caminhos relativos ao Universal. |
| Android | `nexus-core-universal/app/src/main/java/` | WebView local, seleção de documento, leitura HTTPS e acesso protegido. |
| Distribuição web | `pack.py`, `web.py` e `preview.py` no Universal | Gerar HTML, conjunto web e prévia a partir de `mobile/`. Não edite o HTML gerado à mão. |

## Ambiente de desenvolvimento

Trabalhe numa cópia descartável sem `local.db` ou configuração de acesso. Use Python 3.10+ com SQLite, Node.js 22+ e um navegador atualizado. Os testes principais usam as bibliotecas padrão. Os comandos abaixo começam na raiz. Abra o endereço exibido por cada servidor e encerre com **Ctrl+C** antes de continuar.

```sh
python3 -B -m unittest -q
python3 -B app.py
```

No computador abra a demo, simule uma queda e confira o retorno ao modo Local. Para mudanças na UI do computador rode `python3 -B build_demo.py` em cópia de teste. A demo recalcula os horários UTC fictícios a cada geração. Ao comparar arquivos, confira se as demais diferenças correspondem à mudança pretendida. Na mesma raiz, continue com o Universal.

```sh
cd nexus-core-universal
node --test tests/*.cjs
node integrar.cjs --demo --uma
python3 -B preview.py
python3 -B serve.py
```

Confira [o aplicativo](http://127.0.0.1:8768/) e [a prévia](http://127.0.0.1:8768/demo). A referência desta candidata é de 17 testes Python e 25 testes Node. Para mudanças no assistente, rode `python3 -B tests/terminal.py` dentro do Universal com OpenSSL 3 e terminal Unix. Esse teste usa uma fonte descartável em loopback. A compilação opcional para Android é descrita no [manual](nexus-core-universal/README.md).

## Convenções

- Escreva instruções e mensagens em português brasileiro. Mantenha nomes dos campos do contrato e os valores aceitos. Use UTC, IDs estáveis e uma fixture fictícia por cenário.
- Separe transporte, transformação e gravação. Mantenha a confirmação humana nas mudanças de inventário. Um erro de rede não pode alterar o estado de saúde.
- Para o Universal, teste com `node --test tests/restart.cjs` dentro de `nexus-core-universal` ao alterar a retomada. Inclua repetição, remoção, alteração de vínculo e horários fora da ordem.
- Preserve atribuições e licenças de terceiros. O nome de manutenção editorial não substitui a autoria dos commits nem uma assinatura criptográfica.

## Escolher um contrato

Para importar dados de uma ferramenta externa sem criar um conector, use o [contrato JSON v1](docs/integracoes.md#json). Há um [modelo completo](fixtures/inventory.json) com um host e dois serviços fictícios.

No Universal 0.3.1, siga o [contrato JSON v2](nexus-core-universal/CONTRATO-V2.md), use a [amostra fictícia](nexus-core-universal/mobile/evidence.json) e execute o [roteiro de validação](GUIDELINE.md). Para um adaptador de gestão, confira [o exemplo do Proxmox](nexus-core-universal/connectors/proxmox.cjs). Preserve nomes de origem estáveis e separe execução de saúde verificada.

## Criar um conector de leitura para o computador 0.2

Mantenha transporte, autenticação e normalização no módulo do provedor em `connectors/`. Para uma fonte de nós, `collect(**config)` pode retornar pares de identificador e estado, como em `connectors/proxmox.py`. Separe `normalize(payload)` para testar com dados fictícios.

```python
def normalize(payload):
    return [(row["nome"], "Online" if row.get("ativo") is True
             else "Não verificado") for row in payload]

def collect(**config):
    return normalize([{"nome": "Planeta de Papel", "ativo": True}])
```

O exemplo é um adaptador em memória. Em integrações com serviços, produza a representação intermediária usada por `connectors/snapshot.py`. Cada item tem key, name, kind, team, state, stamp, icon e parentKey. Use uma origem estável e não inclua segredos. O relacionamento permitido é serviço → host.

1. Defina um identificador para o provedor. Registre explicitamente o caminho de descoberta em `Queue.discover`, o nome da fonte em `commit` e o formulário em `ui/integrations.js`. Não use importação dinâmica escolhida pelo navegador.
2. Passe as evidências normalizadas a `prepare`. A etapa de consulta não grava itens. Apenas a ação `apply` pode gravar a seleção revisada no servidor. Verifique a preservação de grupos, os vínculos e as regras de conflito tanto no painel quanto nos testes.
3. Use TLS verificado, credencial de privilégio mínimo, timeout, limite de resposta e mensagens de erro fixas. Não registre corpos de requisição nem exponha credenciais na página, no modelo ou na demo. Trate indisponibilidade como confirmada apenas com evidência explícita da fonte.
4. Adicione uma fixture inventada e simule o transporte nos testes. A demo deve funcionar sem rede, inclusive no arquivo gerado por `python3 build_demo.py`. A interface do modo local deve exigir revisão antes de aplicar. Não execute testes em equipamentos.
5. Execute `python3 -m unittest -v`. Teste também a partir de `python3 app.py`, com um banco de teste separado. Verifique as três etapas do assistente, cancelamento e erros. Atualize o catálogo e o README conforme o que estiver operacional.

A lista permitida em .gitignore é restrita. Adicione apenas caminhos exatos de código, documentação e exemplos sintéticos. Revise `git diff --cached` e `git log -p` antes de enviar. Não inclua dados pessoais, segredos ou arquivos operacionais.

## Checklist de pull request

- [ ] Identifique versão, módulo, problema e resultado esperado. Inclua reprodução mínima com dados inventados.
- [ ] Registre comandos, resultados e itens pendentes. Distinga emulador, navegador e dispositivo físico.
- [ ] Confira que o modo offline preserva os registros e que a recuperação em um perfil vazio foi exercitada quando aplicável.
- [ ] Atualize documentação, contrato e testes da área alterada. Se mudar uma entrada geradora, revise os artefatos regenerados e as somas.
- [ ] Em um checkout Git, use `git status --short --untracked-files=all`, `git diff --cached --name-only`, `git diff --cached --check` e `git diff --cached`. Inspecione arquivos binários e compactados separadamente. A lista permitida pode ocultar novos caminhos.
- [ ] Exclua bancos, arquivos operacionais, segredos, chaves de assinatura, capturas e configurações privadas. Nunca use dados de produção em fixtures.
- [ ] Descreva o risco da mudança, o caminho de retorno e as limitações restantes. Não proponha ativar conectores do planejamento sem implementação e teste.
