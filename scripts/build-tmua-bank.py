#!/usr/bin/env python3
"""Build the Mega TMUA Question Bank (Paper 1) image question set.

Usage: python3 scripts/build-tmua-bank.py [questions.pdf]

The PDF has a title page, then one question per page (Question 1 to Question 859).
Answers come from scripts/tmua-bank-answers.json, which holds the answer key
(question number -> option index 0-7) from the solutions PDF.

This script crops each question page to an image (skipped if the image already
exists), assigns one or more topics and subtopics from the question wording, and writes:
  assets/tmua-bank/paper1-q*.webp     question images
  assets/tmua-bank-data.js            MC.bankQuestions metadata
"""
import json
import os
import re
import sys
import unicodedata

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
        (r'∫', 12), (r'\bintegral[s]?\b', 10), (r'\bintegrat(e|es|ed|ing|ion)\b', 10),
        (r'\bantiderivative\b', 10), (r'area under', 10), (r'\bfinite region\b', 9),
        (r'region bounded', 9), (r'\bbounded (above|below)? ?by\b', 8), (r'area of the (finite )?region', 9),
        (r'enclosed (between|by)', 7), (r'\barea\b[^.]{0,30}\b(curve|graph)\b', 8),
        (r'\bd\s?x\b', 5), (r'\bd\s?t\b', 4), (r'\bd\s?u\b', 4), (r'\bsolid of revolution\b', 9),
        (r'\bdefinite integral\b', 10), (r'\bindefinite integral\b', 10),
    ]),
    ('explog', [
        (r'\blog\b', 8), (r'log_?\{?\d', 9), (r'\blogarithms?\b', 9), (r'\blogarithmic\b', 9),
        (r'\blog\s?\(', 8), (r'\blog_', 9), (r'\bln\b', 8), (r'ln\s?\(', 8),
        (r'\bexponential\b', 9), (r'\bexponentials?\b', 9), (r'\bexp\s?\(', 6),
        (r'\be\s?\^', 4), (r'\bpower law\b', 3),
    ]),
    ('trig', [
        (r'(?<![a-z])(sin|cos|tan|cot|sec|cosec|csc|arcsin|arccos|arctan)(?![a-z])', 7),
        (r'\btrigonometric\b', 9), (r'\btrigonometry\b', 9), (r'\btrig\b', 8),
        (r'\bradians?\b', 6), (r'[θαβγ]', 4), (r'\bdegrees?\b', 1),
        (r'\bsine\b|\bcosine\b', 4), (r'\bcast\b', 3), (r'\bprincipal value\b', 8),
        (r'\b(2π|π/|π\b)', 1),
    ]),
    ('sequences', [
        (r'\bsequences?\b', 8), (r'\bseries\b', 9), (r'sum to infinity', 10),
        (r'\brecurrence\b|\brecursively\b|\brecursive\b', 9), (r'\barithmetic progression\b', 10),
        (r'\bgeometric progression\b', 10), (r'\bgeometric series\b', 10), (r'\bcommon ratio\b', 8),
        (r'\bcommon difference\b', 8), (r'\bnth term\b', 8), (r'\bfirst (\d+|two|three|four|five|few) terms\b', 6),
        (r'\bterms of (the )?(sequence|series|progression)\b', 7), (r'\binfinite (sum|series|geometric)\b', 8),
        (r'∑', 5), (r'\bsum of the first\b', 7), (r'\bconvergent\b|\bdiverge', 4),
        (r'\b(?:u|x|y)_?\{?n\}?\b', 4), (r'\b(?:u|a|x|y)_?n\s*[+-]\s*1\b', 5), (r'\br\s?\^?\s?\(?\s?n\s*-\s*1\s?\)?', 5), (r'\bterm of (the )?(sequence|series)\b', 6),
        (r'\barithmetic\b', 3), (r'\bgeometric\b', 3),
    ]),
    ('prob', [
        (r'\bprobability\b', 12), (r'at random', 10), (r'\brandom(ly)?\b', 8), (r'\bdice\b', 8),
        (r'\bdie\b', 6), (r'\bcoins?\b', 5), (r'\bcards?\b', 5), (r'\bmean\b', 6), (r'\bmedian\b', 6),
        (r'\bmode\b', 5), (r'\bvariance\b', 8), (r'standard deviation', 8), (r'\bpermutations?\b', 8),
        (r'\bcombinations?\b', 8), (r'\barrangements?\b', 7), (r'\bways\b', 4),
        (r'\bchoos(e|en|ing)\b', 5), (r'\bballs?\b', 6), (r'\b(selected|chosen|picked)\b', 4),
        (r'\bdata\b', 5), (r'\buniformly\b', 8), (r'\bexpected\b', 5), (r'\boutcomes?\b', 6),
        (r'\bsample\b', 5), (r'\bdistributions?\b', 4), (r'\bfrequency\b', 4), (r'\bcount(ing)?\b', 3),
    ]),
    ('opt', [
        (r'\bmaximis|\bminimis|\boptimi', 10), (r'\bmaximiz|\bminimiz', 10),
        (r'\bmaximum (area|volume|length|height|perimeter|revenue|profit|capacity)\b', 8),
        (r'\bminimum (area|volume|length|height|perimeter|distance|time|cost)\b', 7),
        (r'\blargest possible (area|volume|length|height|perimeter)\b', 8),
        (r'\bsmallest possible (area|volume|length|height|perimeter|distance)\b', 7),
        (r'\bmaximum and minimum\b', 4), (r'\bminimum value of\b', 2), (r'\bmaximum value of\b', 2),
        (r'\brates? of change\b', 9), (r'\b(rate|speed) (of|at which)\b', 5),
    ]),
    ('poly', [
        (r'\bbinomial\b', 12), (r'\bpolynomials?\b', 10), (r'\bcoefficients?\b', 6),
        (r'\bexpansion\b', 9), (r'\bexpand(s|ed|ing)?\b', 5), (r'ascending powers|descending powers', 9),
        (r'factor theorem|remainder theorem', 9), (r'\bdiscriminant\b', 8), (r'\brepeated root\b', 8),
        (r'\bexactly (three|two|one) distinct (real )?(roots?|solutions?)\b', 8), (r'\broots?\b', 4), (r'(?<![a-z])x[2-9](?![0-9a-z])', 2),
        (r'\bquadratics?\b', 6), (r'\bcubic\b', 5), (r'\bquartic\b', 5), (r'\bmonic\b', 6),
        (r'\bp\s?\(x\)|\bq\s?\(x\)', 4), (r'\bdegree\b', 3), (r'\bconstant term\b', 6),
        (r'\bsum of the roots\b', 8), (r'\bproduct of the roots\b', 8), (r'\bquadratic equation\b', 6),
    ]),
    ('diff', [
        (r'\bdifferentiat(e|es|ed|ing|ion)?\b', 10), (r'differential equation', 12),
        (r'\bgradient\b', 5), (r'\bgradient (of|at|function)\b', 7), (r'\bdy\s*/?\s*dx\b', 10),
        (r'\bd2y\b|\bd\s?2\s?y\b', 10), (r'\bderivatives?\b', 8), (r'\bstationary\b', 9),
        (r'\bturning points?\b', 7), (r'\btangent\b', 4), (r'\bnormal\b', 4), (r'\brates? of change\b', 8),
        (r'\binflection\b', 8), (r'\bparticle\b', 6), (r'\bvelocit(y|ies)\b', 5),
        (r'\bdisplacement\b', 5), (r'\bacceleration\b', 5), (r'\bchain rule\b|\bproduct rule\b|\bquotient rule\b', 9),
        (r'\bimplicit\b', 8), (r'\bslope\b', 4), (r'\btangent line\b', 6), (r'\bmaxima\b|\bminima\b', 4),
    ]),
    ('coord', [
        (r'\bcircle\b[^.]{0,50}\b(equation|centre|center|radius|lies|passes|diameter|chord)\b', 7),
        (r'\bequation\b[^.]{0,40}\bcircle\b', 8), (r'\bcentre\b|\bcenter\b', 6),
        (r'\bmidpoint\b', 8), (r'\bperpendicular\b', 7), (r'\bparallel\b', 5),
        (r'\bstraight line\b', 8), (r'\bcoordinates?\b', 7), (r'\bcoordinate geometry\b', 9),
        (r'\bdiameter\b', 6), (r'\bchord\b', 7), (r'\bequation of the (line|tangent|normal|circle)\b', 8),
        (r'\bxy-plane\b|\bx-y plane\b', 6), (r'\bintersections?\b', 4), (r'\bvertices\b', 4),
        (r'\bvectors?\b', 8), (r'\bposition vector\b', 8), (r'\bcircle\b', 3), (r'\bparabola\b', 5),
        (r'\blocus\b', 8), (r'\bcollinear\b', 7), (r'\bline segment\b', 5), (r'\baxes\b', 3),
    ]),
    ('geometry', [
        (r'\bsectors?\b', 10), (r'\barc length\b', 10), (r'\btriangles?\b', 7), (r'\bperimeter\b', 7),
        (r'\bvolumes?\b', 6), (r'\bangles?\b', 6), (r'\bsimilar\b', 7), (r'\bpolygons?\b', 7),
        (r'\bcones?\b', 6), (r'\bcylinders?\b', 6), (r'\bspheres?\b', 6), (r'\bsemicircles?\b', 8),
        (r'\bquadrilaterals?\b', 8), (r'\brectangles?\b', 7), (r'\bsquares?\b', 5), (r'\bregular\b', 4),
        (r'\bprisms?\b', 6), (r'\bfrustums?\b', 8), (r'\bhemispheres?\b', 7), (r'\bpyramids?\b', 6),
        (r'\bcuboids?\b', 7), (r'\bradius\b', 3), (r'\barea\b', 2), (r'\bcircumference\b', 6),
        (r'\binscribed\b|\bcircumscribed\b', 6), (r'\bsine rule\b|\bcosine rule\b', 8), (r'\baltitude\b', 6),
        (r'\bdiagonal\b', 6), (r'\bpythagoras\b', 5), (r'\bchord\b', 4), (r'\bcircular\b', 3),
        (r'\bperpendicular height\b', 5), (r'\bcross-section\b', 5),
    ]),
    ('functions', [
        (r'\btranslations?\b|\breflections?\b|\btransformations?\b|\btransform(ed|ing)?\b', 8),
        (r'\binverse\b', 8), (r'\bcomposite\b', 8), (r'\bdomains?\b', 8), (r'\brange of\b', 4),
        (r'\basymptotes?\b', 8), (r'\bperiodic\b', 8), (r'odd function|even function', 8),
        (r'\bsketch\b', 6), (r'\bgraphs?\b', 5), (r'\bminimum point\b|\bmaximum point\b|\blocal minimum\b|\blocal maximum\b', 7),
        (r'\bf\s?\(x\)|\bg\s?\(x\)|\bh\s?\(x\)', 4), (r'\bfunctions?\b', 2), (r'\bmodulus\b', 3),
        (r'\bdefined (for|on|by)\b', 5), (r'\bcurve\b', 3), (r'\bone-to-one\b', 8), (r'\bmapping\b', 6),
        (r'\bround(ed)?\b', 2), (r'\bcomposing\b', 5),
    ]),
    ('inequalities', [
        (r'\binequalit(y|ies)\b', 11), (r'defined by the inequality', 12),
        (r'\bsatisf(y|ying|ies) the inequality\b', 8), (r'\babsolute value\b', 7), (r'\bmodulus\b', 7),
        (r'\|[^|\n]{1,24}\|', 5), (r'≤|≥', 1), (r'\bregion\b', 3), (r'\bset of values\b', 4),
        (r'\binterval\b', 4), (r'\blargest (integer|real) (value|number)\b', 3), (r'\bnumber of (integer|real) solutions? to the inequality\b', 8),
    ]),
    ('logic', [
        (r'\bnecessary\b', 10), (r'\bsufficient\b', 10), (r'\bcounterexamples?\b', 11),
        (r'\bconverse\b', 10), (r'\bcontrapositive\b', 10), (r'\bnegation\b', 10), (r'\bproof\b', 9),
        (r'\bprove\b', 8), (r'\bdeduc', 6), (r'\balways true\b', 6), (r'\bimplication\b', 7),
        (r'\bstatements?\b', 4), (r'\bclaims?\b', 5), (r'is/are true', 4), (r'\bdisprov', 7),
        (r'\bhypothesis\b', 4), (r'\bconclusion\b', 4),
    ]),
    ('number', [
        (r'\bprime\b|\bprimes\b', 8), (r'\bdivisib', 8), (r'\bremainders?\b', 8), (r'\bfactors?\b', 3),
        (r'\bmultiple of\b', 5), (r'\bintegers?\b', 2), (r'\bdigits?\b', 8), (r'\bmodulo\b', 8),
        (r'\bodd\b', 3), (r'\beven\b', 3), (r'\bcoprime\b', 8), (r'\bdivisors?\b', 8),
        (r'\blcm\b|\bgcd\b|\bhcf\b', 8), (r'\bwhole number\b', 5), (r'\bconsecutive\b', 4),
        (r'\bdigit sum\b', 8), (r'\bdivisible\b', 8), (r'\bquotient\b', 3), (r'\bnumber theory\b', 10),
        (r'\bunits digit\b|\blast digit\b', 8), (r'\bparity\b', 7), (r'\btwo-digit\b|\bthree-digit\b', 6),
    ]),
]
TOPIC_ORDER = [t for t, _ in TOPIC_RULES]

