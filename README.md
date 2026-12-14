# Doug Sidebar — gaveta extra para o Home Assistant

Uma **gaveta de atalhos na borda da tela**, em todos os painéis, que convive com a barra lateral nativa
(nada dela é escondido). Você escolhe como abre, quando fecha e o que aparece nela.

Feito pelo canal **[Doug Smart Home](https://www.youtube.com/@dougsmarthome)**.

![A gaveta de atalhos](https://raw.githubusercontent.com/dougbaptista/ha_doug_sidebar/main/images/gaveta.png)
![Configurando a gaveta](https://raw.githubusercontent.com/dougbaptista/ha_doug_sidebar/main/images/configurar.png)

## O que faz

- **Abre por clique** na aba da borda ou **ao passar o mouse**.
- **Fecha sozinha** depois de N segundos (0 = só fecha ao clicar fora ou apertar Esc).
- **Lado da tela:** esquerda ou direita.
- **Seções, como no Slack:** crie grupos (Casa, Energia, Vídeos...), escolha a seção de cada atalho e recolha ou abra cada grupo tocando no título. O estado de aberta/recolhida fica salvo.
- **Painéis à sua escolha:** marque, desmarque e mude a ordem de todos os painéis do Home Assistant.
- **Telas dos seus painéis:** escolha numa lista qualquer tela (aba) dos seus dashboards, como a de Natal ou a de Música.
- **Atalho manual:** nome, endereço e ícone (com busca pelo nome).
- **Cada usuário do Home Assistant tem a sua gaveta:** a configuração fica guardada no perfil do usuário (vale em todos os aparelhos dele) e não aparece para os outros usuários.

## Instalação

### Pelo Marketplace / HACS (recomendado)

1. No Home Assistant: **Configurações → Marketplace**.
2. Clique em **Adicionar a partir de link**, cole `https://github.com/dougbaptista/ha_doug_sidebar` e clique em **Adicionar**.
3. Procure **Doug Sidebar**, abra e clique em **Instalar** (confirme na janela).
4. Confira o recurso: **Configurações → Dashboards → ⋮ → Recursos**. O Marketplace costuma adicionar sozinho. Se o seu painel é gerenciado em **YAML** (ou a lista não mostrar o item), adicione `/local/community/ha_doug_sidebar/doug-sidebar.js` como **Módulo JavaScript** (em YAML: `lovelace: resources:` com `type: module`).
5. Recarregue a página com **Ctrl+F5**.

Se a gaveta já estiver no catálogo oficial, basta procurar **Doug Sidebar** no Marketplace no passo 2 e pular a parte do link.

### Manual

1. Copie `dist/doug-sidebar.js` para `/config/www/`.
2. Adicione o recurso `/local/doug-sidebar.js` como **Módulo JavaScript** (em Recursos, ou em `lovelace: resources:` no YAML).
3. Recarregue com **Ctrl+F5**. Ao editar o arquivo depois, mude o final do endereço (`?v=2`) para o navegador baixar de novo.

## Como usar

1. Passe o mouse na borda da tela e clique na abinha colorida.
2. Clique na **engrenagem** para configurar.
3. Para um atalho para uma tela que já existe, use **Adicionar uma tela existente**.
4. Para organizar em grupos, na engrenagem crie **Seções** e escolha a seção de cada atalho na lista. Na gaveta, toque no título da seção para recolher.
5. Para esconder as abas do topo de uma tela (já que ela vai ficar na gaveta), no YAML da view coloque `visible: false`.

## English

A configurable edge drawer for Home Assistant dashboards: open on click or hover, auto-hide timer, choose and
order your panels, group them into collapsible Slack-style sections, add any dashboard view as a shortcut, with an icon picker. Install through HACS as a
*Dashboard/Plugin* repository and add the resource as a JavaScript module. Settings are stored per Home Assistant
user (in the user profile), so every user has their own drawer.

## Licença

MIT.
