#!/usr/bin/env python3
"""Confere com o módulo ipaddress cada número usado na Aula 0004.
Rodar: python3 conferencia.py  (sai com erro se alguma conta estiver errada)."""
import ipaddress as ip

def N(s): return ip.ip_network(s, strict=False)
def A(s): return ip.ip_address(s)
def bloco(p): return 2 ** (32 - p)
def rede(s): return N(s).network_address
def bc(s): return N(s).broadcast_address
def mask(p): return str(ip.ip_network(f"0.0.0.0/{p}").netmask)
def util(s):
    """IP pode ser usado numa interface: não é rede nem broadcast."""
    n = N(s); a = ip.ip_interface(s).ip
    return a != n.network_address and a != n.broadcast_address
def sobrepoe(a, b): return N(a).overlaps(N(b))
def cobre(rota, dst): return A(dst) in N(rota)
def privado(s):
    return any(A(s) in N(x) for x in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))

ok = 0
def check(cond, msg):
    global ok
    assert cond, msg
    ok += 1

# Cena 2: tamanho do bloco
check(mask(26) == "255.255.255.192" and bloco(26) == 64 == 256 - 192 == 2 ** 6, "/26")
check(bloco(27) == 32 == 256 - 224 and bloco(28) == 16 == 256 - 240 and bloco(30) == 4 == 256 - 252, "/27 /28 /30")
check(mask(29) == "255.255.255.248", "parada /29")
check(bloco(25) == 128 and N("0.0.0.0/255.255.255.252").prefixlen == 30, "parada blocos")
# Cena 3: começam no zero
check(str(rede("10.0.0.77/27")) == "10.0.0.64" and str(bc("10.0.0.77/27")) == "10.0.0.95", "77 /27")
check([i * 32 for i in range(8)] == [0, 32, 64, 96, 128, 160, 192, 224], "multiplos 32")
check(str(rede("10.0.0.200/28")).endswith(".192"), "parada 200 /28")
# Cena 4: CEP, casa, megafone
check(str(rede("172.19.30.163/27")) == "172.19.30.160" and str(bc("172.19.30.163/27")) == "172.19.30.191", "163 /27")
check(str(rede("172.19.30.192/27")) == "172.19.30.192", "proximo bloco")
check(str(rede("172.19.30.100/27")) == "172.19.30.96" and str(bc("172.19.30.100/27")) == "172.19.30.127", "parada 100 /27")
check(not util("172.19.30.96/27") and not util("172.19.30.127/27") and not util("172.19.30.128/27") and util("172.19.30.126/27"), "parada utilizaveis")
check(N("172.19.30.126/27") != N("172.19.30.128/27"), ".128 outra rede")
# Cena 5: mesmo fio
check(str(rede("198.51.100.45/26")) == "198.51.100.0" and str(bc("198.51.100.45/26")) == "198.51.100.63", "45 /26")
check(str(rede("198.51.100.45/28")) == "198.51.100.32" and str(bc("198.51.100.45/28")) == "198.51.100.47", "45 /28")
check(util("198.51.100.33/28") and N("198.51.100.33/28") == N("198.51.100.45/28"), "33 ok")
check(N("198.51.100.50/28") != N("198.51.100.45/28") and not util("198.51.100.47/28") and not util("198.51.100.32/28"), "distratores c5")
# Cena 6: loteamento
check(N("10.40.7.250/30") == N("10.40.7.248/30") and util("10.40.7.249/30") and util("10.40.7.250/30"), ".248/30")
check(A("10.40.7.1") in N("10.40.7.0/25"), ".1 em .0/25")
check(not sobrepoe("10.40.7.0/25", "10.40.7.128/26") and not sobrepoe("10.40.7.128/26", "10.40.7.248/30") and not sobrepoe("10.40.7.0/25", "10.40.7.248/30"), "pedacos certos")
check(sobrepoe("10.40.7.192/26", "10.40.7.248/30") and sobrepoe("10.40.7.64/26", "10.40.7.0/25") and sobrepoe("10.40.7.240/28", "10.40.7.248/30"), "distratores c6")
check(sobrepoe("10.40.7.0/24", "10.40.7.248/30"), "/24 engole tudo")
# Cena 7 e 8: placas e volta
A_, R1a, R1b, R2a, R2b, B_ = "10.40.7.100/25", "10.40.7.1/25", "10.40.7.250/30", "10.40.7.249/30", "10.40.7.129/26", "10.40.7.150/26"
check(N(A_) == N(R1a) and N(R1b) == N(R2a) and N(R2b) == N(B_), "fios c7")
check(all(util(x) for x in (A_, R1a, R1b, R2a, R2b, B_)), "utilizaveis c7")
check(cobre("10.40.7.128/26", "10.40.7.150") and cobre("10.40.7.0/25", "10.40.7.100"), "rotas c7")
check(A("10.40.7.250") in N(R2a) and A("10.40.7.1") not in N(R2a) and A("10.40.7.1") not in N(R2b), "next hop c7")
check(cobre("0.0.0.0/0", "192.0.2.9") and cobre("192.0.2.0/24", "192.0.2.9"), "first match")
check(not cobre("10.40.7.0/26", "10.40.7.100"), "volta para em R2")
check(cobre("10.40.7.64/26", "10.40.7.100") and not cobre("10.40.7.128/25", "10.40.7.100"), "distratores c8")
# Cena 9: Internet e ramal
check(privado("172.20.5.9") and privado("192.168.0.9") and privado("10.1.1.9") and not privado("172.32.5.9"), "privados")
check(cobre("203.0.113.64/26", "203.0.113.70") and cobre("203.0.113.64/26", "203.0.113.100") and N("203.0.113.64/26").num_addresses == 64, "64/26")
check(not cobre("203.0.113.64/27", "203.0.113.100") and not cobre("203.0.113.0/31", "203.0.113.70") and not cobre("203.0.113.128/25", "203.0.113.70"), "distratores c9")
check(not cobre("203.0.113.0/31", "203.0.113.70") and cobre("203.0.113.64/27", "203.0.113.70"), "visual c9")
# Cena 10: resolução 1
check(N("198.51.100.200/26") == N("198.51.100.193/26") and str(rede("198.51.100.200/26")) == "198.51.100.192", "W e R")
check(N("192.0.2.34/28") == N("192.0.2.33/28") and util("192.0.2.34/28") and util("192.0.2.33/28"), "R e Internet")
check(not cobre("198.51.100.0/31", "198.51.100.200") and cobre("198.51.100.192/26", "198.51.100.200"), "rota Internet c10")
check(not cobre("10.0.0.0/8", "192.0.2.33"), "rota 10/8 nao serve")
# Sua vez 1
check(N("203.0.113.75/27") == N("203.0.113.94/27") == N("203.0.113.80/27") and str(rede("203.0.113.75/27")) == "203.0.113.64", "sua vez 1")
check(N("192.0.2.66/30") == N("192.0.2.65/30") and util("192.0.2.66/30") and util("192.0.2.65/30"), "sua vez 1 link")
# Cena 11: resolução 2
blk = N("203.0.113.0/26")
pcs = ["203.0.113.60/30", "203.0.113.0/28", "203.0.113.16/28"]
check(all(N(p).subnet_of(blk) for p in pcs), "dentro do /26")
check(not any(sobrepoe(a, b) for i, a in enumerate(pcs) for b in pcs[i + 1:]), "sem sobreposicao c11")
check(N("203.0.113.62/30") == N("203.0.113.61/30") and util("203.0.113.62/30") and util("203.0.113.61/30"), "link c11")
check(cobre("203.0.113.0/27", "203.0.113.2") and cobre("203.0.113.0/27", "203.0.113.18") and not cobre("203.0.113.0/27", "203.0.113.61"), "rota R1 c11")
check(privado("192.168.0.2"), "C privado")
# Cena 12: diagnóstico
check(privado("10.40.9.5") and not sobrepoe("198.51.100.128/26", "198.51.100.0/25") and not sobrepoe("198.51.100.128/26", "198.51.100.252/30"), "c12")
check(N("192.0.2.10/30") == N("192.0.2.9/30") and util("192.0.2.10/30") and util("192.0.2.9/30"), "c12 link Internet")
check(cobre("198.51.100.0/24", "198.51.100.130"), "c12 rota Internet")
# Sua vez 2
check(N("203.0.113.10/25") == N("203.0.113.1/25") == N("203.0.113.20/25"), "sv2 switch")
check(sobrepoe("203.0.113.254/24", "203.0.113.1/25"), "sv2 armadilha /24")
check(N("203.0.113.254/30") == N("203.0.113.253/30") and not sobrepoe("203.0.113.252/30", "203.0.113.0/25"), "sv2 link")
check(not sobrepoe("203.0.113.128/26", "203.0.113.252/30") and not sobrepoe("203.0.113.128/26", "203.0.113.0/25"), "sv2 H3")
check(N("192.0.2.18/30") == N("192.0.2.17/30") and util("192.0.2.18/30") and util("192.0.2.17/30"), "sv2 Internet")
check(cobre("203.0.113.0/24", "203.0.113.130") and cobre("203.0.113.0/24", "203.0.113.20"), "sv2 rota Internet")
# Cena 1b: a casa
check(A("192.168.0.1") in N("192.168.0.23/24") and mask(24) == "255.255.255.0" and privado("192.168.0.23"), "casa")
print(f"{ok} conferências OK")
