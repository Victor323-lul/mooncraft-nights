#!/usr/bin/env python3
"""
Servidor de MoonCraft Nights: base de datos SQLite de perfiles + partidas + clasificación.
Solo usa la librería estándar de Python 3 (no hay que instalar nada).

Uso:  python3 server.py            (puerto 8765)
      python3 server.py 9000       (otro puerto)

Además sirve el juego en http://<tu-ip>:8765/ para jugar desde cualquier navegador de la red Wi-Fi.
"""
import hashlib
import hmac
import json
import os
import socket
import sqlite3
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BASE = os.path.dirname(os.path.abspath(__file__))
WWW = os.path.join(BASE, 'www') if os.path.isdir(os.path.join(BASE, 'www')) else os.path.join(BASE, 'juego')
DB_PATH = os.path.join(BASE, 'mooncraft.db')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))
LOCK = threading.Lock()
MP_PLAYERS = {}   # uid -> { username, x, y, z, yaw, skin, hat, glove, held, dancing, dim, ts }
MP_EDITS = []     # [(seq, dim, x, y, z, blockId)]
MP_SEQ = 0
MP_CHAT = []      # [(ts, username, text)]


def db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


def init_db():
    with db() as con:
        con.executescript('''
        CREATE TABLE IF NOT EXISTS profiles (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL,
            pin_salt TEXT NOT NULL,
            pin_key TEXT NOT NULL,
            starter_skin TEXT,
            created_at INTEGER,
            updated_at INTEGER,
            stats TEXT
        );
        CREATE TABLE IF NOT EXISTS saves (
            id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
            data TEXT,
            updated_at INTEGER
        );
        ''')


def hash_pin(pin_hash, salt):
    return hashlib.pbkdf2_hmac('sha256', pin_hash.encode(), salt.encode(), 120_000).hex()


def check_pin(row, pin_hash):
    return hmac.compare_digest(row['pin_key'], hash_pin(pin_hash, row['pin_salt']))


