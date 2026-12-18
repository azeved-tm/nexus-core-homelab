# Contribuir

Para importar dados de uma ferramenta externa sem criar um conector, use o [contrato JSON v1](README.md#importar-de-outro-sistema-por-json). Há um [modelo completo](fixtures/inventory.json) com um host e dois serviços fictícios.

## Criar um conector de leitura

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
2. Passe as evidências normalizadas a `prepare`. A etapa de consulta não grava itens. Apenas `apply` pode gravar a seleção revisada no servidor. Verifique a preservação de grupos, os vínculos e as regras de conflito tanto no painel quanto nos testes.
3. Use TLS verificado, credencial de privilégio mínimo, timeout, limite de resposta e mensagens de erro fixas. Não registre corpos de requisição nem exponha credenciais na página, no modelo ou na demo. Trate indisponibilidade como confirmada apenas com evidência explícita da fonte.
4. Adicione uma fixture inventada e simule o transporte nos testes. A demo deve funcionar sem rede, inclusive no arquivo gerado por `python3 build_demo.py`. A interface do modo local deve exigir revisão antes de aplicar. Não execute testes em equipamentos.
5. Execute `python3 -m unittest -v`. Teste também a partir de `python3 app.py`, com um banco de teste separado. Verifique as três etapas do assistente, cancelamento e erros. Atualize o catálogo e o README conforme o que estiver operacional.

A lista permitida em .gitignore é restrita. Adicione apenas caminhos exatos de código, documentação e exemplos sintéticos. Revise `git diff --cached` e `git log -p` antes de enviar. Não inclua dados pessoais, segredos ou arquivos operacionais.
