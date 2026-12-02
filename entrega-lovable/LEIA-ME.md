# LP Lei do Bem · arquivo para o Lovable

`grownt-lei-do-bem.html` é a página inteira em **um arquivo só**: textos, visual, comportamento,
formulário e imagens já estão dentro dele. Não depende de nenhum outro arquivo.

## Opção 1 (mais simples): colocar o arquivo na pasta `public`

1. No projeto do Lovable, abra o modo de código (Code / Dev Mode).
2. Envie `grownt-lei-do-bem.html` para a pasta `public/`.
3. A página fica no ar em `seudominio.com/grownt-lei-do-bem.html`.
   Se quiser que ela seja a página inicial, peça no chat do Lovable:
   > "Faça a rota `/` redirecionar para `/grownt-lei-do-bem.html`."

## Opção 2: pedir ao Lovable para usar o arquivo

Anexe `grownt-lei-do-bem.html` no chat do Lovable e envie:

> "Coloque este arquivo HTML em `public/lei-do-bem.html` sem alterar nada do conteúdo,
> e faça a rota `/` abrir essa página. Não converta para React, não troque textos, cores nem fontes."

Pedir para o Lovable "recriar" a página em React costuma mudar textos e visual. Prefira usar o arquivo como está.

## Ligar o formulário (obrigatório antes de rodar mídia)

Abra o arquivo, procure `window.GROWNT_FORM` (perto do fim) e troque `provider: "none"` por:

- **HubSpot:** `provider: "hubspot"` e preencha `portalId` e `formId`.
  Os campos do formulário no HubSpot precisam ter os nomes internos `firstname`, `company`, `cnpj`, `email`, `phone`.
- **Webhook** (Zapier, Make, n8n, RD via integração): `provider: "webhook"` e cole a URL em `webhookUrl`.

Com `"none"` o formulário mostra a mensagem de sucesso, mas **não envia nada**.
Cada envio dispara o evento `generate_lead` no `dataLayer` (GTM/GA4).

## Partes que aguardam material

- **Bloco setorial** (Indústria, Tecnologia, Comércio, Serviços): está no arquivo, oculto.
  Procure `BLOCO SETORIAL DINÂMICO`, preencha os textos e remova `hidden` da `<div class="sector" ...>`.
  O segmento vem do link da campanha: `?segmento=industria`, `tecnologia`, `comercio` ou `servicos`.
- **Logos de clientes**: procure `LOGOS DE CLIENTES` e siga a instrução do comentário.