def norm(t):
    t = unicodedata.normalize('NFKC', t)
    t = t.replace('−', '-').replace('–', '-').replace('’', "'").replace('…', '...')
    t = re.sub(r'\s+', ' ', t)
    return t

def stem(text):
    t = norm(text)
    t = re.sub(r'^Question \d+\s*', '', t)
    t = re.sub(r'\s+\d{1,3}$', '', t)
    m = re.search(r'(?<![A-Za-z0-9])A\.\s', t)
    if m:
        t = t[:m.start()]
    return t

def scores_for(t):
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
    return scores

def classify_multi(t):
    scores = scores_for(t)
    if not scores:
        low = ' ' + norm(t).lower() + ' '
        if re.search(r'curve|parameter|point|graph', low): return 'functions', ['functions'], scores
        return 'poly', ['poly'], scores
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], TOPIC_ORDER.index(kv[0])))
    primary, top = ranked[0]
    out = [primary]
    for topic, s in ranked[1:]:
        if len(out) >= 3: break
        if s >= 8 and s >= 0.45 * top:
            out.append(topic)
    return primary, out, scores

def subtopic(topic, t):
    low = ' ' + norm(t).lower() + ' '
    if topic == 'coord':
        if re.search(r'\bcircle\b|\bcircular\b|\bcentre\b|\bcenter\b|\bradius\b|\bdiameter\b|\bchord\b|\bcircum', low):
            return 'coord-circles'
        if re.search(r'\bmidpoint\b|\bdistance\b|\barea\b|\btriangle\b|\bvertices\b|\bvertex\b', low):
            return 'coord-dist'
        return 'coord-lines'
    if topic == 'diff':
        if re.search(r'\bstationary\b|\bturning points?\b|\btangent\b|\bnormal\b|\bmaxima\b|\bminima\b|\bincreasing\b|\bdecreasing\b', low):
            return 'diff-stat'
        if re.search(r'\bdifferentiat|\bdifferential equation\b|\bderivatives?\b|\bchain rule\b|\bproduct rule\b|\bquotient rule\b|\bimplicit\b', low):
            return 'diff-rules'
        return 'diff-poly'
    if topic == 'explog':
        if re.search(r'\bmodel|\bgrowth\b|\bdecay\b|\bcompound|\binvest|\bpopulation\b|\bcarbon\b', low):
            return 'exp-models'
        if re.search(r'\bsolve\b|\bequation\b|\bsimultaneous\b|\bsolutions?\b', low):
            return 'exp-solve'
        if re.search(r'\blaw|\bsimplif|\bevaluate\b|\bexpression\b|\bvalue of\b|\bcombine\b', low):
            return 'exp-laws'
        return 'exp-models'
    if topic == 'functions':
        if re.search(r'\binverse\b|\bcomposite\b|\bf\s?\(g|\bg\s?\(f|\bfg\b|\bgf\b', low):
            return 'func-comp'
        if re.search(r'\bquadratics?\b|\bdiscriminant\b|\bminimum value\b|\bmaximum value\b', low):
            return 'func-quad'
        return 'func-graphs'
    if topic == 'geometry':
        if re.search(r'\bcircles?\b|\bcircular\b|\bsectors?\b|\barc\b|\bsemicircles?\b|\bradius\b|\bcircumference\b', low):
            return 'geo-sectors'
        if re.search(r'\bsimilar\b|\bangles?\b|\btriangles?\b|\bsine rule\b|\bcosine rule\b|\bpolygons?\b', low):
            return 'geo-angles'
        return 'geo-area'
    if topic == 'inequalities':
        if re.search(r'\bmodulus\b|\babsolute\b|\|', low):
            return 'ineq-mod'
        if re.search(r'\bfraction\b|\brational\b|\bdenominator\b', low):
            return 'ineq-rat'
        return 'ineq-quad'
    if topic == 'integration':
        if re.search(r'\bsubstitution\b|\bby parts\b|\bpartial fractions\b|\bdifferential equation\b', low):
            return 'int-tech'
        if re.search(r'\barea\b|\bregion\b|\benclosed\b|\btrapezium\b', low):
            return 'int-area'
        return 'int-def'
    if topic == 'logic':
        if re.search(r'\bnegation\b', low):
            return 'logic-neg'
        if re.search(r'\bconverse\b|\bcontrapositive\b', low):
            return 'logic-conv'
        if re.search(r'\bnecessary\b|\bsufficient\b', low):
            return 'logic-ns'
        if re.search(r'\bcounterexamples?\b|\bproof\b|\berror\b|\bdisprov', low):
            return 'logic-err'
        if re.search(r'\bstatements?\b|\bI, II\b', low):
            return 'logic-ms'
        return 'logic-ded'
    if topic == 'number':
        if re.search(r'\bprimes?\b|\bfactors?\b|\bmultiples?\b', low):
            return 'num-primes'
        if re.search(r'\bdivisib|\bremainders?\b|\bmodulo\b|\bdigits?\b|\bdivisors?\b', low):
            return 'num-rem'
        return 'num-proof'
    if topic == 'opt':
        if re.search(r'\brates? of change\b|\brate\b|\bspeed\b', low):
            return 'opt-rates'
        if re.search(r'\bgradient\b|\bcurve\b|\bdifferential equation\b', low):
            return 'opt-curve'
        return 'opt-optim'
    if topic == 'poly':
        if re.search(r'\bbinomial\b|\bcoefficients?\b|\bexpan|ascending|descending', low):
            return 'poly-binom'
        if re.search(r'\bremainder\b|\bfactor theorem\b|\bremainder theorem\b', low):
            return 'poly-rem'
        return 'poly-roots'
    if topic == 'prob':
        if re.search(r'\barrangements?\b|\bpermut|\bcombin|\bchoos|\bways\b', low):
            return 'prob-count'
        if re.search(r'\bmean\b|\bmedian\b|\bmode\b|\bvariance\b|\bstandard deviation\b|\bdata\b', low):
            return 'prob-stats'
        return 'prob-prob'
    if topic == 'sequences':
        if re.search(r'\brecurren|\brecursiv|\b(?:u|a|x|y)_?n\s*[+-]\s*1\b', low):
            return 'seq-rec'
        if re.search(r'\barithmetic\b|\bcommon difference\b', low):
            return 'seq-ap'
        if re.search(r'\bgeometric\b|\bcommon ratio\b|\bsum to infinity\b|\binfinite\b|∑|\bconvergent\b', low):
            return 'seq-gp'
        return 'seq-ap'
    if topic == 'trig':
        if re.search(r'\btriangles?\b|\bsectors?\b|\bsine rule\b|\bcosine rule\b', low):
            return 'trig-tri'
        if re.search(r'\bequations?\b|\bsolve\b|\bsolutions?\b|\bidentit', low):
            return 'trig-eq'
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
        topic, topics, _ = classify_multi(st)
        subs = [subtopic(tp, st) for tp in topics]
        sub = subs[0]
        fname = 'paper1-q%d.webp' % qn
        img_path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(img_path):
            crop_page(doc, pno + 1).save(img_path, 'WEBP', quality=64, method=6)
        entries.append({
            'qnum': qn, 'topicId': topic, 'subtopicId': sub,
            'topics': topics, 'subtopics': subs,
            'answer': ans, 'options': count,
            'difficulty': 5 if count >= 7 or ans >= 4 else 4,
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
    touched = Counter(tp for e in entries for tp in e.get('topics', [e['topicId']]))
    subs = Counter(e['subtopicId'] for e in entries)
    print('questions written:', len(entries), 'total MB: %.2f' % (total_bytes / 1048576))
    print('primary topics:', dict(sorted(dist.items())))
    print('topics (with multi-topic):', dict(sorted(touched.items())))
    print('subtopics:', dict(sorted(subs.items())))
    print('multi-topic questions:', sum(1 for e in entries if len(e.get('topics', [])) > 1))


if __name__ == '__main__':
    main()
