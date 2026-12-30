#!/usr/bin/env python3
"""Build the Mega TMUA Question Bank (Paper 1) image question set.

Usage: python3 scripts/build-tmua-bank.py [questions.pdf]

The PDF has a title page, then one question per page (Question 1 to Question 859).
Answers come from scripts/tmua-bank-answers.json, which holds the answer key
(question number -> option index 0-7) from the solutions PDF.

This script crops each question page to an image, assigns a topic and subtopic
from the question wording, and writes:
  assets/tmua-bank/paper1-q*.webp     question images
  assets/tmua-bank-data.js            MC.bankQuestions metadata
"""
import json
import os
import re
import sys

import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'Cool Bank of 859 TMUA P1 questions.pdf')
OUT_DIR = os.path.join(ROOT, 'assets', 'tmua-bank')
DATA_JS = os.path.join(ROOT, 'assets', 'tmua-bank-data.js')
ANSWER_FILE = os.path.join(ROOT, 'scripts', 'tmua-bank-answers.json')
DPI = 120

TOPIC_RULES = [
    ('integration', [(r'∫', 6), (r'\bintegral', 6), (r'\bintegrate', 6), (r'area under', 4), (r'd𝑥', 3), (r'\bdx\b', 3)]),
    ('explog', [(r'log', 6), (r'\bln\b', 5), (r'logarithm', 6), (r'exponential', 6), (r'2\^', 3), (r'𝑒\^', 3), (r'e\^', 2), (r'\b𝐸\s?=', 2)]),
    ('trig', [(r'\bsin', 6), (r'\bcos', 6), (r'\btan', 6), (r'\bcosec', 6), (r'\bsec\b', 5), (r'\bcot\b', 5), (r'\barcsin', 6), (r'\barccos', 6), (r'\barctan', 6), (r'trigonometric', 6), (r'\bradians?\b', 4), (r'𝜃', 3), (r'𝛼|𝛽|𝛾', 2)]),
    ('sequences', [(r'\bsequence', 6), (r'\bseries\b', 6), (r'sum to infinity', 6), (r'recurrence', 6), (r'arithmetic progression', 6), (r'geometric', 5), (r'common ratio', 5), (r'common difference', 5), (r'nth term', 5), (r'∑', 3), (r'𝑢𝑛|𝑥𝑛|𝑢\s?𝑛\+1|𝑥\s?𝑛\+1', 4), (r'\binfinite sum', 4), (r'term of the (sequence|series)', 4), (r'𝑟𝑛−1', 5)]),
    ('prob', [(r'probability', 8), (r'\brandom', 6), (r'\bdice\b', 6), (r'\bdie\b', 5), (r'\bcards?\b', 5), (r'\bcoins?\b', 5), (r'\bmean\b', 4), (r'\bmedian\b', 4), (r'\bvariance\b', 5), (r'standard deviation', 5), (r'permutations?', 5), (r'combinations?', 5), (r'\barrangements?\b', 4), (r'\bchoos', 4), (r'\bballs?\b', 5), (r'\bdrawn?\b', 3), (r'\bdata\b', 3), (r'\bselected\b', 3)]),
    ('opt', [(r'maximis', 6), (r'minimis', 6), (r'largest possible', 6), (r'smallest possible', 6), (r'maximum possible', 6), (r'minimum possible', 6), (r'greatest possible', 6), (r'least possible', 6), (r'\boptimi', 6), (r'maximum (value|area|volume|length|height|perimeter)', 4), (r'minimum (value|area|volume|length|height|perimeter)', 4)]),
    ('poly', [(r'binomial', 8), (r'polynomial', 6), (r'coefficient', 4), (r'\bexpan', 4), (r'\bquadratic', 4), (r'\bdiscriminant', 5), (r'\bcubic\b', 4), (r'\bquartic', 4), (r'factor theorem', 6), (r'remainder theorem', 6), (r'\broots?\b', 3), (r'𝑃\(𝑥\)|𝑝\(𝑥\)', 4), (r'repeated root', 5), (r'𝑥\^?[234]', 1)]),
    ('diff', [(r'differentiat', 7), (r'\bgradient\b', 4), (r'\bstationary', 6), (r'\bdy\s*/\s*d', 6), (r'\bd𝑦', 4), (r'turning point', 4), (r'\btangent\b', 3), (r'\bnormal\b', 3), (r'rate of change', 5), (r'derivative', 5), (r'inflection', 4), (r'particle moves', 3), (r'\bvelocity\b', 3), (r'\bdisplacement\b', 3)]),
    ('coord', [(r'\bcircle', 4), (r'circular', 3), (r'\bcentre\b', 4), (r'\bcenter\b', 4), (r'\bradius\b', 4), (r'\bmidpoint', 5), (r'\bperpendicular', 5), (r'\bparallel\b', 4), (r'\bstraight line', 5), (r'\bcoordinates?\b', 4), (r'coordinate geometry', 6), (r'\bdiameter\b', 4), (r'\bchord\b', 5), (r'equation of the line', 5), (r'𝑥𝑦-plane', 3), (r'point of intersection', 3), (r'intersection points', 3), (r'intersect at', 2), (r'\bvertices\b', 3), (r'\bvector', 5), (r'position vector', 5)]),
    ('geometry', [(r'\btriangle', 5), (r'\bsector', 5), (r'\barc length', 5), (r'\bperimeter', 4), (r'\barea\b', 3), (r'\bvolume\b', 4), (r'\bangle', 4), (r'similar', 4), (r'\bpolygon', 5), (r'\bcone\b', 4), (r'\bcylinder', 4), (r'\bsphere', 4), (r'\bsemicircle', 5), (r'\bquadrilateral', 5), (r'\brectangle\b', 4), (r'\bsquare\b', 3), (r'\bregular\b', 3), (r'\bheight\b', 2), (r'\bbase\b', 2), (r'\bprism', 4), (r'\bfrustum', 5)]),
    ('functions', [(r'𝑓\(𝑥\)|𝑓\s?\(', 4), (r'\bfunction\b', 3), (r'\bdomain\b', 5), (r'\brange of\b', 4), (r'\binverse\b', 5), (r'\bcomposite', 5), (r'translation', 6), (r'\breflection\b', 5), (r'\bsketch', 4), (r'asymptote', 5), (r'transform', 4), (r'\bgraph\b', 5), (r'periodic', 5), (r'\bodd function|\beven function', 5), (r'curve (with|has) equation', 2)]),
    ('inequalities', [(r'inequalit', 7), (r'\bmodulus\b', 5), (r'absolute value', 5), (r'\|\s*𝑥', 4), (r'region defined by', 6), (r'satisf(y|ies) the inequality', 5), (r'interval', 2), (r'≤|≥', 1)]),
    ('logic', [(r'\bstatement', 3), (r'\bnecessary\b', 6), (r'\bsufficient\b', 6), (r'counterexample', 7), (r'converse', 6), (r'contrapositive', 6), (r'negation', 6), (r'\bproof\b', 6), (r'\bdeduc', 4), (r'always true', 4), (r'\bvalid\b', 3), (r'\bimplication', 4), (r'\bclaim\b', 3), (r'truth', 3)]),
    ('number', [(r'\bprime', 5), (r'\bdivisib', 5), (r'\bremainder\b', 4), (r'\bfactor\b', 2), (r'\bmultiple\b', 3), (r'\bintegers?\b', 2), (r'\bdigits?\b', 4), (r'\bmodulo\b', 4), (r'\bodd\b', 2), (r'\beven\b', 2), (r'\bcoprime', 5), (r'\bdivisor', 5), (r'\blcm\b|\bgcd\b', 5)]),
]
TOPIC_ORDER = [t for t, _ in TOPIC_RULES]


