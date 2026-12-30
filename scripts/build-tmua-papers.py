#!/usr/bin/env python3
"""Build the real TMUA past-paper image bank from the compiled PDF.

Usage: python3 scripts/build-tmua-papers.py tmua-past-papers.pdf

The PDF has one question per page (three questions spill onto a second page),
the 40 Specimen questions, and a text answer key on the last five pages.
This script crops each question page to an image, joins any spill-over page,
reads the official answer key, assigns a topic, and writes:
  assets/tmua-papers/*.webp              question images
  assets/tmua-papers-data.js             MC.paperQuestions metadata
The 28 questions already written out as text in assets/tmua.js are skipped
(see scripts/tmua-text-question-keys.json).
"""
import json
import os
import re
import sys

import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'tmua-past-papers.pdf')
OUT_DIR = os.path.join(ROOT, 'assets', 'tmua-papers')
DATA_JS = os.path.join(ROOT, 'assets', 'tmua-papers-data.js')
SKIP_FILE = os.path.join(ROOT, 'scripts', 'tmua-text-question-keys.json')
DPI = 120

TOPIC_RULES = [
    ('poly', ['binomial', 'polynomial', 'quadratic', 'roots of']),
    ('sequences', ['sequence', 'series', 'recurrence']),
    ('coord', ['coordinate geometry', 'conic', 'straight line', 'circle']),
    ('integration', ['integration', 'integral']),
    ('trig', ['trigonometry', 'trigonometric']),
    ('prob', ['probability', 'combinatorics', 'statistics', 'counting']),
    ('inequalities', ['inequalit', 'modulus', 'absolute value']),
    ('explog', ['exponential', 'logarithm', 'log ']),
    ('logic', ['logic', 'proof', 'negation', 'necessary and sufficient']),
    ('number', ['number theory', 'prime', 'divisib', 'remainder', 'factor']),
    ('opt', ['optimization', 'optimisation', 'rate of change', 'rates of change']),
    ('diff', ['differentiation', 'stationary', 'tangent', 'gradient']),
    ('functions', ['function', 'graph sketching', 'graphs']),
    ('geometry', ['geometry', 'area', 'perimeter', 'volume', 'triangle']),
]


def assign_topic(topics):
    low = topics.lower()
    topic = 'diff'
    for t, keys in TOPIC_RULES:
        if any(k in low for k in keys):
            topic = t
            break
    sub = {
        'coord': ('coord-circles' if 'circle' in low else 'coord-dist' if 'distance' in low else 'coord-lines'),
        'diff': ('diff-poly' if 'polynomial' in low else 'diff-stat' if ('stationary' in low or 'tangent' in low) else 'diff-rules'),
        'explog': ('exp-solve' if 'equation' in low else 'exp-laws'),
        'functions': ('func-graphs' if ('graph' in low or 'sketch' in low) else 'func-comp' if ('inverse' in low or 'composite' in low) else 'func-quad'),
        'geometry': ('geo-sectors' if ('circle' in low or 'sector' in low) else 'geo-angles' if ('angle' in low or 'similar' in low) else 'geo-area'),
        'inequalities': ('ineq-mod' if 'modulus' in low else 'ineq-rat' if 'rational' in low else 'ineq-quad'),
        'integration': ('int-area' if 'area' in low else 'int-tech' if ('substitution' in low or 'technique' in low or 'by parts' in low) else 'int-def'),
        'logic': ('logic-neg' if 'negation' in low else 'logic-conv' if ('converse' in low or 'contrapositive' in low) else 'logic-ns' if 'necessary' in low else 'logic-err' if ('error' in low or 'proof' in low) else 'logic-ded' if 'deduction' in low else 'logic-ms'),
        'number': ('num-primes' if 'prime' in low else 'num-rem' if ('remainder' in low or 'divisib' in low) else 'num-proof'),
        'opt': ('opt-rates' if 'rate' in low else 'opt-curve' if ('gradient' in low or 'curve' in low) else 'opt-optim'),
        'poly': ('poly-binom' if 'binomial' in low else 'poly-roots' if ('root' in low or 'quadratic' in low) else 'poly-rem'),
        'prob': ('prob-count' if any(k in low for k in ['counting', 'arrangement', 'permutation', 'combinatorics']) else 'prob-stats' if any(k in low for k in ['statistics', 'mean', 'median', 'data']) else 'prob-prob'),
        'sequences': ('seq-gp' if 'geometric' in low else 'seq-rec' if 'recurrence' in low else 'seq-ap'),
        'trig': ('trig-eq' if ('equation' in low or 'identity' in low) else 'trig-tri' if ('triangle' in low or 'sector' in low or 'sine' in low or 'cosine' in low) else 'trig-exact'),
    }.get(topic, '')
    return topic, sub


