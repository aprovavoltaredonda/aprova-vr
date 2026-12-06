---
titulo: Revisão final de Informática
nivel: 3
resumo: Tabela de atalhos (Windows, Word, Writer, Excel, navegador), quadros comparativos, siglas e protocolos, e situações práticas de segurança no serviço público.
---

## Os atalhos que mais caem

### Windows

| Atalho | Função |
|---|---|
| Ctrl + C / X / V | copiar / recortar / colar |
| Ctrl + Z / Y | desfazer / refazer |
| **F2** | renomear |
| **Delete** / **Shift + Delete** | excluir para a Lixeira / excluir permanentemente |
| **Win + E** | Explorador de Arquivos |
| **Win + D** | área de trabalho |
| **Win + L** | bloquear |
| **Win + Shift + S** | recorte de tela |
| **Alt + Tab** | alternar janelas |
| **Alt + F4** | fechar janela |
| **Ctrl + Shift + Esc** | Gerenciador de Tarefas |

### Word (português) x Writer

| Ação | Word | Writer |
|---|---|---|
| Negrito | **Ctrl + N** | **Ctrl + B** |
| Sublinhado | **Ctrl + S** | **Ctrl + U** |
| Itálico | Ctrl + I | Ctrl + I |
| Salvar | **Ctrl + B** | **Ctrl + S** |
| Selecionar tudo | **Ctrl + T** | **Ctrl + A** |
| Localizar | **Ctrl + L** | **Ctrl + F** |
| Centralizar | Ctrl + E | Ctrl + E |
| Justificar | Ctrl + J | Ctrl + J |
| Ortografia | F7 | F7 |
| Quebra de página | Ctrl + Enter | Ctrl + Enter |

### Excel

| Item | Regra |
|---|---|
| Referência absoluta | **$A$1** (F4 alterna; no Calc, Shift + F4) |
| Outra planilha | **Plan2!A1** (Excel) / **Planilha2.A1** (Calc) |
| Intervalo / células separadas | **A1:A10** / **A1;A10** |
| Concatenar | **&** |
| Erro de divisão por zero | **#DIV/0!** |
| Nome de função errado | **#NOME?** |
| Referência inválida | **#REF!** |
| Não encontrado (PROCV) | **#N/D** |

### Navegador

| Atalho | Função |
|---|---|
| Ctrl + T | nova aba |
| Ctrl + Shift + N | janela anônima (Chrome/Edge) |
| Ctrl + Shift + T | reabrir aba fechada |
| Ctrl + D / H / J | favoritos / histórico / downloads |
| Ctrl + F | localizar na página |
| F5 / Ctrl + F5 | atualizar / atualizar ignorando o cache |

## Quadros comparativos

| Par | Diferença |
|---|---|
| **RAM** x **ROM** | volátil, programas em uso x não volátil, somente leitura |
| **HD** x **SSD** | magnético, com partes móveis x flash, mais rápido |
| **Software livre** x **freeware** | 4 liberdades (pode ser pago) x gratuito (pode ser fechado) |
| **Internet** x **intranet** x **extranet** | pública x privada com tecnologias da internet x intranet aberta a parceiros |
| **HTTP** x **HTTPS** | sem criptografia x com criptografia (cadeado) |
| **POP3** x **IMAP** | baixa e (em geral) apaga do servidor x mantém sincronizado no servidor |
| **Cc** x **Cco** | cópia visível x cópia oculta |
| **Responder** x **encaminhar** | sem anexos, "RE:" x com anexos, "ENC:" |
| **Vírus** x **worm** | precisa de hospedeiro e execução x se espalha sozinho |
| **Firewall** x **antivírus** | filtra o tráfego de rede x detecta e remove malware |
| **Incremental** x **diferencial** | desde o último backup x desde o último completo |
| **Roteador** x **switch** | liga redes diferentes x liga computadores na mesma rede |
| **Assinatura digital** x **digitalizada** | criptografia com certificado (validade jurídica) x imagem escaneada |
| **Chave pública** x **privada** | divulgada (cifrar para o dono, conferir assinatura) x secreta (decifrar, assinar) |

## Siglas e protocolos

| Sigla | Significado |
|---|---|
| CPU / ULA / UC | processador / unidade lógica e aritmética / unidade de controle |
| URL | endereço de um recurso na web |
| DNS | traduz nomes em endereços IP |
| DHCP | distribui endereços IP automaticamente |
| SMTP / POP3 / IMAP | envio / recebimento (baixa) / recebimento (sincronizado) de e-mail |
| FTP | transferência de arquivos |
| VPN | túnel criptografado para acesso remoto seguro |
| 2FA / MFA | autenticação de dois / múltiplos fatores |
| ICP-Brasil | infraestrutura oficial de certificados digitais |
| LGPD | Lei Geral de Proteção de Dados (Lei 13.709/2018) |
| SaaS / PaaS / IaaS | software / plataforma / infraestrutura como serviço |
| LAN / MAN / WAN | rede local / metropolitana / de longa distância |
| WPA2 / WPA3 | padrões seguros de Wi-Fi (WEP é inseguro) |

## Situações práticas de segurança no serviço público

1. **E-mail do "setor de TI" pedindo a senha do sistema** para "manutenção": é **phishing**/engenharia social. Não responder; avisar a TI pelos canais oficiais.
2. **Sair da mesa com o sistema de ocorrências aberto**: bloquear com **Win + L**.
3. **Enviar aviso a todos os candidatos convocados**: usar **Cco** para não expor os e-mails.
4. **Pendrive desconhecido encontrado no estacionamento**: **não** conectar ao computador do órgão (técnica comum de ataque).
5. **Mensagem no WhatsApp de "chefe" com número novo pedindo Pix urgente**: golpe do **falso contato**; confirmar por **ligação** ou pessoalmente.
6. **Computador da base com aviso "seus arquivos foram criptografados, pague em bitcoin"**: **ransomware**. Desconectar da rede, **não pagar**, acionar a TI; restaurar do **backup**.
7. **Compartilhar planilha com dados de vítimas por link "qualquer pessoa com o link"**: risco de **vazamento** (confidencialidade, LGPD). Restringir o acesso às pessoas autorizadas.
8. **Senha "guarda123" usada no e-mail, no banco e no sistema**: senha **fraca** e **reutilizada**. Trocar por senhas longas, diferentes, com **2FA**.

> **Resumo:** revise as **tabelas de atalhos** (especialmente **Word em português x Writer**), os **pares** e os **protocolos**. Em segurança, guarde: **CIDA**, **vírus x worm**, **phishing**, **ransomware → backup**, **firewall ≠ antivírus**, **2FA**. Depois, treine na aba **Exercícios**.
