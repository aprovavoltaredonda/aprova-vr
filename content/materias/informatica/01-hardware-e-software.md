---
titulo: Hardware, software e conceitos básicos
nivel: 1
resumo: Componentes do computador, processador, memórias (RAM, ROM, cache), armazenamento (HD, SSD), periféricos de entrada e saída, unidades de medida e tipos de software e licenças.
---

## Hardware x software

- **Hardware**: a parte **física** do computador (o que se pode tocar): processador, memória, teclado, monitor.
- **Software**: os **programas** (instruções): sistema operacional, editor de texto, navegador.
- **Firmware**: software gravado em um componente de hardware para controlá-lo (por exemplo, a **BIOS/UEFI** da placa-mãe).

## Componentes internos

| Componente | Função |
|---|---|
| **Placa-mãe** (motherboard) | placa principal, onde todos os componentes se conectam |
| **Processador** (CPU) | o "cérebro": executa as instruções e faz os cálculos. Partes: **Unidade de Controle (UC)** e **Unidade Lógica e Aritmética (ULA)**, além dos **registradores** |
| **Memória RAM** | memória **principal**, de **trabalho**, onde ficam os programas **em execução**; é **volátil** (perde o conteúdo ao desligar) |
| **Memória ROM** | memória **somente leitura**, **não volátil**, guarda o firmware de inicialização |
| **Memória cache** | memória **muito rápida** e pequena, entre o processador e a RAM, que guarda os dados mais usados |
| **HD** (disco rígido) | armazenamento **permanente** (memória secundária), com discos magnéticos e partes móveis |
| **SSD** | armazenamento permanente **sem partes móveis** (memória flash): **mais rápido**, silencioso e resistente a impactos |
| **Placa de vídeo** (GPU) | processa as imagens |
| **Fonte** | converte a energia da tomada para o computador |

> **Atenção:** a **RAM** **não** guarda arquivos depois que o computador é desligado. Por isso é preciso **salvar** o documento no armazenamento (HD/SSD ou nuvem). Mais RAM permite abrir **mais programas ao mesmo tempo** sem lentidão.

### Hierarquia de memórias (da mais rápida e cara para a mais lenta e barata)

**Registradores → cache → RAM → SSD → HD → mídias externas**.

| Memória | Volátil? | Tipo |
|---|---|---|
| Registradores, cache, RAM | **sim** | primária |
| ROM | **não** | primária |
| HD, SSD, pendrive, cartão de memória | **não** | secundária (armazenamento) |

## Periféricos

| Tipo | Exemplos |
|---|---|
| **Entrada** (enviam dados ao computador) | **teclado**, **mouse**, **scanner**, **microfone**, **webcam**, leitor de código de barras, leitor biométrico |
| **Saída** (recebem dados do computador) | **monitor**, **impressora**, **caixas de som**, projetor |
| **Entrada e saída** (mistos) | **monitor touchscreen**, **impressora multifuncional** (que escaneia e imprime), **pendrive**, HD externo, modem, **headset** (fone + microfone) |

## Unidades de medida

- **Bit** (b): a menor unidade, 0 ou 1.
- **Byte** (B): **8 bits** (representa, por exemplo, um caractere).

| Unidade | Equivale a |
|---|---|
| 1 **KB** (kilobyte) | 1.024 bytes |
| 1 **MB** (megabyte) | 1.024 KB |
| 1 **GB** (gigabyte) | 1.024 MB |
| 1 **TB** (terabyte) | 1.024 GB |

> **Atenção:** a **velocidade de internet** é medida em **bits** por segundo (Mbps), e o **tamanho de arquivos**, em **bytes** (MB). Uma internet de 100 **Mbps** baixa, no máximo, cerca de 12,5 **MB** por segundo (100 ÷ 8).

## Software

### Tipos

| Tipo | O que é | Exemplos |
|---|---|---|
| **Sistema operacional** | gerencia o hardware e serve de base para os outros programas | **Windows**, **Linux**, **macOS**, **Android**, **iOS** |
| **Aplicativos** (software aplicativo) | executam tarefas para o usuário | Word, Excel, navegadores, WhatsApp |
| **Utilitários** | manutenção e segurança | **antivírus**, compactadores (WinRAR, 7-Zip), desfragmentador |
| **Drivers** | permitem que o sistema operacional "converse" com um hardware específico | driver da impressora |

### Licenças

| Tipo | Significado |
|---|---|
| **Software proprietário** | o código é fechado; uso conforme a **licença** do fabricante (geralmente paga). Ex.: Windows, Microsoft Office |
| **Software livre** | garante as **4 liberdades**: **executar** para qualquer propósito, **estudar** o código, **redistribuir** cópias e **modificar** e distribuir as modificações. Ex.: **Linux**, **LibreOffice**, Firefox |
| **Freeware** | gratuito, mas **não** necessariamente livre (o código pode ser fechado). Ex.: muitos leitores de PDF |
| **Shareware** / trial | versão de **avaliação**, gratuita por tempo ou com funções limitadas |
| **Código aberto** (open source) | o código é **público**; próximo do software livre, com ênfase técnica |

> **Atenção:** **software livre não é sinônimo de gratuito**: pode até ser vendido. O que o define são as **liberdades**. E **freeware** é gratuito, mas pode ter código fechado.

## Sistemas operacionais em uma frase

- **Windows** (Microsoft): o mais usado em computadores pessoais e órgãos públicos.
- **Linux**: software **livre**, com várias **distribuições** (Ubuntu, Debian, Fedora); muito usado em servidores. O **núcleo** se chama **kernel**; o usuário administrador é o **root**.
- **Android** (Google, baseado em Linux) e **iOS** (Apple): sistemas de celulares.

## Conceitos de computação em nuvem e dispositivos

- **Nuvem** (cloud computing): uso de recursos (armazenamento, programas) **pela internet**, em servidores remotos. Ex.: Google Drive, OneDrive, Microsoft 365.
- **Dispositivos móveis**: smartphones e tablets usam processadores e armazenamento do tipo **flash**, sem HD.

> **Resumo:** **hardware** (físico) x **software** (programas); firmware = software no hardware (BIOS/UEFI). **CPU** = UC + ULA. **RAM**: principal, **volátil**, programas em uso; **ROM**: somente leitura, **não volátil**; **cache**: rápida, entre CPU e RAM. **HD** (magnético) x **SSD** (flash, mais rápido). Periféricos de **entrada** (teclado, mouse, scanner, microfone), **saída** (monitor, impressora), **mistos** (touchscreen, multifuncional, pendrive). **1 byte = 8 bits**; KB, MB, GB, TB (×1.024). **Software livre** = 4 liberdades (não necessariamente grátis); **freeware** = grátis (não necessariamente livre).

## Teste rápido

1. A memória RAM é volátil? **Sim.**
2. Um scanner é periférico de entrada ou de saída? **Entrada.**
3. Quantos bits tem um byte? **8.**
4. O LibreOffice é software livre ou proprietário? **Livre.**
