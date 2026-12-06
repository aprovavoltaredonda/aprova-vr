---
titulo: Windows, arquivos e pastas
nivel: 1
resumo: Área de trabalho, Explorador de Arquivos, pastas, extensões de arquivos, Lixeira, atalhos de teclado do Windows, configurações e ferramentas do sistema.
---

## Elementos da interface

| Elemento | O que é |
|---|---|
| **Área de trabalho** (desktop) | tela inicial, com ícones e atalhos |
| **Barra de tarefas** | barra (geralmente na parte de baixo) com o botão **Iniciar**, os programas abertos e fixados, e a **área de notificação** (relógio, rede, volume) |
| **Menu Iniciar** | acesso aos programas, configurações e desligamento |
| **Explorador de Arquivos** | programa para **gerenciar arquivos e pastas** (abre com **Windows + E**) |
| **Lixeira** | guarda arquivos **excluídos** do disco local, permitindo **restaurá-los** |
| **Atalho** | ícone com uma **setinha** que **aponta** para um arquivo, pasta ou programa; **apagar o atalho não apaga o original** |

## Arquivos e pastas

- **Arquivo**: unidade de informação (documento, foto, programa). Tem **nome** e **extensão** (que indica o tipo).
- **Pasta** (diretório): "gaveta" que organiza arquivos e outras pastas (subpastas).
- **Caminho**: o "endereço" do arquivo. Ex.: `C:\Usuários\Ana\Documentos\relatorio.docx`.

### Caracteres proibidos em nomes de arquivos no Windows

**\ / : * ? " < > |**

> **Atenção:** o Windows **não diferencia** maiúsculas de minúsculas nos nomes ("Relatorio.docx" e "relatorio.docx" são o mesmo nome na mesma pasta). O **Linux diferencia**.

### Extensões que caem

| Extensão | Tipo |
|---|---|
| **.docx**, .doc / **.odt** | texto do Word / do LibreOffice Writer |
| **.xlsx**, .xls / **.ods** | planilha do Excel / do LibreOffice Calc |
| **.pptx**, .ppt / **.odp** | apresentação do PowerPoint / do Impress |
| **.pdf** | documento portátil (Adobe) |
| **.txt** | texto sem formatação |
| **.jpg**, .png, .gif, .bmp | imagens |
| **.mp3**, .wav | áudio |
| **.mp4**, .avi, .mkv | vídeo |
| **.zip**, .rar, .7z | arquivos **compactados** |
| **.exe**, .msi | **executáveis** (programas) no Windows |
| **.html**, .htm | páginas da web |
| **.csv** | dados separados por vírgula ou ponto e vírgula (abre em planilhas) |

> **Atenção:** desconfie de anexos **.exe**, **.bat**, **.scr** ou de nomes com **extensão dupla** ("foto.jpg.exe"): são formas comuns de espalhar vírus.

## Copiar, mover, renomear e excluir

| Ação | Atalho | Observação |
|---|---|---|
| **Copiar** | **Ctrl + C** | cria cópia; o original fica |
| **Recortar** | **Ctrl + X** | para **mover** |
| **Colar** | **Ctrl + V** | |
| **Desfazer** | **Ctrl + Z** | |
| **Refazer** | **Ctrl + Y** | |
| **Selecionar tudo** | **Ctrl + A** | |
| **Renomear** | **F2** | |
| **Excluir** (vai para a Lixeira) | **Delete** | |
| **Excluir permanentemente** (sem passar pela Lixeira) | **Shift + Delete** | pede confirmação |
| Selecionar itens **não consecutivos** | **Ctrl + clique** | |
| Selecionar itens **em sequência** | **Shift + clique** | |

### Arrastar com o mouse

| Situação | Resultado ao arrastar |
|---|---|
| Para outra pasta **na mesma unidade** (mesmo disco) | **move** |
| Para **outra unidade** (ex.: do C: para o pendrive) | **copia** |
| Arrastando com **Ctrl** pressionado | **copia** |
| Arrastando com **Shift** pressionado | **move** |
| Arrastando com **Alt** (ou Ctrl + Shift) | cria **atalho** |