def stem(text):
    t = re.sub(r'^Question \d+\s*', '', text)
    t = re.sub(r'\s+\d{1,3}$', '', t)
    m = re.search(r'(?<![A-Za-z])A\.\s', t)
    if m:
        t = t[:m.start()]
    return t


def classify(t):
    low = ' ' + t.lower() + ' '
    scores = {}
    for topic, pats in TOPIC_RULES:
        s = 0
        for pat, w in pats:
            n = len(re.findall(pat, low))
            if n:
                s += w * min(n, 3)
        if s:
            scores[topic] = s
    if not scores:
        return 'functions' if re.search(r'curve|parameter|point', low) else 'poly'
    return max(scores.items(), key=lambda kv: (kv[1], -TOPIC_ORDER.index(kv[0])))[0]


def subtopic(topic, t):
    low = t.lower()
    if topic == 'coord':
        if re.search(r'\bcircle|circular|\bcentre|\bcenter|\bradius|\bdiameter|\bchord|\barc\b|intersection points', low):
            return 'coord-circles'
        if re.search(r'midpoint|distance|perpendicular|area|triangle|vertices', low):
            return 'coord-dist'
        return 'coord-lines'
    if topic == 'diff':
        if re.search(r'stationary|turning point|tangent|\bnormal\b|maximum|minimum', low):
            return 'diff-stat'
        if re.search(r'differentiat|dy\s*/?\s*d|product|quotient|chain|derivative', low):
            return 'diff-rules'
        return 'diff-poly'
    if topic == 'explog':
        if re.search(r'solve|equation|simultaneous', low):
            return 'exp-solve'
        if re.search(r'law|simplif|combine|value of', low):
            return 'exp-laws'
        return 'exp-models'
    if topic == 'functions':
        if re.search(r'inverse|composite|\bf\s?g\b|\bg\s?f\b', low):
            return 'func-comp'
        if re.search(r'quadratic|discriminant', low):
            return 'func-quad'
        return 'func-graphs'
    if topic == 'geometry':
        if re.search(r'\bcircle|sector|arc|semicircle|radius', low):
            return 'geo-sectors'
        if re.search(r'similar|\bangle|triangle', low):
            return 'geo-angles'
        return 'geo-area'
    if topic == 'inequalities':
        if re.search(r'modulus|absolute|\|', low):
            return 'ineq-mod'
        if re.search(r'fraction|rational|denominator', low):
            return 'ineq-rat'
        return 'ineq-quad'
    if topic == 'integration':
        if re.search(r'\barea\b|region|enclosed', low):
            return 'int-area'
        return 'int-def'
    if topic == 'logic':
        if re.search(r'negation', low):
            return 'logic-neg'
        if re.search(r'converse|contrapositive', low):
            return 'logic-conv'
        if re.search(r'necessary|sufficient', low):
            return 'logic-ns'
        if re.search(r'counterexample|proof|error', low):
            return 'logic-err'
        if re.search(r'which of the following statements|I, II', low):
            return 'logic-ms'
        return 'logic-ded'
    if topic == 'number':
        if re.search(r'\bprime|\bfactor|\bmultiple', low):
            return 'num-primes'
        if re.search(r'divisib|\bremainder\b|\bmodulo\b|digits', low):
            return 'num-rem'
        return 'num-proof'
    if topic == 'opt':
        if re.search(r'rate', low):
            return 'opt-rates'
        if re.search(r'gradient|curve', low):
            return 'opt-curve'
        return 'opt-optim'
    if topic == 'poly':
        if re.search(r'binomial|coefficient|\bexpan|ascending|descending', low):
            return 'poly-binom'
        if re.search(r'remainder|factor theorem', low):
            return 'poly-rem'
        return 'poly-roots'
    if topic == 'prob':
        if re.search(r'arrangement|permut|combin|choos|ways', low):
            return 'prob-count'
        if re.search(r'\bmean\b|\bmedian\b|variance|standard deviation|\bdata\b', low):
            return 'prob-stats'
        return 'prob-prob'
    if topic == 'sequences':
        if re.search(r'geometric|common ratio|sum to infinity|infinite|∑', low):
            return 'seq-gp'
        if re.search(r'arithmetic|common difference', low):
            return 'seq-ap'
        return 'seq-rec'
    if topic == 'trig':
        if re.search(r'equation|solve|solutions|identity', low):
            return 'trig-eq'
        if re.search(r'triangle|sector', low):
            return 'trig-tri'
        return 'trig-exact'
    return ''


