"""Descarga de Overture Maps (abierto, incluye OpenStreetMap) los datos de la zona.
Uso: pip install pyarrow shapely && python3 herramientas/descargar_datos.py [carpeta]"""
import json, os, sys
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
from shapely import wkb
from shapely.geometry import mapping

VERSION = '2026-12-16.0'
OESTE, ESTE, SUR, NORTE = -3.6995, -3.6755, 40.4640, 40.4855
CAPAS = [('buildings', 'building'), ('buildings', 'building_part'), ('transportation', 'segment'),
         ('base', 'land_use'), ('base', 'land'), ('base', 'water'), ('base', 'infrastructure'), ('places', 'place')]

salida = sys.argv[1] if len(sys.argv) > 1 else 'datos_crudos'
os.makedirs(salida, exist_ok=True)
op = dict(anonymous=True, region='us-west-2')
if os.environ.get('HTTPS_PROXY'):
    op['proxy_options'] = os.environ['HTTPS_PROXY']
if os.environ.get('SSL_CERT_FILE'):
    op['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
s3 = fs.S3FileSystem(**op)
c = lambda k: pc.field('bbox', k)
zona = (c('xmin') < ESTE) & (c('xmax') > OESTE) & (c('ymin') < NORTE) & (c('ymax') > SUR)
for tema, tipo in CAPAS:
    d = ds.dataset(f'overturemaps-us-west-2/release/{VERSION}/theme={tema}/type={tipo}/', filesystem=s3, format='parquet')
    filas = d.to_table(filter=zona).to_pylist()
    for f in filas:
        f['geometry'] = mapping(wkb.loads(f['geometry']))
    json.dump(filas, open(f'{salida}/{tipo}.json', 'w'), default=str)
    print(tipo, len(filas), flush=True)
