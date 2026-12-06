---
titulo: Segurança da informação: princípios, ameaças e proteção
nivel: 2
resumo: Confidencialidade, integridade e disponibilidade, autenticidade; tipos de malware (vírus, worm, trojan, ransomware, spyware), golpes (phishing, engenharia social), senhas, 2FA, antivírus, firewall, criptografia e assinatura digital.
---

## Os pilares da segurança da informação

| Princípio | Significado | Ameaça típica | Exemplo de proteção |
|---|---|---|---|
| **Confidencialidade** | só pessoas **autorizadas** acessam a informação | vazamento, espionagem | senha, criptografia, controle de acesso |
| **Integridade** | a informação **não é alterada** indevidamente | adulteração de dados | assinatura digital, hash, controle de versões |
| **Disponibilidade** | a informação está **acessível** quando necessário | queda de sistema, ataque DoS, ransomware | backup, redundância, no-break |
| **Autenticidade** | garante a **identidade** de quem enviou ou criou a informação | falsificação de remetente | assinatura digital, certificado digital |
| **Não repúdio** (irretratabilidade) | o autor **não pode negar** que praticou o ato | | assinatura digital |

Macete: **CIDA** (Confidencialidade, Integridade, Disponibilidade, Autenticidade).

> **Exemplo:** um guarda acessa o sistema de ocorrências e altera um registro para proteger um conhecido: viola a **integridade**. Se ele copia dados de vítimas e envia para terceiros: viola a **confidencialidade** (e comete infração disciplinar e, possivelmente, crime). Se o sistema cai num ataque e ninguém consegue registrar ocorrências: falha de **disponibilidade**.

## Malware: os programas maliciosos

| Tipo | Como age | Característica marcante |
|---|---|---|
| **Vírus** | infecta **outros arquivos** e programas e se espalha quando eles são **executados** | **precisa de um hospedeiro** e da **ação do usuário** |
| **Worm** (verme) | **se propaga sozinho** pela rede, explorando falhas, **sem** precisar infectar arquivos | **autorreplicação** automática; consome recursos da rede |
| **Cavalo de Troia** (trojan) | se disfarça de programa **legítimo** (jogo, "atualização") e executa ações maliciosas escondidas | **não se replica**; abre a porta para outros ataques |
| **Ransomware** | **sequestra** os dados, **criptografando-os**, e exige **resgate** (geralmente em criptomoeda) | ataca a **disponibilidade**; a melhor defesa é **backup** |
| **Spyware** | **espiona** o usuário e envia informações a terceiros | inclui **keylogger** (captura o que é **digitado**) e **screenlogger** (captura a **tela** e cliques) |
| **Adware** | exibe **propaganda** indesejada | |
| **Backdoor** | cria uma "porta dos fundos" para **acesso remoto** futuro | |
| **Bot / botnet** | o computador infectado passa a ser **controlado remotamente** e integra uma rede de "zumbis" usada em ataques | usado em ataques **DDoS** e envio de spam |
| **Rootkit** | esconde a presença do invasor e de outros malwares no sistema | difícil de detectar |

> **Atenção:** a diferença mais cobrada: **vírus** depende de **hospedeiro** e de **execução**; **worm** se **espalha sozinho** pela rede.

## Golpes e ataques

| Golpe | O que é | Exemplo |
|---|---|---|
| **Phishing** | mensagem **falsa** que imita uma instituição para **roubar dados** (senhas, cartão) | e-mail "do banco" pedindo para "atualizar o cadastro" num link falso |
| **Spear phishing** | phishing **direcionado** a uma pessoa ou órgão específico | e-mail que cita o nome e o cargo da vítima |
| **Smishing / vishing** | phishing por **SMS** / por **ligação telefônica** | SMS de "entrega retida, pague a taxa" |
| **Engenharia social** | manipulação **psicológica** para que a vítima entregue informações ou execute ações | falso técnico de TI que liga pedindo a senha |
| **Pharming** | redireciona o usuário para um **site falso** mesmo digitando o endereço certo (envenenamento de DNS) | |
| **Golpe do falso parente / WhatsApp clonado** | criminoso se passa por conhecido e pede dinheiro (Pix) | |
| **DoS / DDoS** | **sobrecarrega** um serviço com requisições até derrubá-lo (DDoS: de muitas máquinas, como uma botnet) | site da prefeitura fora do ar |
| **Força bruta** | testa **milhares de senhas** até acertar | |

