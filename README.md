# 💬 Agente Whatsapp

Extensão para Google Chrome que adiciona automaticamente uma assinatura de nome às mensagens enviadas pelo **WhatsApp Web**.

Ao enviar uma mensagem, o nome selecionado é inserido no início do texto no formato:

```
Agente:
sua mensagem aqui
```

---

## Funcionalidades

- Cadastro de múltiplos nomes
- Seleção rápida do nome ativo com um clique
- Toggle para ativar ou pausar a extensão sem perder o nome selecionado
- Funciona tanto com o botão de enviar quanto com a tecla Enter
- Dados salvos localmente — persistem entre sessões do navegador
- Interface com tema escuro

---

## Instalação

> A extensão não está publicada na Chrome Web Store. A instalação é feita em modo desenvolvedor.

**1. Baixe os arquivos**

Faça o download do `.zip` e extraia a pasta em um local fixo no seu computador (não mova a pasta depois de instalar).

**2. Abra o gerenciador de extensões do Chrome**

Acesse `chrome://extensions/` na barra de endereços.

**3. Ative o modo desenvolvedor**

No canto superior direito da página, ative a chave **"Modo do desenvolvedor"**.

**4. Carregue a extensão**

Clique em **"Carregar sem compactação"** e selecione a pasta extraída do `.zip`.

A extensão aparecerá na lista e o ícone verde será adicionado à barra do Chrome.

---

## Como usar

1. Clique no ícone da extensão na barra do Chrome
2. Digite um nome no campo e pressione **Enter** ou clique em **+**
3. Clique sobre um nome para selecioná-lo como ativo (indicado pelo círculo verde)
4. Abra o [WhatsApp Web](https://web.whatsapp.com) e envie qualquer mensagem normalmente

A extensão prefixará a mensagem automaticamente antes do envio.

---

## Estrutura dos arquivos

```
agenteWhatsapp-extension/
├── manifest.json     # Configuração da extensão (Manifest V3)
├── content.js        # Script injetado no WhatsApp Web
├── popup.html        # Interface do popup
├── popup.css         # Estilos do popup
├── popup.js          # Lógica do popup
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Responsabilidade de cada arquivo

| Arquivo | Função |
|---|---|
| `manifest.json` | Declara permissões, scripts e ícones da extensão |
| `content.js` | Observa o DOM do WhatsApp Web e intercepta o envio de mensagens |
| `popup.html` | Estrutura HTML da interface do popup |
| `popup.css` | Estilos visuais do popup (tema escuro, variáveis CSS) |
| `popup.js` | Gerencia nomes, estado e comunicação com o `content.js` |

---

## Permissões utilizadas

| Permissão | Motivo |
|---|---|
| `storage` | Salvar os nomes cadastrados e o estado da extensão localmente |
| `activeTab` | Enviar mensagens de atualização de estado para a aba do WhatsApp |
| `host_permissions: web.whatsapp.com` | Injetar o `content.js` apenas no WhatsApp Web |

---

## Observações técnicas

- A extensão utiliza `document.execCommand('insertText')` para inserir o prefixo no campo de texto. Esse método está marcado como *deprecated* nas especificações web, porém nenhum navegador o removeu. É a única forma confiável de inserir texto em elementos `contenteditable` de modo que o React interno do WhatsApp detecte a mudança.
- A quebra de linha após o nome é feita simulando um evento `Shift+Enter`, que é o comportamento nativo do WhatsApp Web para quebra de linha sem enviar a mensagem.
- Um `MutationObserver` monitora o DOM para re-anexar os listeners sempre que o WhatsApp renderizar um novo painel de conversa.

---

## Versão

`1.0.0` — Manifest V3 — Google Chrome