### A Lixeira

- Recebe os arquivos excluídos do **disco local** (HD/SSD).
- Arquivos excluídos de **pendrive**, **cartão de memória** e **unidades de rede** em regra **não** vão para a Lixeira: são excluídos **definitivamente**.
- Arquivos **maiores** que o espaço configurado da Lixeira também são excluídos diretamente.
- Para recuperar: abrir a Lixeira e clicar em **Restaurar** (volta ao local original).
- **Esvaziar a Lixeira** apaga definitivamente.

## Atalhos com a tecla Windows

| Atalho | Função |
|---|---|
| **Windows** | abre o **menu Iniciar** |
| **Windows + E** | abre o **Explorador de Arquivos** |
| **Windows + D** | mostra a **área de trabalho** (minimiza/restaura tudo) |
| **Windows + L** | **bloqueia** o computador (volta para a tela de login) |
| **Windows + R** | abre o **Executar** |
| **Windows + I** | abre as **Configurações** |
| **Windows + V** | **histórico da área de transferência** |
| **Windows + Shift + S** | **recorte de tela** (captura de uma parte da tela) |
| **Windows + Tab** | visão de tarefas e **áreas de trabalho virtuais** |
| **Windows + seta** | encaixa a janela na lateral (**Snap**) |
| **Alt + Tab** | **alterna** entre janelas abertas |
| **Alt + F4** | **fecha** a janela ativa (na área de trabalho, abre "Desligar") |
| **Ctrl + Shift + Esc** | abre o **Gerenciador de Tarefas** |
| **Ctrl + Alt + Del** | tela de segurança (bloquear, trocar usuário, Gerenciador de Tarefas) |
| **Print Screen** | captura a tela inteira para a área de transferência |
| **F5** | **atualiza** a janela |

> **Dica de segurança:** ao sair da mesa, mesmo por um minuto, use **Windows + L** para **bloquear** o computador. Em órgãos públicos, deixar a sessão aberta é falha de segurança.

## Ferramentas e configurações

| Ferramenta | Função |
|---|---|
| **Configurações** (Windows + I) e **Painel de Controle** | ajustes do sistema (contas, rede, atualizações, aplicativos) |
| **Gerenciador de Tarefas** | ver e **encerrar** programas travados, ver uso de CPU e memória, gerenciar programas de **inicialização** |
| **Windows Update** | **atualizações** do sistema (inclusive de **segurança**) |
| **Microsoft Defender** (Segurança do Windows) | **antivírus** e **firewall** nativos |
| **Limpeza de Disco** | remove arquivos temporários |
| **Otimizar unidades** (desfragmentar) | reorganiza os dados do **HD** (o SSD não precisa de desfragmentação) |
| **Restauração do Sistema** | volta as configurações do sistema a um ponto anterior (não é backup de arquivos pessoais) |
| **Contas de usuário** | **administrador** (pode instalar programas e mudar configurações) x **padrão** (uso comum, mais seguro) |

> **Resumo:** Explorador de Arquivos (**Win + E**); caminho como `C:\pasta\arquivo.ext`; proibidos no nome: **\ / : * ? " < > |**. Extensões: **.docx/.odt**, **.xlsx/.ods**, **.pdf**, **.exe** (executável, cuidado), **.zip** (compactado). **Ctrl + C, X, V, Z, Y, A**; **F2** renomeia; **Delete** → Lixeira; **Shift + Delete** → permanente. Arrastar: mesma unidade **move**, outra unidade **copia**. Pendrive e rede **não** vão para a Lixeira. **Win + L** bloqueia; **Win + D** área de trabalho; **Alt + Tab** alterna; **Ctrl + Shift + Esc** Gerenciador de Tarefas.

## Teste rápido

1. Qual atalho exclui um arquivo sem enviá-lo para a Lixeira? **Shift + Delete.**
2. Arrastar um arquivo do disco C: para um pendrive copia ou move? **Copia.**
3. Qual atalho bloqueia o computador? **Windows + L.**
4. Apagar o atalho de um programa apaga o programa? **Não.**
