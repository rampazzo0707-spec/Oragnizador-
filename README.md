# Organizador

Organizador de tarefas local, feito em Java com Spring Boot. Também serve como
laboratório de estudo de segurança de aplicações web.

> \*\*Projeto de estudo.\*\* Não está pronto para uso em produção (veja
> "Limitações conhecidas").

## O que faz

* Login com papéis `ADMIN` e `USUARIO`
* Painel do admin para criar, listar, atualizar o status e excluir tarefas
* Troca de senha pelo próprio usuário
* Dados gravados em um banco H2 em arquivo (pasta `dados/`, fora do Git)

## Como rodar

Requisitos: Java 21 e Maven (ou o `mvnw` que acompanha o projeto).

```
./mvnw spring-boot:run        # Linux e macOS
.\\mvnw.cmd spring-boot:run    # Windows
```

Abra `http://localhost:8080`. A aplicação só aceita conexões do próprio
computador (`127.0.0.1`).

Na **primeira execução** são criadas duas contas (`admin@local.test` e
`usuario@local.test`) com senhas aleatórias, mostradas **uma única vez** no
console. Anote-as na hora. Não existe senha fixa no código.
### Configuração do banco



Antes de iniciar a aplicação, configure a variável de ambiente `DB\_PASSWORD`.



\*\*Windows PowerShell:\*\*



```powershell

$env:DB\_PASSWORD = "sua-senha-local"

```



\*\*Linux e macOS:\*\*



```bash

export DB\_PASSWORD="sua-senha-local"

```



A senha é utilizada pelo Spring Boot para acessar o banco H2 local. Não compartilhe nem publique essa senha.

## Segurança: o que já existe

* Senhas guardadas apenas como hash BCrypt
* Proteção CSRF (token em cookie, devolvido por cabeçalho ou campo do formulário)
* Controle de acesso por papel no servidor (`/admin/\*\*` só para ADMIN)
* Sessão encerrada de verdade no logout, com cookies apagados
* Validação de entradas no servidor e exibição de textos com `textContent`
* Respostas de erro sem detalhes internos

## Limitações conhecidas

* Sem bloqueio após várias tentativas de login erradas
* Sem limite de requisições por minuto nem limite de tamanho do corpo
* Lista de tarefas sem paginação
* Banco H2 local, sem criptografia em repouso
* Feito para rodar apenas em `localhost`; não exponha na internet

## Como contribuir ou reportar falhas de segurança

Abra uma *issue* sem incluir dados pessoais, senhas ou logs completos.

## O que nunca deve ir para o repositório

Pasta `dados/`, arquivos `.env`, chaves de API, logs e senhas. O `.gitignore`
já cobre os casos comuns.

