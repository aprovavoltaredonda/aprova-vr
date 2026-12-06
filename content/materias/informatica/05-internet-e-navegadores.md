---
titulo: Internet, navegadores e buscas
nivel: 2
resumo: Conceitos de internet, intranet e extranet, URL e protocolos (HTTP, HTTPS, DNS), navegadores e seus recursos, atalhos, navegação anônima, cookies e técnicas de busca no Google.
---

## Conceitos

| Termo | Significado |
|---|---|
| **Internet** | rede **mundial** de computadores, pública, baseada nos protocolos **TCP/IP** |
| **Intranet** | rede **privada** de uma organização, que usa as **mesmas tecnologias** da internet (navegador, páginas, TCP/IP), mas com acesso **restrito** aos membros (ex.: o portal interno da Prefeitura) |
| **Extranet** | parte da intranet aberta, de forma **controlada**, a **parceiros externos** (fornecedores, outros órgãos) |
| **WWW** (World Wide Web) | o sistema de **páginas** ligadas por **hiperlinks**, acessadas por navegadores |
| **Navegador** (browser) | programa para acessar páginas: **Chrome**, **Edge**, **Firefox**, **Safari** |
| **Buscador** (motor de busca) | site para pesquisar conteúdo: **Google**, Bing |

> **Atenção:** "**internet**" e "**web**" não são sinônimos: a web é **um dos serviços** da internet (há outros: e-mail, transferência de arquivos, mensagens).

## Endereço de uma página: a URL

Exemplo: **https://www.voltaredonda.rj.gov.br/guarda/noticias.html**

| Parte | Significado |
|---|---|
| **https://** | **protocolo** (HTTPS = HTTP **seguro**, com criptografia) |
| **www** | subdomínio (servidor web) |
| **voltaredonda.rj.gov.br** | **domínio** (".gov" = governo; ".br" = Brasil) |
| **/guarda/noticias.html** | **caminho** do arquivo no servidor |

Domínios de 1º nível no Brasil: **.com.br** (comercial), **.gov.br** (governo), **.org.br** (organizações sem fins lucrativos), **.edu.br** (educação), **.jus.br** (Judiciário), **.mp.br** (Ministério Público), **.leg.br** (Legislativo).

## Protocolos que caem

| Protocolo | Função |
|---|---|
| **HTTP** | transferência de páginas web (sem criptografia) |
| **HTTPS** | HTTP **seguro**, com criptografia (**TLS/SSL**); o navegador mostra um **cadeado** |
| **DNS** | **traduz nomes** de domínio (www.exemplo.com.br) em **endereços IP** (os números dos computadores) |
| **TCP/IP** | conjunto de protocolos base da internet |
| **IP** | endereçamento: cada dispositivo na rede tem um **endereço IP** (IPv4: 192.168.0.1; IPv6: mais longo) |
| **DHCP** | atribui **automaticamente** endereços IP aos dispositivos da rede |
| **FTP** | **transferência de arquivos** |
| **SMTP** | **envio** de e-mails |
| **POP3** | **recebimento** de e-mails, baixando-os para o computador (em geral, apagando do servidor) |
| **IMAP** | **recebimento** de e-mails mantendo-os **no servidor** (sincronizado em vários dispositivos) |

> **Atenção:** o **cadeado** do HTTPS indica que a **comunicação** está **criptografada**, mas **não garante** que o site seja **honesto**: golpistas também usam HTTPS. Confira sempre o **endereço** (sites de golpe imitam nomes, como "voltaredonda-rj.com" em vez de ".gov.br").

## Recursos dos navegadores

| Recurso | O que é |
|---|---|
| **Abas** | várias páginas na mesma janela |
| **Favoritos** (marcadores) | salvar endereços (**Ctrl + D**) |
| **Histórico** | lista das páginas visitadas (**Ctrl + H**) |
| **Downloads** | lista dos arquivos baixados (**Ctrl + J**) |
| **Navegação anônima / privada / InPrivate** | **não salva** histórico, cookies e dados de formulário **no computador** depois de fechar a janela |
| **Cookies** | pequenos arquivos que os sites gravam no navegador para lembrar preferências, login e rastrear navegação |
| **Cache** | cópias de partes de páginas guardadas para carregar mais rápido |
| **Extensões** (complementos) | pequenos programas que adicionam funções (bloqueador de anúncios, gerenciador de senhas) |
| **Gerenciador de senhas** | salva senhas (use com senha mestra e autenticação em dois fatores) |

