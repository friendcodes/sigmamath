#!/usr/bin/env python3
"""Build the Mega TMUA Question Bank (Paper 1) image question set.

Usage: python3 scripts/build-tmua-bank.py [questions.pdf]

The PDF has a title page, then one question per page (Question 1 to Question 859).
Answers come from scripts/tmua-bank-answers.json, which holds the answer key
(question number -> option index 0-7) from the solutions PDF.

This script crops each question page to an image (skipped if the image already
exists), assigns a topic and subtopic from the question wording, and writes:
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

# Topic rules: (topic, [(regex, weight), ...]). Weights let specific phrases
# (like "exactly three distinct roots" -> poly) beat generic words ("function").
TOPIC_RULES = [
    ('integration', [
        (r'∫', 10), (r'\bintegrals?\b', 9), (r'\bintegrate\b', 9), (r'area under', 8),
        (r'finite region', 8), (r'region bounded', 8), (r'bounded by the curve', 8),
        (r'enclosed (between|by)', 6), (r'area of the (finite )?region', 8),
        (r'\bd𝑥\b', 5), (r'\bdx\b', 5), (r'\bd𝑡\b', 5),
    ]),
    ('explog', [
        (r'log', 8), (r'(?<![a-z])ln(?![a-z])', 7), (r'logarithm', 8), (r'exponential', 8),
        (r'2\^', 3), (r'𝑒\^', 3), (r'(?<![a-z])e\^', 2),
    ]),
    ('trig', [
        (r'(?<![a-z])(sin|cos|tan|cot|sec|cosec|arcsin|arccos|arctan)(?![a-z])', 6),
        (r'trigonometric', 8), (r'\bradians?\b', 5), (r'𝜃', 3), (r'𝛼|𝛽|𝛾', 2), (r'degrees?\b', 2),
    ]),
    ('sequences', [
        (r'\bsequence', 7), (r'\bseries\b', 8), (r'sum to infinity', 9), (r'recurrence', 8),
        (r'arithmetic progression', 9), (r'geometric progression', 9), (r'geometric series', 9),
        (r'geometric', 5), (r'common ratio', 7), (r'common difference', 7), (r'nth term', 7),
        (r'terms? of (the )?(sequence|series|progression)', 6), (r'infinite (sum|series)', 7),
        (r'∑', 3), (r'𝑢𝑛|𝑎𝑛|𝑥𝑛|𝑦𝑛|𝑢\s?𝑛\+1|𝑥\s?𝑛\+1|𝑎\s?𝑛\+1', 4), (r'𝑟𝑛−1', 6),
    ]),
    ('prob', [
        (r'probability', 11), (r'at random', 9), (r'random', 7), (r'\bdice\b', 8), (r'\bdie\b', 6),
        (r'\bcards?\b', 6), (r'\bcoins?\b', 6), (r'\bmean\b', 5), (r'\bmedian\b', 5),
        (r'\bvariance\b', 7), (r'standard deviation', 7), (r'permutations?', 7), (r'combinations?', 7),
        (r'\barrangements?\b', 6), (r'\bchoos', 6), (r'\bballs?\b', 6), (r'\bdrawn?\b', 4),
        (r'\bdata\b', 4), (r'\bselected\b', 4), (r'uniformly', 6),
    ]),
    ('opt', [
        (r'maximis|minimis|optimi', 9), (r'largest possible|smallest possible|greatest possible|least possible', 5),
        (r'maximum possible|minimum possible', 5), (r'maximum (area|volume|length|height|perimeter)', 6),
        (r'minimum (area|volume|length|height|perimeter)', 6),
    ]),
    ('poly', [
        (r'binomial', 11), (r'polynomial', 9), (r'coefficient', 5), (r'\bexpansion\b', 8), (r'\bexpand', 6),
        (r'ascending powers|descending powers', 8), (r'factor theorem|remainder theorem', 8),
        (r'discriminant', 7), (r'repeated root', 7), (r'exactly three distinct', 8),
        (r'intersect(s)? the 𝑥-axis in exactly', 7), (r'\bquadratic\b', 5), (r'\bcubic\b', 4),
        (r'\bquartic\b', 4), (r'\broots?\b', 3), (r'𝑃\(𝑥\)|𝑝\(𝑥\)', 4), (r'𝑥\^?[234]', 1),
    ]),
    ('diff', [
        (r'differentiat', 9), (r'differential equation', 11), (r'\bgradient\b', 5),
        (r'gradient at any point', 8), (r'\bstationary', 8), (r'([d𝑑]𝑦\s*/?\s*[d𝑑]𝑥)', 8),
        (r'turning point', 6), (r'\btangent\b', 4), (r'\bnormal\b', 4), (r'rate of change', 7),
        (r'derivative', 7), (r'inflection', 7), (r'particle moves', 5), (r'\bvelocity\b', 4),
        (r'\bdisplacement\b', 4), (r'\bacceleration\b', 4),
    ]),
    ('coord', [
        (r'circle[^.]{0,40}equation', 8), (r'equation[^.]{0,30}circle', 7), (r'\bcentre\b', 6),
        (r'\bcenter\b', 6), (r'\bradius\b', 4), (r'\bmidpoint', 7), (r'\bperpendicular', 7),
        (r'\bparallel\b', 5), (r'\bstraight line', 7), (r'\bcoordinates?\b', 6),
        (r'coordinate geometry', 8), (r'\bdiameter\b', 5), (r'\bchord\b', 6),
        (r'equation of the (line|tangent)', 7), (r'𝑥𝑦-plane', 4), (r'intersection', 4),
        (r'\bvertices\b', 4), (r'\bvector', 7), (r'position vector', 7), (r'\bcircle\b', 3),
        (r'circular', 2), (r'\bparabola\b', 4),
    ]),
    ('geometry', [
        (r'\bsector', 9), (r'\barc length', 9), (r'\btriangle', 6), (r'\bperimeter', 6),
        (r'\bvolume\b', 5), (r'\bangle', 5), (r'\bsimilar', 6), (r'\bpolygon', 6),
        (r'\bcone\b', 5), (r'\bcylinder\b', 5), (r'\bsphere\b', 5), (r'\bsemicircle', 7),
        (r'\bquadrilateral\b', 7), (r'\brectangle\b', 6), (r'\bsquare\b', 5), (r'\bregular\b', 4),
        (r'\bheight\b', 3), (r'\bbase\b', 2), (r'\bprism\b', 5), (r'\bfrustum\b', 7),
        (r'\barea\b', 2), (r'\bcircle\b', 2), (r'\bcircular\b', 2),
    ]),
    ('functions', [
        (r'translation|reflection|transform', 8), (r'\binverse\b', 8), (r'\bcomposite', 8),
        (r'\bdomain\b', 8), (r'\brange of\b', 5), (r'asymptote', 8), (r'periodic', 8),
        (r'odd function|even function', 7), (r'\bsketch', 6), (r'\bgraph\b', 5),
        (r'minimum point|maximum point|local minimum|local maximum|same minimum', 7),
        (r'𝑓\(𝑥\)|𝑓\s?\(', 4), (r'\bfunction\b', 2), (r'maximum and minimum values', 5),
        (r'\bmodulus\b', 2),
    ]),
    ('inequalities', [
        (r'inequalit', 10), (r'defined by the inequality', 12), (r'satisf(y|ying|ies) the inequality', 8),
        (r'absolute value', 7), (r'\bmodulus\b', 7), (r'\|\s*𝑥', 4),
        (r'\bregion [a-z0-9]+ (is )?(defined|satisf)', 6), (r'≤|≥', 1),
    ]),
    ('logic', [
        (r'\bnecessary\b', 9), (r'\bsufficient\b', 9), (r'counterexample', 10), (r'converse', 9),
        (r'contrapositive', 9), (r'negation', 9), (r'\bproof\b', 9), (r'\bdeduc', 6),
        (r'always true', 6), (r'\bimplication', 6), (r'\bstatement', 4), (r'\bclaim\b', 5),
        (r'which of the following is/are true', 4),
    ]),
    ('number', [
        (r'\bprime\b', 7), (r'\bdivisib', 7), (r'\bremainder\b', 7), (r'\bfactor\b', 3),
        (r'\bmultiple of\b', 4), (r'\bintegers?\b', 2), (r'\bdigits?\b', 7), (r'\bmodulo\b', 7),
        (r'\bodd\b', 3), (r'\beven\b', 3), (r'\bcoprime', 7), (r'\bdivisor', 7), (r'\blcm\b|\bgcd\b', 7),
        (r'\bremainders\b', 5),
    ]),
]
TOPIC_ORDER = [t for t, _ in TOPIC_RULES]


def norm(t):
    for a, b in [('ﬀ', 'ff'), ('ﬁ', 'fi'), ('ﬂ', 'fl'), ('ﬃ', 'ffi'), ('ﬄ', 'ffl'), ('ﬅ', 'st'), ('ﬆ', 'st')]:
        t = t.replace(a, b)
    return t


def stem(text):
    t = norm(text)
    t = re.sub(r'^Question \d+\s*', '', t)
    t = re.sub(r'\s+\d{1,3}$', '', t)
    m = re.search(r'(?<![A-Za-z])A\.\s', t)
    if m:
        t = t[:m.start()]
    return t


def classify(t):
    low = ' ' + norm(t).lower() + ' '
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
        return 'functions' if re.search(r'curve|parameter|point|graph', low) else 'poly'
    return max(scores.items(), key=lambda kv: (kv[1], -TOPIC_ORDER.index(kv[0])))[0]


def subtopic(topic, t):
    low = t.lower()
    if topic == 'coord':
        if re.search(r'\bcircle|circular|\bcentre|\bcenter|\bradius|\bdiameter|\bchord|intersection points', low):
            return 'coord-circles'
        if re.search(r'midpoint|distance|perpendicular|area|triangle|vertices', low):
            return 'coord-dist'
        return 'coord-lines'
    if topic == 'diff':
        if re.search(r'stationary|turning point|tangent|\bnormal\b|maximum|minimum', low):
            return 'diff-stat'
        if re.search(r'differentiat|differential equation|dy\s*/?\s*d|product|quotient|chain|derivative', low):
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
        if re.search(r'quadratic|discriminant|minimum value|maximum value', low):
            return 'func-quad'
        return 'func-graphs'
    if topic == 'geometry':
        if re.search(r'\bcircle|circular|sector|arc|semicircle|radius', low):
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
        if re.search(r'arithmetic|common difference', low):
            return 'seq-ap'
        if re.search(r'geometric|common ratio|sum to infinity|infinite|∑', low):
            return 'seq-gp'
        if re.search(r'recurrence|𝑢𝑛\+1|𝑢\s?𝑛|𝑎\s?𝑛|𝑥\s?𝑛', low):
            return 'seq-rec'
        return 'seq-ap'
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
        img_path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(img_path):
            crop_page(doc, pno + 1).save(img_path, 'WEBP', quality=64, method=6)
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
    subs = Counter(e['subtopicId'] for e in entries)
    print('questions written:', len(entries), 'total MB: %.2f' % (total_bytes / 1048576))
    print('topics:', dict(sorted(dist.items())))
    print('subtopics:', dict(sorted(subs.items())))


if __name__ == '__main__':
    main()
