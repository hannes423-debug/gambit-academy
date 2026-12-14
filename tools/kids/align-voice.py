#!/usr/bin/env python3
"""Find where each owl line is in one long voice recording.

The recording (for example one ElevenLabs file) reads the lines in the order
of kids/DIALOGUE-FI.md. A speech recogniser (faster-whisper) transcribes it
with word timings. Its words are aligned to the known text of every line, and
each cut is put in the silence between two lines. The result is a JSON list
{id, start, end, match} that tools/kids/split-voice.py turns into clips.

    pip install faster-whisper
    python3 tools/kids/align-voice.py voice.mp3 cuts.json [--model small] [--words words.json]
                                      [--from <id>] [--to <id>]

--from/--to: the recording holds only part of the script (for example a
re-recording of a few lines), from line <id> to line <id> in script order.

--words reuses a transcript saved by an earlier run (it is written next to
cuts.json as <cuts>.words.json). `match` is the share of the line's words the
recogniser heard (0..1). Lines below 0.5 are listed at the end: listen to those.
"""
import json, os, re, subprocess, sys, difflib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def lines_in_order():
    """(id, text) in recording order, read from the generated script."""
    md = open(os.path.join(ROOT, 'kids', 'DIALOGUE-FI.md'), encoding='utf8').read()
    return [(m.group(1), m.group(2)) for m in re.finditer(r'^([a-z0-9_]+)\t(.+?)(?:   \[.*\])?$', md, re.M)]


def norm(w):
    return re.sub(r'[^a-zåäö0-9]', '', w.lower())


def transcribe(audio, model):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device='cpu', compute_type='int8')
    import numpy as np
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    samples = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
    segs, _ = m.transcribe(samples, language='fi', word_timestamps=True, beam_size=5,
                           condition_on_previous_text=False)
    return [[w.start, w.end, w.word] for s in segs for w in s.words]


def silences(audio):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=noise=-45dB:d=0.08',
                          '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    dur = float(re.search(r'Duration: (\d+):(\d+):([0-9.]+)', out).groups()[2]) + \
        60 * float(re.search(r'Duration: (\d+):(\d+)', out).group(2)) + \
        3600 * float(re.search(r'Duration: (\d+)', out).group(1))
    return list(zip(st, en + [dur] * (len(st) - len(en)))), dur


def sim(a, b):
    if not a or not b:
        return 0.0
    r = difflib.SequenceMatcher(None, a, b).ratio()
    if min(len(a), len(b)) >= 3 and (a.startswith(b) or b.startswith(a)):
        r = max(r, 0.8)            # the recogniser often writes two words as one
    return r


def align(expected, heard):
    """Needleman-Wunsch over words. Returns heard index per expected word (or None)."""
    n, m = len(expected), len(heard)
    GAP = -0.45
    score = [[0.0] * (m + 1) for _ in range(n + 1)]
    move = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        score[i][0] = i * GAP; move[i][0] = 1
    for j in range(1, m + 1):
        score[0][j] = j * GAP; move[0][j] = 2
    for i in range(1, n + 1):
        e = expected[i - 1]
        row, prev = score[i], score[i - 1]
        for j in range(1, m + 1):
            s = sim(e, heard[j - 1])
            d = prev[j - 1] + (2 * s - 1)
            u = prev[j] + GAP
            l = row[j - 1] + GAP
            if d >= u and d >= l:
                row[j] = d; move[i][j] = 0
            elif u >= l:
                row[j] = u; move[i][j] = 1
            else:
                row[j] = l; move[i][j] = 2
    out = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        mv = move[i][j]
        if i > 0 and j > 0 and mv == 0:
            if sim(expected[i - 1], heard[j - 1]) >= 0.5:
                out[i - 1] = j - 1
            i -= 1; j -= 1
        elif i > 0 and (j == 0 or mv == 1):
            i -= 1
        else:
            j -= 1
    return out


