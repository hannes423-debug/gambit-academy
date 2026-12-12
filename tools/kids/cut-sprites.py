"""Cut the supplied children's sprite sheet into individual transparent PNGs.

    python3 tools/kids/cut-sprites.py

The sheet (kids/assets/source/sprite-sheet.png) already carries a real alpha
channel, but its empty areas hold faint glow noise (alpha 1-30). Each sprite is
cropped from an explicit rectangle, that noise is removed, and the result is
trimmed to its content. Nothing is scaled, so nothing is distorted.

The sheet has no queen piece (its fifth piece is a king with crown and cross),
so the queen is derived from the king by removing the cross and adding the
queen's top ball, in the sheet's own outline and fill colours.
"""
import os
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'kids', 'assets', 'source', 'sprite-sheet.png')
OUT = os.path.join(ROOT, 'kids', 'assets', 'sprites')

# name: (left, top, right, bottom) in sheet pixels
RECTS = {
    # owl teacher expressions
    'owl-teach': (12, 2, 308, 326),
    'owl-happy': (303, 12, 432, 156),
    'owl-wow':   (455, 16, 586, 156),
    'owl-think': (298, 150, 443, 324),
    'owl-wink':  (451, 152, 596, 338),
    # board pieces (no queen on the sheet: derived below)
    'wP': (412, 372, 513, 506), 'wR': (517, 358, 610, 506), 'wN': (616, 355, 714, 505),
    'wB': (720, 349, 802, 502), 'wK': (811, 332, 898, 502),
    'bP': (410, 538, 514, 679), 'bR': (516, 533, 611, 680), 'bN': (615, 532, 714, 678),
    'bB': (720, 528, 803, 678), 'bK': (813, 510, 904, 679),
    # characters
    'char-king':   (947, 329, 1150, 557),
    'char-queen':  (1126, 391, 1265, 578),
    'char-rook':   (1267, 452, 1422, 599),
    'char-crown':  (924, 565, 1064, 778),
    'char-knight': (1070, 598, 1194, 774),
    'char-pawn':   (1193, 647, 1305, 783),
    # rewards and props
    'star': (1283, 117, 1367, 197), 'stars3': (1390, 124, 1512, 189), 'coin': (1280, 198, 1359, 277),
    'chest': (1255, 301, 1383, 436), 'scroll': (1400, 319, 1522, 451),
    'medal': (1441, 829, 1502, 907), 'map': (1401, 935, 1526, 1016),
    'lock': (1166, 950, 1228, 1012), 'gem': (1248, 950, 1305, 1010), 'paw': (1323, 950, 1385, 1008),
    'shield': (1167, 893, 1223, 951),
    'glow-star': (24, 926, 133, 1011),
    # round icons
    'ic-home': (633, 232, 700, 302), 'ic-gear': (701, 232, 768, 302), 'ic-trophy': (768, 232, 834, 302),
    'ic-star': (834, 233, 898, 302), 'ic-crown': (899, 236, 963, 296), 'ic-sound': (1081, 234, 1151, 303),
    'ic-music': (1151, 232, 1208, 299),
    'ic-check': (1457, 462, 1526, 530), 'ic-cross': (1457, 532, 1525, 599), 'ic-alert': (1449, 610, 1525, 686),
    'ic-help': (1448, 687, 1520, 757), 'ic-next': (1449, 757, 1520, 825),
    # glossy square buttons (icon only)
    'btn-play': (633, 122, 749, 214), 'btn-next': (753, 123, 867, 215), 'btn-back': (873, 124, 976, 216),
    'btn-retry': (979, 122, 1112, 219), 'btn-ok': (1112, 122, 1254, 219),
    # avatars
    'av-boy': (1163, 801, 1243, 885), 'av-girl': (1243, 801, 1322, 885), 'av-owl': (1327, 798, 1420, 889),
}

def clean(img):
    a = np.array(img)
    alpha = a[..., 3].astype(np.int32)
    alpha[alpha < 24] = 0
    # Keep the sprite's own parts; drop slivers of neighbouring sprites that
    # fall inside the rectangle.
    lab, n = ndimage.label(alpha > 0, structure=np.ones((3, 3)))
    if n > 1:
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz >= 0.04 * sizes.max()]
        alpha[~np.isin(lab, keep)] = 0
    a[..., 3] = alpha.astype(np.uint8)
    out = Image.fromarray(a)
    box = out.getbbox()
    return out.crop(box) if box else out

# Where the cross sits in each cleaned king crop, and where the queen's top
# ball goes: (cross x0, cross x1, cut y, ball cx, ball cy, ball r).
QUEEN_FROM = {'wK': (37, 68, 30, 51, 30, 6.2), 'bK': (35, 67, 30, 50, 29, 6.2)}

def queen_from_king(king, spec):
    x0, x1, cut, cx, cy, r = spec
    q = np.array(king).copy()
    q[:cut, x0:x1, 3] = 0
    # sample the sheet's own colours: fill from the leftmost crown ball, outline
    # as the darkest opaque pixel of the crown band
    band = q[cut:cut + 12]
    opaque = band[..., 3] > 200
    lum = band[..., :3].astype(int).sum(-1)
    lum[~opaque] = 10**6
    oy, ox = np.unravel_index(lum.argmin(), lum.shape)
    outline = tuple(int(v) for v in band[oy, ox, :3]) + (255,)
    body = q[cut + 10:cut + 24]
    px = body[body[..., 3] > 240][:, :3]
    l = px.astype(int).sum(-1)
    px = px[(l > np.percentile(l, 40)) & (l < np.percentile(l, 80))]
    fill = tuple(int(v) for v in np.median(px, axis=0)) + (255,)
    img = Image.fromarray(q)
    hi = Image.new('RGBA', (img.width * 4, img.height * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(hi)
    R, C = r * 4, (cx * 4, cy * 4)
    d.ellipse([C[0] - R, C[1] - R, C[0] + R, C[1] + R], fill=outline)
    R2 = R - 6
    d.ellipse([C[0] - R2, C[1] - R2, C[0] + R2, C[1] + R2], fill=fill)
    # soft highlight, like the other balls
    R3 = R2 * 0.45
    d.ellipse([C[0] - R2 * 0.55 - R3, C[1] - R2 * 0.45 - R3, C[0] - R2 * 0.55 + R3, C[1] - R2 * 0.45 + R3],
              fill=tuple(min(255, int(v * 1.12) + 18) for v in fill[:3]) + (200,))
    ball = hi.resize(img.size, Image.LANCZOS)
    img.alpha_composite(ball)
    return clean(img)

def main():
    os.makedirs(OUT, exist_ok=True)
    sheet = Image.open(SRC).convert('RGBA')
    made = {}
    for name, r in RECTS.items():
        made[name] = clean(sheet.crop(r))
    made['wQ'] = queen_from_king(made['wK'], QUEEN_FROM['wK'])
    made['bQ'] = queen_from_king(made['bK'], QUEEN_FROM['bK'])
    for name, img in made.items():
        img.save(os.path.join(OUT, name + '.png'), optimize=True)
    print('wrote', len(made), 'sprites to', os.path.relpath(OUT, ROOT))

if __name__ == '__main__':
    main()
