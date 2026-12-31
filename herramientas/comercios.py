"""Pone a cada rotulo el nombre real del local (Overture Maps, places). Uso: python3 herramientas/comercios.py <carpeta con place.json> juego/datos
Farmacias, clinicas y nombres de persona se quedan con el rotulo generico: son datos de particulares."""
import json, math, re, sys
CR, SAL = sys.argv[1:3]; LON0, LAT0 = -3.6875, 40.4760; KX, KY = 111320 * math.cos(math.radians(LAT0)), 111045
ROT = dict(bar='BAR', restaurant='RESTAURANTE', casual_eatery='CAFETERÍA', cafe='CAFETERÍA', coffee_shop='CAFETERÍA', bank_or_credit_union='BANCO', food_and_beverage_store='ALIMENTACIÓN', hotel='HOTEL',
           hardware_home_and_garden_store='FERRETERÍA', gym='GIMNASIO', fashion_and_apparel_store='MODA', automotive_service='TALLER', fast_food_restaurant='HAMBURGUESERÍA', convenience_store='ALIMENTACIÓN', shipping_or_delivery_service='MENSAJERÍA')
CADENAS = {r'\bdia\b': 'Dia', 'bbva': 'BBVA', 'santander': 'Santander', 'caixa': 'CaixaBank', 'bankinter': 'Bankinter', 'sabadell': 'Sabadell', 'mercadona': 'Mercadona', 'ahorramas': 'Ahorramás', 'carrefour': 'Carrefour Express', "mcdonald": "McDonald's", 'burger king': 'Burger King', 'starbucks': 'Starbucks', 'rodilla': 'Rodilla', 'telepizza': 'Telepizza', 'coviran': 'Covirán', 'kutxa': 'Kutxabank', 'santagloria': 'Santagloria', 'llao': 'Llaollao', 'correos': 'Correos', 'suma': 'Suma', 'vips': 'VIPS', 'abanca': 'Abanca'}
PALABRAS = r'bar|caf|rest|taber|mes[oó]n|casa|asador|pizz|cervec|panad|pastel|frut|carnic|super|bodega|hotel|hostal|gym|gim|fit|taller|auto|moda|calzad|[oó]ptica|ferret|cocina|mueble|pollo|burger|kebab|sushi|churr|obrador|alimenta|market|store|shop|tienda|boutique|la |el |las |los |de '
FUERA = {'Contactos Matrimoniales', 'Teodoro Querejeta', 'Roberto L', 'Paco Alvar', 'kike', 'Charly abdo', 'Restaurante Vietnamita Mr', 'Periodismo Gastronómico', 'Oficinas Centrales', 'Restaurante', 'Barrio de La Ventilla', 'Donde Natalia', 'KIS Espana'}
def limpia(n):
    l = n.lower()
    for k, v in CADENAS.items():
        if re.search(k, l): return v
    n = re.split(r'\s*[|(,:]|\s+[-–l]\s+|\.\s|\s+en madrid', n, flags=re.I)[0]; n = re.sub(r'\b(s\.?l\.?u?|s\.?a\.?|madrid|españa)\.?$', '', n.strip(), flags=re.I); n = re.sub(r'[^\w\s.&\'’áéíóúñ+-]', '', n); n = re.sub(r'\s+', ' ', n).strip(' .-')
    n = {'Estanco N': 'Estanco'}.get(n, n); p = n.split()
    if n in FUERA: return None
    if not 2 <= len(n) <= 26 or (len(p) >= 2 and len(p) < 6 and all(w[0].isupper() for w in p if w not in ('de', 'del', 'la', 'y')) and not re.search(PALABRAS, n.lower() + ' ') and len(p) > 2): return None
    return n
L = []
for r in json.load(open(f'{CR}/place.json')):
    c = ROT.get(r.get('basic_category')); n = r['names'] and limpia(r['names']['primary'])
    if c and n and (r['confidence'] or 0) >= .6 and r.get('operating_status') != 'permanently_closed':
        g = r['geometry']; lo, la = g if isinstance(g, list) else g['coordinates']; L.append((c, n, (lo - LON0) * KX, -(la - LAT0) * KY))
C = json.load(open(f'{SAL}/cosas.json')); k = 0; ya = set()
for o in C:
    if o[0] != 8: continue
    del o[5:]; m = min(((math.hypot(q[2] - o[1] / 10, q[3] - o[2] / 10), i) for i, q in enumerate(L) if q[0] == o[4] and i not in ya), default=(99, 0))
    if m[0] < 27: ya.add(m[1]); o.append(L[m[1]][1]); k += 1
json.dump(C, open(f'{SAL}/cosas.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(k, 'con nombre'); print(sorted(o[5] for o in C if o[0] == 8 and len(o) > 5))
