"""Conferência dos números da Aula 0005 com o módulo ipaddress."""
from ipaddress import ip_address as A, ip_network as N, ip_interface as I
ok = 0
def check(c, nome):
    global ok
    assert c, nome
    ok += 1
# cena 2: casa e faculdade
casa = N("192.168.0.0/24")
for h in ("192.168.0.23", "192.168.0.31", "192.168.0.40", "192.168.0.52", "192.168.0.1"):
    check(A(h) in casa and A(h) not in (casa.network_address, casa.broadcast_address), "casa " + h)
check(A("10.20.35.118") not in casa and A("10.20.35.118").is_private, "faculdade é outra rede, privada")
# cena 3: máscara /24 e vizinhos
check(str(N("0.0.0.0/24").netmask) == "255.255.255.0", "/24")
check(A("192.168.0.40") in I("192.168.0.23/24").network, "impressora vizinha")
check(A("198.51.100.7") not in I("192.168.0.23/24").network, "site não vizinho")
# p02
net = I("192.168.0.23/24").network
check(A("192.168.0.200") in net, "p02 correta")
for x in ("192.168.1.23", "10.0.0.23", "198.51.100.23"): check(A(x) not in net, "p02 " + x)
# p03 revisão /28
n28 = I("192.168.0.23/28").network
check(str(N("0.0.0.0/28").netmask) == "255.255.255.240", "/28 decimal")
check(str(n28.network_address) == "192.168.0.16" and str(n28.broadcast_address) == "192.168.0.31", "p03")
check(A("192.168.0.40") not in n28, "impressora fora do /28")
# cena 4 / p04
check(A("192.168.0.1") in net and A("192.168.0.1") not in (net.network_address, net.broadcast_address), "p04 gateway ok")
check(A("192.168.1.1") not in net, "p04 gateway errado")
check(str(net.broadcast_address) == "192.168.0.255" and str(net.network_address) == "192.168.0.0", "p04 rede e broadcast")
# p05 netsim: com /28 nem a TV nem o roteador são vizinhos
check(A("192.168.0.1") not in n28 and A("192.168.0.40") not in n28, "p05 defeito")
check(A("10.8.0.50") in N("10.8.0.0/24") and A("10.8.0.1") in N("10.8.0.0/24"), "p05 servidor")
print(ok, "conferências OK")
