"""Genera un ícono pixel-art 192x192 (Freddy con fedora MJ sobre bloque de pasto) sin dependencias."""
import struct, sys, zlib, os

S = 16  # rejilla 16x16 escalada x12
G = {
    '.': (20, 10, 40), 'g': (63, 155, 66), 'd': (139, 90, 51), 'b': (146, 64, 14),
    'l': (202, 138, 4), 'k': (9, 9, 11), 'w': (248, 250, 252), 'c': (56, 189, 248), 'r': (220, 38, 38),
}
ART = [
    "................",
    ".....wwwwww.....",
    "....wwwwwwww....",
    "..wwkkkkkkkkww..",
    "..bb.bbbbbb.bb..",
    "..bbbbbbbbbbbb..",
    "...bkkbbbbkkb...",
    "...bkcbbbbkcb...",
    "...bbbllllbbb...",
    "...bbllkkllbb...",
    "....bbbbbbbb....",
    ".....rkkkkr.....",
    "gggggggggggggggg",
    "gggdgggggdgggggg",
    "dddddddddddddddd",
    "dddbdddddddbdddd",
]

def main(path):
    scale = 12
    size = S * scale
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            row += bytes(G[ART[y // scale][x // scale]]) + b'\xff'
        rows.append(bytes(row))
    raw = b''.join(rows)

    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)

    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(png)

if __name__ == '__main__':
    main(sys.argv[1])