> **Atenção:** nenhuma instituição séria pede **senha**, **código de verificação** ou **token** por e-mail, SMS ou telefone. O **código de 6 dígitos do WhatsApp** nunca deve ser repassado a ninguém.

## Proteções

| Ferramenta | Para quê |
|---|---|
| **Antivírus** (antimalware) | detecta e remove programas maliciosos; manter **atualizado** |
| **Firewall** | **filtra o tráfego** de rede, **bloqueando conexões** não autorizadas (de entrada e de saída); **não** é antivírus |
| **Atualizações** do sistema e dos programas | corrigem **falhas de segurança** (vulnerabilidades) |
| **Antispam** | filtra mensagens indesejadas |
| **VPN** | cria um "**túnel**" **criptografado** entre o dispositivo e a rede da organização (acesso remoto seguro) |
| **Backup** | cópia de segurança (a principal defesa contra **ransomware**) |

### Senhas e autenticação

- **Senha forte**: longa (**12 caracteres ou mais**), com letras maiúsculas e minúsculas, números e símbolos; **sem** dados pessoais (data de nascimento, nome do filho, placa do carro).
- **Não reutilizar** a mesma senha em vários serviços.
- Usar **gerenciador de senhas**.
- **Autenticação em dois fatores (2FA ou MFA)**: combina **dois** tipos de fator: algo que você **sabe** (senha), algo que você **tem** (celular, token) e algo que você **é** (biometria: digital, rosto). Mesmo que a senha vaze, o invasor precisa do segundo fator.

## Criptografia, assinatura e certificado digital

| Conceito | O que faz |
|---|---|
| **Criptografia simétrica** | usa **a mesma chave** para cifrar e decifrar |
| **Criptografia assimétrica** (de chave pública) | usa um **par de chaves**: **pública** (divulgada) e **privada** (secreta) |
| **Para garantir a confidencialidade** | o remetente cifra com a **chave pública do destinatário**; só a **chave privada do destinatário** decifra |
| **Assinatura digital** | o autor "assina" com a sua **chave privada**; qualquer um confere com a **chave pública** dele. Garante **autenticidade, integridade e não repúdio** (mas **não** confidencialidade) |
| **Hash** | "resumo" matemático único do arquivo; qualquer alteração muda o hash (verifica a **integridade**) |
| **Certificado digital** | documento eletrônico que **vincula uma chave pública a uma pessoa ou empresa**, emitido por uma **Autoridade Certificadora (AC)**; no Brasil, a cadeia oficial é a **ICP-Brasil** |

> **Atenção:** **assinatura digital** (com certificado ICP-Brasil, criptografia) é diferente de **assinatura digitalizada** (a imagem escaneada da assinatura, que **não** dá segurança jurídica nenhuma). Documentos assinados digitalmente com certificado ICP-Brasil têm **validade jurídica** (MP 2.200-2/2001).

## LGPD em poucas linhas

A **Lei Geral de Proteção de Dados (Lei 13.709/2018)** protege os **dados pessoais**. **Dados sensíveis** incluem origem racial, religião, opinião política, saúde, vida sexual, **dados genéticos e biométricos**. Os órgãos públicos tratam dados para cumprir suas funções legais, mas devem garantir **segurança**, **finalidade** e **necessidade**. Vazar dados de vítimas ou de cidadãos pode gerar responsabilidade administrativa, civil e penal.

> **Resumo:** pilares **CIDA**: **confidencialidade** (só autorizados), **integridade** (sem alteração), **disponibilidade** (acessível), **autenticidade** (identidade), + **não repúdio**. **Vírus** precisa de hospedeiro e execução; **worm** se espalha sozinho; **trojan** se disfarça; **ransomware** criptografa e pede **resgate** (defesa: **backup**); **spyware/keylogger** espiona. **Phishing** = isca falsa para roubar dados; **engenharia social** = manipulação. **Firewall** filtra tráfego (não é antivírus). **2FA**: dois fatores (sabe, tem, é). Criptografia assimétrica: **pública** cifra para o destinatário; assinatura usa a **privada** do autor. **ICP-Brasil**.

## Teste rápido

1. Qual malware se espalha sozinho pela rede, sem precisar de arquivo hospedeiro? **Worm.**
2. Um e-mail falso "do banco" pede para clicar num link e informar a senha. Que golpe é esse? **Phishing.**
3. A assinatura digital garante a confidencialidade da mensagem? **Não**: garante autenticidade, integridade e não repúdio.
4. Qual a principal defesa contra ransomware? **Backup** atualizado (e fora do alcance da máquina infectada).