def option_count(text):
    found = set(re.findall(r'(?<![A-Za-z])([A-H])\.', text))
    n = 0
    for ch in 'ABCDEFGH':
        if ch in found:
            n += 1
        else:
            break
    return n


def crop_page(doc, page_no):
    page = doc[page_no - 1]
    pix = page.get_pixmap(dpi=DPI, colorspace=pymupdf.csRGB)
    img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    gray = img.convert('L')
    mask = gray.point(lambda v: 255 if v < 242 else 0)
    # Ignore the page-number footer in the bottom 8% of the page.
    w, h = mask.size
    mask = mask.crop((0, 0, w, int(h * 0.92)))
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
    with open(ANSWER_FILE) as fh:
        answers = {int(k): v for k, v in json.load(fh).items()}

    entries = []
    problems = []
    for pno in range(1, doc.page_count):
        lines = [l.strip() for l in doc[pno].get_text().split('\n') if l.strip()]
        m = re.match(r'Question (\d+)$', lines[0]) if lines else None
        if not m:
            problems.append('page %d: no question header' % (pno + 1))
            continue
        qn = int(m.group(1))
        text = ' '.join(lines)
        if qn not in answers:
            problems.append('Q%d: no answer' % qn)
            continue
        count = option_count(text)
        ans = answers[qn]
        if count < 2 or ans >= count:
            problems.append('Q%d: options/answer mismatch (%d options, answer index %d)' % (qn, count, ans))
            continue
        st = stem(text)
        topic = classify(st)
        sub = subtopic(topic, st)
        fname = 'paper1-q%d.webp' % qn
        crop_page(doc, pno + 1).save(os.path.join(OUT_DIR, fname), 'WEBP', quality=64, method=6)
        entries.append({
            'qnum': qn, 'topicId': topic, 'subtopicId': sub,
            'answer': ans, 'options': count,
            'difficulty': 4 if len(st) < 420 else 5,
            'img': 'assets/tmua-bank/' + fname,
        })

    if problems:
        print('WARNING:', problems)
    with open(DATA_JS, 'w') as fh:
        fh.write('/* Mega TMUA Question Bank (Paper 1) shown as cropped images of the original pages.\n')
        fh.write('   Generated by scripts/build-tmua-bank.py. Answers come from the solutions answer key. */\n')
        fh.write("(function (root) {\n'use strict';\nconst MC = root.MC = root.MC || {};\n")
        fh.write('MC.bankQuestions = ' + json.dumps(entries, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
        fh.write("})(typeof window !== 'undefined' ? window : globalThis);\n")
    total_bytes = sum(os.path.getsize(os.path.join(OUT_DIR, e['img'].split('/')[-1])) for e in entries)
    from collections import Counter
    dist = Counter(e['topicId'] for e in entries)
    print('questions written:', len(entries), 'total MB: %.2f' % (total_bytes / 1048576))
    print('topics:', dict(sorted(dist.items())))


if __name__ == '__main__':
    main()