def main():
    args = sys.argv[1:]
    audio, out = args[0], args[1]
    model = args[args.index('--model') + 1] if '--model' in args else 'small'
    wpath = args[args.index('--words') + 1] if '--words' in args else None
    if wpath and os.path.exists(wpath):
        words = json.load(open(wpath, encoding='utf8'))
    else:
        words = transcribe(audio, model)
        json.dump(words, open(os.path.splitext(out)[0] + '.words.json', 'w', encoding='utf8'), ensure_ascii=False)
    heard = [norm(w[2]) for w in words]
    keep = [k for k, h in enumerate(heard) if h]
    heard_k = [heard[k] for k in keep]

    lines = lines_in_order()
    ids = [l[0] for l in lines]
    lo = ids.index(args[args.index('--from') + 1]) if '--from' in args else 0
    hi = ids.index(args[args.index('--to') + 1]) + 1 if '--to' in args else len(lines)
    lines = lines[lo:hi]
    exp, owner = [], []
    for li, (_, text) in enumerate(lines):
        for w in text.split():
            if norm(w):
                exp.append(norm(w)); owner.append(li)
    match = align(exp, heard_k)

    first, last, hits, total = {}, {}, {}, {}
    edge_first = {li: owner.index(li) for li in set(owner)}               # first expected word of each line
    edge_last = {li: len(owner) - 1 - owner[::-1].index(li) for li in set(owner)}
    heard_first = {li: match[edge_first[li]] is not None for li in edge_first}
    heard_last = {li: match[edge_last[li]] is not None for li in edge_last}
    for ei, hk in enumerate(match):
        li = owner[ei]
        total[li] = total.get(li, 0) + 1
        if hk is None:
            continue
        w = words[keep[hk]]
        hits[li] = hits.get(li, 0) + 1
        first.setdefault(li, w[0])
        last[li] = w[1]

    sil, dur = silences(audio)
    n = len(lines)
    # fill unmatched lines between neighbours (rare)
    for li in range(n):
        if li not in first:
            first[li] = last.get(li - 1, 0.0)
            last[li] = first.get(li + 1, first[li] + 1.0) if li + 1 in first else first[li] + 1.0

    def cut_between(a_end, b_start, a_tail_missing=False, b_head_missing=False):
        """The middle of the longest silence between two lines' words. When the
        recogniser missed the last word of the first line (or the first word of
        the second, often an owl's 'Huhuu!'), the cut goes to the pause right
        next to the word it did hear instead."""
        inside = [(s, e) for s, e in sil if e > a_end - 0.3 and s < b_start + 0.3 and e - s > 0.05]
        if a_tail_missing and not b_head_missing and inside:
            s, e = max(inside, key=lambda x: x[0])
            return (s + min(e, b_start + 0.3)) / 2
        if b_head_missing and not a_tail_missing and inside:
            s, e = min(inside, key=lambda x: x[0])
            return (max(s, a_end - 0.3) + e) / 2
        best = None
        for s, e in sil:
            lo, hi = max(s, a_end - 0.25), min(e, b_start + 0.25)
            if hi - lo > 0.02 and (best is None or hi - lo > best[1] - best[0]):
                best = (lo, hi)
        if best:
            return (best[0] + best[1]) / 2
        return (a_end + b_start) / 2

    cuts = [0.0] + [cut_between(last[li], first[li + 1], not heard_last.get(li, True), not heard_first.get(li + 1, True))
                    for li in range(n - 1)] + [dur]
    for li in range(n - 1):
        if not heard_last.get(li, True) or not heard_first.get(li + 1, True):
            print('  edge word not heard between %s and %s: cut at %.2f' % (lines[li][0], lines[li + 1][0], cuts[li + 1]))
    res = []
    for li, (lid, _) in enumerate(lines):
        res.append({'id': lid, 'start': round(cuts[li], 3), 'end': round(cuts[li + 1], 3),
                    'match': round(hits.get(li, 0) / max(1, total.get(li, 1)), 2)})
    json.dump(res, open(out, 'w', encoding='utf8'), indent=1)
    weak = [r for r in res if r['match'] < 0.5]
    print('%d lines aligned; %d weak matches' % (len(res), len(weak)))
    for r in weak:
        print('  listen:', r['id'], r['start'], r['end'], r['match'])


if __name__ == '__main__':
    main()
