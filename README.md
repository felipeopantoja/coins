# Coins 💰

Sistema de Controle Financeiro e Acerto de Contas.

## Pré-requisitos

1.  Node.js instalado.
2.  Dependências instaladas:
    ```bash
    npm install
    ```

## Como Rodar

Para iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Como Testar

O projeto utiliza **Jest** para testes automatizados.

### Rodar todos os testes
```bash
npm test
```

### Rodar testes em modo "watch" (re-executa ao salvar arquivos)
```bash
npm run test:watch
```

## Estrutura de Pastas

-   `/app`: Páginas e componentes do Next.js (App Router).
-   `/components`: Componentes React reutilizáveis.
-   `/services`: Lógica de acesso a dados (CSV).
-   `/utils`: Funções auxiliares (Cálculos de divisão de contas).
-   `/__tests__`: Testes unitários e de integração.