> **Atenção:** a navegação anônima **não** torna o usuário **invisível**: o **provedor de internet**, o **empregador** (na rede da empresa) e os **sites** visitados ainda podem saber o que foi acessado. Ela só evita que os dados fiquem gravados **no próprio computador**.

### Atalhos do navegador (Chrome, Edge, Firefox)

| Atalho | Função |
|---|---|
| **Ctrl + T** | nova **aba** |
| **Ctrl + N** | nova **janela** |
| **Ctrl + Shift + N** (Chrome/Edge) / **Ctrl + Shift + P** (Firefox e Edge) | janela **anônima/privada** |
| **Ctrl + W** | fecha a aba |
| **Ctrl + Shift + T** | **reabre** a última aba fechada |
| **Ctrl + Tab** | próxima aba |
| **Ctrl + D** | adiciona aos **favoritos** |
| **Ctrl + H** | **histórico** |
| **Ctrl + J** | **downloads** |
| **Ctrl + F** | **localizar** na página |
| **F5** / **Ctrl + R** | **atualizar** a página |
| **Ctrl + F5** | atualizar **ignorando o cache** |
| **Ctrl + L** ou **F6** | seleciona a **barra de endereços** |
| **Ctrl + +** / **Ctrl + −** / **Ctrl + 0** | aumentar / diminuir / restaurar o **zoom** |
| **F11** | tela cheia |

## Técnicas de busca no Google

| Técnica | Exemplo | Resultado |
|---|---|---|
| **Aspas** | "guarda municipal de volta redonda" | busca a **frase exata** |
| **Sinal de menos** | concurso guarda **-convocação** | **exclui** a palavra |
| **site:** | edital **site:**voltaredonda.rj.gov.br | busca só **naquele site** |
| **filetype:** | edital guarda **filetype:pdf** | busca só **arquivos** daquele tipo |
| **OR** | concurso PMERJ **OR** PCERJ | um **ou** outro termo |
| **\*** (curinga) | "lei * das guardas municipais" | completa a palavra que falta |
| **intitle:** | **intitle:**edital guarda | a palavra deve estar no **título** da página |
| **define:** | **define:**flagrante | definição da palavra |

> **Exemplo:** para achar o edital da guarda no site oficial da banca, em PDF: **edital guarda site:fevre.com.br filetype:pdf**.

## Outros conceitos

- **Upload**: enviar arquivo **do** seu computador **para** a internet. **Download**: baixar **da** internet **para** o computador.
- **Streaming**: assistir ou ouvir conteúdo **sem baixar** o arquivo inteiro (vídeos, músicas, lives).
- **Banda larga**: conexão de alta velocidade (fibra óptica, cabo, 4G/5G).
- **Wi-Fi**: rede **sem fio** local; **Bluetooth**: conexão sem fio de **curto alcance** entre dispositivos.
- **Computação em nuvem**: guardar arquivos e usar programas em servidores pela internet (Google Drive, OneDrive).

> **Resumo:** **internet** (pública, TCP/IP), **intranet** (privada, mesmas tecnologias), **extranet** (intranet aberta a parceiros). URL = **protocolo + domínio + caminho**; **.gov.br** = governo. **HTTPS** criptografa (cadeado), mas não garante honestidade do site; **DNS** traduz nomes em IP; **SMTP** envia e-mail; **POP3** baixa; **IMAP** mantém no servidor. Anônima **não** salva dados **no computador**, mas não esconde do provedor. Atalhos: **Ctrl + T** aba, **Ctrl + Shift + N** anônima, **Ctrl + Shift + T** reabre aba, **Ctrl + D** favorito, **Ctrl + H** histórico, **Ctrl + J** downloads. Busca: **"aspas"**, **-excluir**, **site:**, **filetype:**.

## Teste rápido

1. Qual protocolo traduz "www.google.com" em um endereço IP? **DNS.**
2. A navegação anônima impede que o provedor de internet saiba quais sites foram visitados? **Não.**
3. Qual atalho reabre a última aba fechada? **Ctrl + Shift + T.**
4. Como buscar só arquivos PDF no Google? **filetype:pdf.**
