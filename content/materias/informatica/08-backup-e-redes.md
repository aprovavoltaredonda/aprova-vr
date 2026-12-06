---
titulo: Backup, redes de computadores e dispositivos móveis
nivel: 3
resumo: Tipos de backup (completo, incremental, diferencial), regra 3-2-1, tipos de rede (LAN, MAN, WAN), equipamentos (roteador, switch, modem), Wi-Fi, topologias e cuidados com celulares e aplicativos.
---

## Backup (cópia de segurança)

**Backup** é a cópia dos dados para outro local, que permite **recuperá-los** em caso de perda (defeito no disco, roubo do equipamento, exclusão acidental, **ransomware**).

### Tipos de backup

| Tipo | O que copia | Restauração | Espaço e tempo |
|---|---|---|---|
| **Completo** (full, normal) | **todos** os arquivos selecionados, sempre | a mais **simples**: basta o último completo | **mais** espaço e tempo |
| **Incremental** | só o que mudou **desde o último backup de qualquer tipo** (completo **ou** incremental) | precisa do último **completo + todos os incrementais** seguintes, em ordem | **menos** espaço e tempo para fazer; restauração mais trabalhosa |
| **Diferencial** | o que mudou **desde o último backup completo** | precisa do último **completo + o último diferencial** | cresce a cada dia até o próximo completo; restauração mais simples que o incremental |

> **Exemplo:** backup **completo** no domingo; de segunda a sexta, **incrementais**. Se os dados se perdem na sexta, é preciso restaurar o completo de domingo **e** os incrementais de segunda, terça, quarta e quinta (e sexta, se houver). Com **diferenciais**, bastaria o completo de domingo **e** o diferencial mais recente.

> **Dica:** **incremental** = desde o **último backup** (qualquer um); **diferencial** = desde o último **completo**.

### Boas práticas

- **Regra 3-2-1**: ter **3 cópias** dos dados, em **2 mídias diferentes**, sendo **1 fora** do local (por exemplo, na nuvem).
- **Testar** a restauração periodicamente (backup que não restaura não serve).
- Manter uma cópia **desconectada** (offline) ou imutável: o ransomware costuma criptografar também os backups acessíveis pela rede.
- Proteger os backups com **criptografia** e controle de acesso (eles contêm dados sensíveis).
- **Sincronização** (ex.: pasta do OneDrive) **não é** exatamente backup: se o arquivo for apagado ou criptografado no computador, a mudança é **replicada** na nuvem (embora os serviços tenham lixeira e histórico de versões).

### Mídias de backup

HD externo, SSD externo, **pendrive**, **fita magnética** (grandes volumes em empresas), **NAS** (servidor de arquivos em rede), **nuvem**.

## Redes de computadores

### Por abrangência

| Tipo | Abrangência | Exemplo |
|---|---|---|
| **PAN** | pessoal, poucos metros | fone Bluetooth conectado ao celular |
| **LAN** | **local**: uma sala, um prédio | a rede da base da guarda |
| **MAN** | **metropolitana**: uma cidade | rede que liga os prédios da Prefeitura pela cidade |
| **WAN** | **longa distância**: países, continentes | a **internet** é a maior WAN |
| **WLAN** | LAN **sem fio** | Wi-Fi do escritório |

### Equipamentos

| Equipamento | Função |
|---|---|
| **Modem** | converte o sinal da operadora (fibra, cabo, telefone) para a rede local e vice-versa |
| **Roteador** | **interliga redes** diferentes (a rede local à internet) e escolhe o caminho dos pacotes; normalmente distribui IPs (DHCP) e, muitas vezes, também é ponto de acesso Wi-Fi |
| **Switch** | conecta vários computadores **na mesma rede local**, enviando os dados **só ao destinatário** correto |
| **Hub** | equipamento antigo que repete os dados para **todas** as portas (menos eficiente e menos seguro) |
| **Access point** | ponto de acesso **sem fio** (Wi-Fi) |
| **Placa de rede** | interface do computador com a rede (com fio ou Wi-Fi) |

### Topologias (forma de ligação)

| Topologia | Como é | Característica |
|---|---|---|
| **Estrela** | todos ligados a um **equipamento central** (switch) | a mais comum; se um cabo falha, só aquele computador sai; se o **central** falha, a rede para |
| **Barramento** | todos ligados a um **cabo único** | antiga; uma falha no cabo derruba a rede |
| **Anel** | cada computador ligado ao próximo, formando um **círculo** | |
| **Malha** (mesh) | **vários caminhos** entre os pontos | alta **redundância** (usada na internet e em Wi-Fi mesh) |

### Wi-Fi: cuidados

- Usar criptografia **WPA2** ou, de preferência, **WPA3** (o **WEP** é **inseguro**, ultrapassado).
- Trocar a **senha padrão** do roteador e da rede.
- **Redes Wi-Fi públicas** (praças, rodoviárias, cafés) podem ser monitoradas: evite acessar **bancos** e sistemas sensíveis nelas, ou use **VPN**.

## Dispositivos móveis e aplicativos

- **Bloqueio de tela** com senha, PIN, padrão ou biometria.
- Instalar aplicativos **só das lojas oficiais** (Google Play, App Store).
- Conferir as **permissões** pedidas pelos aplicativos (uma lanterna não precisa acessar contatos e localização).
- Ativar a **localização e o bloqueio remoto** (para encontrar ou apagar o aparelho em caso de roubo).
- Manter o sistema **atualizado**.
- Em caso de **roubo**: registrar ocorrência, bloquear o chip na operadora, bloquear o aparelho pelo **IMEI** e trocar as senhas, principalmente de bancos e e-mail.

> **Atenção:** para o servidor público, o celular **pessoal** não deve armazenar documentos e fotos de **ocorrências** fora dos sistemas oficiais. Fotos de vítimas, presos ou cenas de crime em grupos de mensagens violam a **privacidade** e podem gerar responsabilidade (Lei Geral de Proteção de Dados, ECA, Lei de Abuso de Autoridade).

> **Resumo:** backup **completo** (tudo), **incremental** (desde o **último backup** qualquer; restaura completo + **todos** os incrementais), **diferencial** (desde o **último completo**; restaura completo + **último** diferencial). Regra **3-2-1**; testar restauração; cópia **offline** contra ransomware; sincronização não é backup. Redes: **PAN, LAN, MAN, WAN** (internet); **roteador** liga redes diferentes; **switch** liga computadores na mesma rede; topologia **estrela** é a mais comum. Wi-Fi com **WPA2/WPA3** (WEP é inseguro). Celular: lojas oficiais, permissões, bloqueio, IMEI.

## Teste rápido

1. Qual backup copia só o que mudou desde o último backup completo? **Diferencial.**
2. Qual equipamento interliga a rede local à internet? **Roteador.**
3. A internet é exemplo de qual tipo de rede? **WAN.**
4. Qual padrão de segurança de Wi-Fi é considerado inseguro? **WEP.**
