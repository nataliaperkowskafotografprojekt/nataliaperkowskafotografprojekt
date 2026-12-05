#!/usr/bin/env python3
"""Przetwarza zdjęcia z banku (Unsplash, licencja bezpłatna) do WebP: delikatne odbarwienie (stonowana kolorystyka), 2 rozmiary.
Użycie: python3 przetworz-zdjecia-z-banku.py KATALOG_ZRODEL KATALOG_DOCELOWY   (pliki nazwane jak w SLOWNIK)"""
import sys, os
from PIL import Image, ImageEnhance
SRC, DST = sys.argv[1], sys.argv[2]
G = {
 'pf-dzieci-rodzina': ['kid_grass','kid_blue','kid_three','kid_balloon','kid_swing','fam_toddler','fam_board','fam_carry','fam_five','fam_field'],
 'pf-kobieta': ['w_curly','w_dark','w_gray','w_hand','w_neck','w_flower','w_bw','w_trees','w_pin','w_ponytail'],
 'pf-pary': ['c_arch','c_grass','c_hold','c_kiss','c_rock','c_side','c_smile','c_steps','c_sunset','c_tree'],
 'pf-ciaza': ['p_stripe','w_field','p_beach','p_room','p_tummy','p_door','p_window','p_wall','p_black','p_hands'],
 'pf-lifestyle': ['l_couch2','l_floor','l_sofa','l_laugh','l_embrace','l_dance','l_bw','l_silh','l_sweater','l_couchp'],
}
SLIDER = ['fam_toddler','c_kiss','kid_blue','l_sofa','fam_board','l_couch2']
def proc(name, out, long_edge, long_edge2, color=.45, q=74):
    im = Image.open(os.path.join(SRC, name + '.jpg')).convert('RGB')
    im = ImageEnhance.Color(im).enhance(color); im = ImageEnhance.Contrast(im).enhance(1.03)
    for le, suf in ((long_edge, ''), (long_edge2, '-800')):
        t = im.copy(); t.thumbnail((le, le), Image.LANCZOS); t.save(os.path.join(DST, out + suf + '.webp'), 'WEBP', quality=q, method=6)
for g, names in G.items():
    for i, n in enumerate(names, 1): proc(n, '%s-%02d' % (g, i), 1400, 800)
for i, n in enumerate(SLIDER, 1): proc(n, 'slider-%d' % i, 1920, 960, q=76)
print('gotowe')
