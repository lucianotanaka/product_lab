import os, sys
sys.path.insert(0, 'backend')
from dotenv import load_dotenv
load_dotenv('backend/.env.bak')
import psycopg2

conn = psycopg2.connect(os.environ['DATABASE_URL'])
cur = conn.cursor()
cur.execute("SELECT current_user")
print("User:", cur.fetchone()[0])
cur.execute("SELECT COUNT(*) FROM opportunity_phase_skips")
print("SELECT OK — rows:", cur.fetchone()[0])
cur.close()
conn.close()
print("Banco OK — tabela acessível pelo usuário da aplicação.")
