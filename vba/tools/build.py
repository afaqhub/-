#!/usr/bin/env python3
"""Builds the importable VBA modules from the sources in ../src.

  Weekly_Extras.template.bas  -> ../Weekly_Extras.bas   ({{AR:text}} becomes AR("char codes"))
  dashboard.template.html     -> ../Dashboard_Html.bas  (HTML text as VBA string chunks, ASCII only)

Run:  python3 -I vba/tools/build.py
"""
import re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src')
OUT = os.path.join(HERE, '..')

def ar_calls(text):
    words = text.split(' ')
    chunks, cur = [], ''
    for w in words:
        t = (cur + ' ' + w) if cur else w
        if len(t) > 45 and cur:
            chunks.append(cur + ' '); cur = w
        else:
            cur = t
    chunks.append(cur)
    return ' & _\n        '.join('AR("' + ' '.join(str(ord(c)) for c in ch) + '")' for ch in chunks)

def build_extras():
    src = open(os.path.join(SRC, 'Weekly_Extras.template.bas'), encoding='utf-8').read()
    out = re.sub(r'\{\{AR:(.*?)\}\}', lambda m: ar_calls(m.group(1)), src, flags=re.S)
    bad = [(i + 1, l) for i, l in enumerate(out.split('\n')) if any(ord(c) > 127 for c in l)]
    assert not bad, bad[:3]
    open(os.path.join(OUT, 'Weekly_Extras.bas'), 'w', encoding='ascii', newline='').write(out.replace('\n', '\r\n'))

def js_ascii(s):
    return ''.join(c if ord(c) < 128 else '\\u%04x' % ord(c) for c in s)

def html_ascii(s):
    return ''.join(c if ord(c) < 128 else '&#%d;' % ord(c) for c in s)

def vb_lit(s):
    return '"' + s.replace('"', '""') + '"'

def build_html():
    html = open(os.path.join(SRC, 'dashboard.template.html'), encoding='utf-8').read()
    parts = re.split(r'(<script>.*?</script>)', html, flags=re.S)
    conv = []
    for part in parts:
        conv.append(js_ascii(part) if part.startswith('<script>') else html_ascii(part))
    html = ''.join(conv)
    assert all(ord(c) < 128 for c in html)
    lines = html.split('\n')
    funcs = []
    per = 70
    for fi in range(0, len(lines), per):
        block = lines[fi:fi + per]
        body = ['Private Function T%02d() As String' % (fi // per + 1), '    Dim s As String']
        for ln in block:
            chunks = [ln[i:i + 500] for i in range(0, len(ln), 500)] or ['']
            for j, ch in enumerate(chunks):
                last = (j == len(chunks) - 1)
                body.append('    s = s & ' + vb_lit(ch) + (' & vbLf' if last else ''))
        body.append('    T%02d = s' % (fi // per + 1))
        body.append('End Function')
        funcs.append('\n'.join(body))
    n = len(funcs)
    head = ['Attribute VB_Name = "Dashboard_Html"', 'Option Explicit', '',
            "' Generated from vba/src/dashboard.template.html by vba/tools/build.py - do not edit by hand.",
            "' Returns the HTML page; the macro replaces /*DATA*/ with the data of the week.", '',
            'Public Function DashTemplate() As String',
            '    DashTemplate = ' + ' & _\n        '.join('T%02d()' % (i + 1) for i in range(n)),
            'End Function', '']
    out = '\n'.join(head) + '\n' + '\n\n'.join(funcs) + '\n'
    open(os.path.join(OUT, 'Dashboard_Html.bas'), 'w', encoding='ascii', newline='').write(out.replace('\n', '\r\n'))
    return n

if __name__ == '__main__':
    build_extras()
    n = build_html()
    print('built Weekly_Extras.bas and Dashboard_Html.bas (%d template functions)' % n)
