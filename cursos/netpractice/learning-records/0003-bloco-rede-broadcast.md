# LR-0003: Ainda confunde a máscara com o endereço de rede

- Data: 2026-12-03
- Tipo: lacuna observada
- Status: ativo

Na parada p2 da Aula 0003 (IP 10.8.3.140/26), respondeu 192 para o tamanho do bloco, 255.255.255.192 para a rede e 192 para o broadcast. Ou seja: reconhece o octeto que interessa da máscara (192), mas usa o valor da máscara como resposta nos três campos. Não fez 256 − 192 para achar o bloco, tratou a máscara como endereço de rede e tomou o começo do bloco seguinte (192) como broadcast, sem o prefixo 10.8.3.

**Evidência:** print da parada enviado no chat, primeira tentativa, todos os campos marcados como errados.

**Implicações:** o tamanho do bloco é pré-requisito de todas as regras dos níveis 6 a 10 (bloco por fio, rota que cobre o destino, sobreposição). Antes de avançar, reforçar "rede = endereço onde começa o bloco que contém o IP; broadcast = último endereço antes do próximo bloco; máscara é a régua, não o endereço", com vários exercícios de cabeça. Corresponde à aula 3 do mapa do curso (rede, broadcast, faixa), condensada na cena 2 da Aula 0003. Conferir se a segunda tentativa saiu certa antes de decidir.

**Atualização (2026-12-03, minutos depois):** depois da dica, explicou sozinho e certo: bloco 64, blocos de 64 em 64, a rede é o maior múltiplo que não passa de 140 (128), e o broadcast é 191 porque 192 começa o próximo bloco. Errou a conta escrita ("265 − 198" no lugar de 256 − 192) e ainda escrevia só o último octeto. Conceito corrigido com ajuda; falta mostrar sem dica (exercício 172.16.5.200/27 pedido no chat).

**Atualização (p3 da Aula 0003, 2026-12-03):** acertou na terceira tentativa (clicou .64 e .95 antes de .81). Depois explicou certo a conta 27 = 3 × 8 + 3, 224 e bloco 32, mas chamou o IP da interface (10.8.3.94) de "rede", listou os blocos sem o 0 e descreveu o bloco como "64~96". Mesma lacuna de vocabulário: rede = começo do bloco, não um IP qualquer dentro dele.