def crop_page(doc, page_no):
    page = doc[page_no - 1]
    pix = page.get_pixmap(dpi=DPI, colorspace=pymupdf.csRGB)
    img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    gray = img.convert('L')
    # non-white bounding box (maths is dark; ignore faint anti-aliasing)
    mask = gray.point(lambda v: 255 if v < 242 else 0)
    bbox = mask.getbbox()
    if not bbox:
        return img
    pad = 14
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad); y0 = max(0, y0 - pad)
    x1 = min(img.width, x1 + pad); y1 = min(img.height, y1 + pad)
    return img.crop((x0, y0, x1, y1))


def main():
    doc = pymupdf.open(SRC)
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(SKIP_FILE) as fh:
        skip = set(json.load(fh))

    # answer key from the last five pages
    tail = ''.join(doc[i].get_text() for i in range(doc.page_count - 5, doc.page_count))
    keys = {}
    for line in tail.split('\n'):
        m = re.match(r'TMUA (.+?) Q(\d+): ([A-H])', line.strip())
        if m:
            keys[m.group(1) + ' Q' + m.group(2)] = m.group(3)

    # question pages and spill-over pages
    pages = []
    last = None
    for i in range(1, doc.page_count - 5):
        lines = doc[i].get_text().strip().split('\n')
        header = lines[0] if lines else ''
        m = re.match(r'TMUA (.+?) Q(\d+)$', header)
        if m:
            topics = ''
            for ln in lines:
                if ln.startswith('Topics:'):
                    topics = ln[7:].strip()
            last = {'page': i + 1, 'label': m.group(1), 'q': int(m.group(2)), 'topics': topics, 'extra': [], 'options': 0}
            pages.append(last)
        elif last is not None and header and not header.startswith('TMUA'):
            last['extra'].append(i + 1)

    entries = []
    missing = []
    for item in pages:
        label, qn = item['label'], item['q']
        key = label + ' Q' + str(qn)
        if key not in keys:
            missing.append(key)
            continue
        if key in skip:
            continue
        # count option letters A. B. C. ...
        letters = set()
        for pno in [item['page']] + item['extra']:
            txt = doc[pno - 1].get_text()
            for ln in txt.split('\n'):
                mm = re.match(r'^([A-H])\.$', ln.strip())
                if mm:
                    letters.add(mm.group(1))
        count = len(letters)
        ans = ord(keys[key]) - 65
        if count < 2 or ans >= count:
            missing.append(key + ' (options/answer mismatch)')
            continue
        m = re.match(r'(\d{4}) Paper (\d)', label)
        if m:
            year, pnum = m.group(1), int(m.group(2))
            paper = 'Paper ' + str(pnum)
            fname = f'{year}-p{pnum}-q{qn}.webp'
            short = year
        else:
            pnum = int(re.search(r'Paper (\d)', label).group(1))
            year = 'Specimen'
            paper = 'Paper ' + str(pnum)
            fname = f'specimen-p{pnum}-q{qn}.webp'
            short = 'Specimen'
        img = crop_page(doc, item['page'])
        if item['extra']:
            parts = [img] + [crop_page(doc, p) for p in item['extra']]
            w = max(p.width for p in parts)
            h = sum(p.height for p in parts) + 12 * (len(parts) - 1)
            merged = Image.new('RGB', (w, h), 'white')
            y = 0
            for part in parts:
                merged.paste(part, (0, y))
                y += part.height + 12
            img = merged
        img.save(os.path.join(OUT_DIR, fname), 'WEBP', quality=68, method=6)
        topic, sub = assign_topic(item['topics'])
        entries.append({
            'year': short, 'paper': paper, 'qnum': qn,
            'topicId': topic, 'subtopicId': sub,
            'answer': ans, 'options': count, 'difficulty': 4 if qn <= 10 else 5,
            'img': 'assets/tmua-papers/' + fname, 'topics': item['topics'],
        })

    if missing:
        print('WARNING missing/unusable:', missing)
    with open(DATA_JS, 'w') as fh:
        fh.write('/* Real TMUA past-paper questions shown as cropped images of the original pages.\n')
        fh.write('   Generated by scripts/build-tmua-papers.py from the compiled 2016-2023 + Specimen PDF.\n')
        fh.write('   The answer key comes from the PDF answer key pages. */\n')
        fh.write("(function (root) {\n'use strict';\nconst MC = root.MC = root.MC || {};\n")
        fh.write('MC.paperQuestions = ' + json.dumps(entries, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
        fh.write("})(typeof window !== 'undefined' ? window : globalThis);\n")
    total_bytes = sum(os.path.getsize(os.path.join(OUT_DIR, e['img'].split('/')[-1])) for e in entries)
    print('questions written:', len(entries), 'images:', len(entries), 'total MB: %.2f' % (total_bytes / 1048576))
    print('skipped text versions:', len(skip), 'total PDF questions:', len(pages), 'keys:', len(keys))


if __name__ == '__main__':
    main()
