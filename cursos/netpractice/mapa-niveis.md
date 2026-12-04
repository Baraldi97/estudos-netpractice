# Mapa dos níveis oficiais

Para cada nível: o que aparece na topologia e quais aulas ele exige. Sem respostas e sem os números dos níveis (eles variam com o login).

Aulas (numeração do mapa do curso):
1. Binário e IPv4 · 2. Máscara e CIDR · 3. Rede, broadcast, faixa e número de hosts · 4. Mesma sub-rede ou não · 5. Endereços especiais e reservados · 6. Switch e roteador · 7. Gateway e rota padrão · 8. Tabela de rotas · 9. Ida e volta · 10. Internet · 11. Sub-redes que não se sobrepõem · 12. Método de diagnóstico

| Nível | O que aparece | O que você edita | Aulas necessárias | Cai na defesa? |
|---|---|---|---|---|
| 1 | dois pares de hosts, cada par ligado direto | IPs | 1, 2, 3, 4 | não |
| 2 | dois pares de hosts ligados direto | IPs e uma máscara | 1 a 5 | não |
| 3 | três hosts num switch | IPs e máscaras | 1 a 4, 6 | não |
| 4 | hosts, um switch e um roteador sem rotas | IPs e máscaras | 1 a 6, 11 | não |
| 5 | dois hosts em lados opostos de um roteador | IPs, máscaras e rotas | 1 a 9 | não |
| 6 | host, switch, roteador e Internet | IP, máscara e rotas | 1 a 10 | sim |
| 7 | dois hosts e dois roteadores em série | IPs, máscaras e rotas | 1 a 9, 11 | sim |
| 8 | dois hosts, dois roteadores e Internet | IPs, máscaras e rotas | 1 a 11 | sim |
| 9 | quatro hosts, switch, dois roteadores e Internet | quase tudo | 1 a 12 | sim |
| 10 | quatro hosts, switch, dois roteadores e Internet, muitos objetivos | poucos campos, muito diagnóstico | 1 a 12 | sim |

A defesa sorteia 3 níveis entre 6 e 10 (aba Evaluation da interface), com 15 minutos no total. Por isso as aulas 7 a 12 são o centro do curso, e as aulas 1 a 5 precisam virar cálculo de cabeça rápido.

## Aulas prontas e o que destravam
- Aula 0001, binário e IPv4 (`lessons/0001-binario-e-ipv4/`): base para todos os níveis; sozinha não resolve nenhum. Junto com as aulas 2 a 4, destrava os níveis 1 e 2.
- Aula 0002, máscara e CIDR (`lessons/0002-mascara-e-cidr/`): ler a máscara do nível 2 em diante e reconhecer máscara inválida. Referência: `reference/mascaras.html`.
- Aula 0003, níveis 6 a 10: as regras e o método (`lessons/0003-niveis-6-a-10/`), pedida pelo Rodrigo em 2026-12-03 como visão de conjunto da defesa. Condensa as aulas 3, 4 e 6 a 12 do mapa em 10 cenas (cerca de 10 min, acima do limite de 6 min a pedido dele), só com redes inventadas. Cobre: tamanho do bloco (rede, broadcast, faixa), sub-rede por fio e switch, rota e next hop vizinho, primeira rota que casa, ida e volta, Internet (RFC 1918, sem default, rota explícita de volta), divisão de bloco sem sobreposição e o método de diagnóstico. Destrava os níveis 6 a 10 (6: regras 1, 2 e 4; 7: regras 1 a 3 e sobreposição; 8 a 10: tudo, com o 10 quase só diagnóstico). Componente novo: `assets/topo.js` (topologia animada e régua de octeto).

- Aula 0004, a defesa passo a passo (`lessons/0004-defesa-passo-a-passo/`), pedida pelo Rodrigo em 2026-12-04: os mesmos conceitos da 0003 quebrados em passos menores, com analogias (barra de chocolate = bloco; CEP, casa e megafone = rede, host e broadcast; loteamento = sub-redes sem sobreposição; placas de estrada = rotas; carta de volta = ida e volta; ramal = IP privado) e reforço dos erros do LR-0003 (bloco, rede vs IP da interface, blocos desde o 0, broadcast vs próximo começo). Revisão de 2026-12-04 (pedido dele: todo termo definido, exemplos do dia a dia): cena 2 nova, a casa como nível (celular, TV, impressora, lâmpada, Wi-Fi = switch + roteador, IP, máscara e gateway lidos no próprio celular), DHCP no broadcast, tabela de rotas do celular, NAT; caixa "Termos desta cena" e glossário. Três resoluções comentadas de redes inventadas no formato dos níveis oficiais: cena 11 (formato do 6), cena 12 (formato do 7 e do 8), cena 13 (formato do 9 e do 10, diagnóstico com cinco porquês). Duas redes no simulador (formato do 6 e do 9/10). Destrava os níveis 6 a 10. Componentes novos: `assets/choco.js` (barra e laboratório), `assets/ficha.js` (ficha de sudoku), balões em `topo.js`, parada `barra` em `quiz.js`.

## Níveis resolvidos sozinho
_(registrar aqui só com evidência: nível, data, tempo, se precisou de ajuda)_
- Aula 0005, os conceitos da defesa (`lessons/0005-conceitos-da-defesa/`), pedida pelo Rodrigo em 2026-12-04: os conceitos que o README precisa citar (subject, cap. VI, p. 13) explicados com a receita de 30 segundos (o que é, na sua casa, no NetPractice): endereçamento TCP/IP (cena 2), máscara (cena 3), gateway padrão (cena 4, com a casa com defeito no simulador), switch e roteador (cena 5), OSI (cena 6), OSI e TCP/IP com encapsulamento (cena 7), a história completa do celular abrindo um site (cena 8). Não destrava um nível novo: serve para explicar qualquer campo dos níveis 1 a 10 em voz alta e para a seção Resources do README. Componentes novos: `assets/osi.js` (torre OSI e TCP/IP), `assets/conceitos.js` (fonte única dos 10 conceitos), `assets/arguicao.js` (treino oral com cronômetro). Folha: `reference/explicar-30s.html`.