def profile_json(row):
    return {
        'starterSkin': row['starter_skin'],
        'createdAt': row['created_at'],
        'updatedAt': row['updated_at'],
        'stats': json.loads(row['stats'] or '{}'),
    }


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=WWW, **kw)

    def log_message(self, fmt, *args):
        if '/api/' in (self.path or ''):
            sys.stderr.write('[%s] %s\n' % (time.strftime('%H:%M:%S'), fmt % args))

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_json(self, obj, status=200):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > 8_000_000:
            raise ValueError('Datos demasiado grandes')
        return json.loads(self.rfile.read(n) or b'{}')

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == '/api/ping':
            return self.send_json({'ok': True, 'name': 'MoonCraft Nights Server'})
        if url.path == '/yt':
            vid = (parse_qs(url.query).get('v') or [''])[0].strip()
            if not vid or len(vid) != 11:
                self.send_response(400)
                self.end_headers()
                return
            html = (
                '<!DOCTYPE html><html><head><meta charset="utf-8">'
                '<meta name="viewport" content="width=device-width,initial-scale=1">'
                '<style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;border:0;background:#000;overflow:hidden}</style>'
                '</head><body>'
                f'<iframe src="https://www.youtube.com/embed/{vid}?autoplay=1&loop=1&playlist={vid}&rel=0&playsinline=1&modestbranding=1" '
                'referrerpolicy="strict-origin-when-cross-origin" '
                'allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
                '</body></html>'
            ).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(html)))
            self.end_headers()
            self.wfile.write(html)
            return
        if url.path == '/api/music':
            mdir = os.path.join(WWW, 'music')
            exts = ('.mp3', '.ogg', '.wav', '.m4a', '.aac', '.flac')
            files = sorted(f for f in os.listdir(mdir) if f.lower().endswith(exts)) if os.path.isdir(mdir) else []
            return self.send_json({'files': files})
        if url.path == '/api/exists':
            uid = (parse_qs(url.query).get('u') or [''])[0].strip().lower()
            with db() as con:
                row = con.execute('SELECT 1 FROM profiles WHERE id=?', (uid,)).fetchone()
            return self.send_json({'exists': bool(row)})
        if url.path == '/api/leaderboard':
            with db() as con:
                rows = con.execute('SELECT username, stats FROM profiles').fetchall()
            return self.send_json({'players': [
                {'username': r['username'], 'stats': json.loads(r['stats'] or '{}')} for r in rows
            ]})
        return super().do_GET()

    def do_POST(self):
        url = urlparse(self.path)
        try:
            data = self.read_json()
        except Exception as e:
            return self.send_json({'error': str(e)}, 400)

        # ---- MULTIJUGADOR ONLINE / RED EN TIEMPO REAL ----
        if url.path == '/api/mp/state':
            global MP_SEQ
            now = time.time()
            uid = str(data.get('id', '')).strip().lower()
            if not uid:
                return self.send_json({'error': 'Sin perfil'}, 400)
            with LOCK:
                dim = str(data.get('dim') or 'overworld')
                MP_PLAYERS[uid] = {
                    'id': uid,
                    'username': str(data.get('username', uid))[:24],
                    'x': float(data.get('x', 0)), 'y': float(data.get('y', 27)), 'z': float(data.get('z', 0)),
                    'yaw': float(data.get('yaw', 0)),
                    'skin': data.get('skin') or 'skin_steve_mj',
                    'hat': data.get('hat'), 'glove': data.get('glove'), 'held': data.get('held'),
                    'vehicle': data.get('vehicle'), 'emote': data.get('emote'),
                    'dancing': bool(data.get('dancing')), 'moving': bool(data.get('moving')),
                    'dim': dim, 'ts': now
                }
                for ed in (data.get('edits') or []):
                    MP_SEQ += 1
                    MP_EDITS.append((MP_SEQ, dim, int(ed[0]), int(ed[1]), int(ed[2]), int(ed[3])))
                if len(MP_EDITS) > 400:
                    del MP_EDITS[:-400]
                # Limpiar desconectados (>8s)
                dead = [k for k, v in MP_PLAYERS.items() if now - v['ts'] > 8.0]
                for k in dead:
                    del MP_PLAYERS[k]
                since = int(data.get('since') or 0)
                others = [v for k, v in MP_PLAYERS.items() if k != uid and v['dim'] == dim]
                new_edits = [e[2:] for e in MP_EDITS if e[0] > since and e[1] == dim]
                return self.send_json({'players': others, 'edits': new_edits, 'seq': MP_SEQ, 'online': len(MP_PLAYERS), 'chat': MP_CHAT[-12:]})

        if url.path == '/api/mp/chat':
            msg = str(data.get('text', '')).strip()[:120]
            uname = str(data.get('username', 'Jugador'))[:16]
            if msg:
                with LOCK:
                    MP_CHAT.append({'u': uname, 't': msg, 'ts': int(time.time())})
                    if len(MP_CHAT) > 30:
                        del MP_CHAT[:-30]
            return self.send_json({'ok': True, 'chat': MP_CHAT[-12:]})

        uid = str(data.get('id', '')).strip().lower()
        pin_hash = str(data.get('pinHash', ''))
        if not uid or len(pin_hash) != 64:
            return self.send_json({'error': 'Datos de perfil inválidos'}, 400)

        with LOCK, db() as con:
            row = con.execute('SELECT * FROM profiles WHERE id=?', (uid,)).fetchone()

            if url.path == '/api/login':
                if not row:
                    return self.send_json({'error': 'Ese perfil no existe en el servidor'}, 404)
                if not check_pin(row, pin_hash):
                    return self.send_json({'error': 'PIN incorrecto'}, 403)
                save = con.execute('SELECT data, updated_at FROM saves WHERE id=?', (uid,)).fetchone()
                return self.send_json({
                    'username': row['username'],
                    'profile': profile_json(row),
                    'save': json.loads(save['data']) if save else None,
                    'saveUpdatedAt': save['updated_at'] if save else 0,
                })

            if url.path == '/api/sync':
                prof = data.get('profile') or {}
                if not row:
                    salt = os.urandom(16).hex()
                    con.execute(
                        'INSERT INTO profiles VALUES (?,?,?,?,?,?,?,?)',
                        (uid, str(data.get('username', uid))[:16], salt, hash_pin(pin_hash, salt),
                         prof.get('starterSkin'), int(prof.get('createdAt') or time.time() * 1000),
                         int(prof.get('updatedAt') or 0), json.dumps(prof.get('stats') or {})))
                    row = con.execute('SELECT * FROM profiles WHERE id=?', (uid,)).fetchone()
                    print('  ✨ Nuevo perfil registrado: %s' % row['username'])
                elif not check_pin(row, pin_hash):
                    return self.send_json({'error': 'PIN incorrecto para este perfil en el servidor'}, 403)

                out = {'ok': True, 'pulled': False}
                # Perfil y estadísticas: gana el más reciente
                if int(prof.get('updatedAt') or 0) > (row['updated_at'] or 0):
                    con.execute('UPDATE profiles SET starter_skin=?, updated_at=?, stats=? WHERE id=?',
                                (prof.get('starterSkin'), int(prof['updatedAt']),
                                 json.dumps(prof.get('stats') or {}), uid))
                elif (row['updated_at'] or 0) > int(prof.get('updatedAt') or 0):
                    out['profile'] = profile_json(row)
                    out['pulled'] = True

                # Partida guardada: gana la más reciente
                srv = con.execute('SELECT data, updated_at FROM saves WHERE id=?', (uid,)).fetchone()
                cli_t = int(data.get('saveUpdatedAt') or 0)
                srv_t = srv['updated_at'] if srv else 0
                if data.get('save') is not None and cli_t > srv_t:
                    con.execute('INSERT OR REPLACE INTO saves VALUES (?,?,?)',
                                (uid, json.dumps(data['save']), cli_t))
                elif srv and srv_t > cli_t:
                    out['save'] = json.loads(srv['data'])
                    out['saveUpdatedAt'] = srv_t
                    out['pulled'] = True
                return self.send_json(out)

        return self.send_json({'error': 'Ruta no encontrada'}, 404)


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        s.close()


if __name__ == '__main__':
    init_db()
    ip = lan_ip()
    print('=' * 58)
    print('  🌙 MoonCraft Nights - Servidor de perfiles (SQLite)')
    print('=' * 58)
    print('  Base de datos : %s' % DB_PATH)
    print('  Jugar en esta PC     : http://localhost:%d' % PORT)
    print('  Jugar en la red Wi-Fi: http://%s:%d' % (ip, PORT))
    print('  En el APK / USB pon esta dirección de servidor: %s:%d' % (ip, PORT))
    print('  (Ctrl+C para apagar)')
    print('=' * 58)
    try:
        ThreadingHTTPServer(('0.0.0.0', PORT), Handler).serve_forever()
    except KeyboardInterrupt:
        print('\nServidor apagado.')
