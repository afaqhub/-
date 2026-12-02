"""A small VBA interpreter, just big enough to run the Weekly_Schedule modules against mocked Excel objects."""
import re, math, datetime, sys

class VBError(Exception):
    def __init__(self, num, desc):
        super().__init__(desc); self.num = num; self.desc = desc

class Nothing_:
    def __repr__(self): return 'Nothing'
NOTHING = Nothing_()

class GotoSig(Exception):
    def __init__(self, label): self.label = label
class ExitSig(Exception):
    def __init__(self, kind): self.kind = kind

# ------------------------------------------------------------------ values
class VBArr:
    def __init__(self, bounds, etype='variant'):
        self.bounds = bounds            # list of (lb, ub)
        self.etype = etype
        self.data = {}
    def _key(self, idx):
        if len(idx) != len(self.bounds): raise VBError(9, 'Subscript out of range (dims)')
        for i, (lb, ub) in zip(idx, self.bounds):
            if not isinstance(i, int) or i < lb or i > ub: raise VBError(9, 'Subscript out of range: %r not in %r' % (idx, self.bounds))
        return tuple(idx)
    def get(self, idx):
        k = self._key(idx)
        if k in self.data: return self.data[k]
        return default_for(self.etype)
    def set(self, idx, v): self.data[self._key(idx)] = coerce(v, self.etype)
    def values(self):
        import itertools
        rngs = [range(lb, ub + 1) for lb, ub in self.bounds]
        for k in itertools.product(*rngs): yield self.get(list(k))
    def copy(self):
        a = VBArr(list(self.bounds), self.etype); a.data = dict(self.data); return a

def default_for(t):
    t = (t or 'variant').lower()
    if t == 'string': return ''
    if t in ('long', 'integer', 'byte'): return 0
    if t in ('double', 'single', 'currency'): return 0.0
    if t == 'boolean': return False
    if t == 'date': return 0.0
    if t == 'object': return NOTHING
    if t == 'variant': return None
    return NOTHING

def vb_round(x):
    return int(round(x))   # python rounds half to even like VBA CLng

def to_str(v):
    if v is None: return ''
    if isinstance(v, bool): return 'True' if v else 'False'
    if isinstance(v, float):
        if v == int(v) and abs(v) < 1e15: return str(int(v))
        return repr(v)
    if isinstance(v, int): return str(v)
    if isinstance(v, str): return v
    if v is NOTHING: raise VBError(91, 'Object variable not set')
    raise VBError(13, 'Type mismatch (to string: %r)' % (v,))

def is_num_str(s):
    try: float(s.strip().replace(',', '')); return s.strip() != ''
    except Exception: return False

def to_num(v):
    if v is None: return 0
    if isinstance(v, bool): return -1 if v else 0
    if isinstance(v, (int, float)): return v
    if isinstance(v, str):
        s = v.strip()
        try:
            f = float(s)
            return int(f) if f == int(f) and '.' not in s else f
        except Exception: raise VBError(13, 'Type mismatch (number from %r)' % v)
    raise VBError(13, 'Type mismatch (number from %r)' % (v,))

def coerce(v, t):
    t = (t or 'variant').lower()
    if t == 'variant' or t == 'object': return v
    if t == 'string': return to_str(v)
    if t in ('long', 'integer', 'byte'):
        n = to_num(v); return vb_round(n)
    if t in ('double', 'single', 'currency', 'date'): return float(to_num(v))
    if t == 'boolean':
        if isinstance(v, str): return v.lower() == 'true'
        return bool(to_num(v))
    return v

# ------------------------------------------------------------------ tokenizer
TOK = re.compile(r'''\s*(?:(?P<num>\d+\.\d*(?:[eE][+-]?\d+)?|\.\d+|\d+(?:[eE][+-]?\d+)?)(?P<sfx>[#])?|(?P<str>"(?:[^"]|"")*")|(?P<id>[A-Za-z_][A-Za-z0-9_]*\$?)|(?P<op>:=|<>|<=|>=|[-+*/\\^&=<>(),.:]))''')

def tokenize(s):
    pos = 0; out = []; s = s.rstrip()
    while pos < len(s):
        m = TOK.match(s, pos)
        if not m or m.end() == pos:
            if s[pos:].strip() == '': break
            raise SyntaxError('cannot tokenize: %r' % s[pos:pos+30])
        pos = m.end()
        if m.group('num') is not None:
            t = m.group('num'); v = float(t) if ('.' in t or 'e' in t.lower() or m.group('sfx')) else int(t)
            out.append(('num', v))
        elif m.group('str') is not None: out.append(('str', m.group('str')[1:-1].replace('""', '"')))
        elif m.group('id') is not None: out.append(('id', m.group('id')))
        else: out.append(('op', m.group('op')))
    return out

# ------------------------------------------------------------------ expression parser
KEYWORD_OPS = {'and', 'or', 'xor', 'not', 'mod', 'like', 'is', 'eqv', 'imp'}

class P:
    def __init__(self, toks): self.t = toks; self.i = 0
    def peek(self, k=0): return self.t[self.i + k] if self.i + k < len(self.t) else (None, None)
    def next(self): tk = self.peek(); self.i += 1; return tk
    def is_op(self, v, k=0):
        a = self.peek(k); return a[0] == 'op' and a[1] == v
    def is_kw(self, v, k=0):
        a = self.peek(k); return a[0] == 'id' and a[1].lower() == v
    def done(self): return self.i >= len(self.t)

    def expr(self): return self.p_or()
    def p_or(self):
        l = self.p_and()
        while self.is_kw('or') or self.is_kw('xor') or self.is_kw('eqv') or self.is_kw('imp'):
            op = self.next()[1].lower(); l = ('bin', op, l, self.p_and())
        return l
    def p_and(self):
        l = self.p_not()
        while self.is_kw('and'):
            self.next(); l = ('bin', 'and', l, self.p_not())
        return l
    def p_not(self):
        if self.is_kw('not'):
            self.next(); return ('un', 'not', self.p_not())
        return self.p_cmp()
    def p_cmp(self):
        l = self.p_cat()
        while True:
            a = self.peek()
            if a[0] == 'op' and a[1] in ('=', '<>', '<', '>', '<=', '>='):
                self.next(); l = ('bin', a[1], l, self.p_cat())
            elif self.is_kw('like'):
                self.next(); l = ('bin', 'like', l, self.p_cat())
            elif self.is_kw('is'):
                self.next(); l = ('bin', 'is', l, self.p_cat())
            else: return l
    def p_cat(self):
        l = self.p_add()
        while self.is_op('&'):
            self.next(); l = ('bin', '&', l, self.p_add())
        return l
    def p_add(self):
        l = self.p_mod()
        while self.is_op('+') or self.is_op('-'):
            op = self.next()[1]; l = ('bin', op, l, self.p_mod())
        return l
    def p_mod(self):
        l = self.p_idiv()
        while self.is_kw('mod'):
            self.next(); l = ('bin', 'mod', l, self.p_idiv())
        return l
    def p_idiv(self):
        l = self.p_mul()
        while self.is_op('\\'):
            self.next(); l = ('bin', '\\', l, self.p_mul())
        return l
    def p_mul(self):
        l = self.p_unary()
        while self.is_op('*') or self.is_op('/'):
            op = self.next()[1]; l = ('bin', op, l, self.p_unary())
        return l
    def p_unary(self):
        if self.is_op('-'):
            self.next(); return ('un', '-', self.p_unary())
        if self.is_op('+'):
            self.next(); return self.p_unary()
        return self.p_pow()
    def p_pow(self):
        l = self.primary()
        while self.is_op('^'):
            self.next(); l = ('bin', '^', l, self.p_unary())
        return l
    def args(self):
        # after '(' consumed ; returns list of (name|None, expr|None)
        out = []
        if self.is_op(')'): self.next(); return out
        while True:
            if self.is_op(','):
                out.append((None, None)); self.next(); continue
            name = None
            if self.peek()[0] == 'id' and self.is_op(':=', 1):
                name = self.next()[1]; self.next()
            e = self.expr()
            out.append((name, e))
            if self.is_op(','):
                self.next()
                if self.is_op(')'): out.append((None, None)); self.next(); return out
                continue
            if self.is_op(')'): self.next(); return out
            raise SyntaxError('bad argument list near %r' % (self.peek(),))
    def primary(self):
        tk = self.next()
        if tk[0] == 'num': e = ('lit', tk[1])
        elif tk[0] == 'str': e = ('lit', tk[1])
        elif tk[0] == 'op' and tk[1] == '(':
            inner = self.expr()
            if not self.is_op(')'): raise SyntaxError('missing )')
            self.next(); e = ('paren', inner)
        elif tk[0] == 'op' and tk[1] == '.':
            nm = self.next()[1]; e = ('member', ('with',), nm)
        elif tk[0] == 'id':
            low = tk[1].lower()
            if low == 'true': e = ('lit', True)
            elif low == 'false': e = ('lit', False)
            elif low == 'nothing': e = ('lit', NOTHING)
            elif low == 'empty': e = ('lit', None)
            elif low == 'new':
                tn = self.next()[1]; e = ('new', tn)
            else: e = ('id', tk[1])
        else: raise SyntaxError('unexpected token %r' % (tk,))
        # postfix chain
        while True:
            if self.is_op('('):
                self.next(); e = ('idx', e, self.args())
            elif self.is_op('.'):
                self.next(); nm = self.next()[1]; e = ('member', e, nm)
            else: return e

def parse_expr(src):
    p = P(tokenize(src)); e = p.expr()
    if not p.done(): raise SyntaxError('trailing tokens in %r: %r' % (src, p.t[p.i:]))
    return e

# ------------------------------------------------------------------ statement parser
def strip_comment(s):
    out = []; inq = False
    for i, c in enumerate(s):
        if c == '"': inq = not inq
        if c == "'" and not inq: break
        out.append(c)
    return ''.join(out).rstrip()

def split_colons(s):
    parts = []; cur = []; inq = False; depth = 0
    for i, c in enumerate(s):
        if c == '"': inq = not inq
        if not inq:
            if c == '(': depth += 1
            elif c == ')': depth -= 1
            elif c == ':' and depth == 0 and not s[i + 1:i + 2] == '=':
                parts.append(''.join(cur)); cur = []; continue
        cur.append(c)
    parts.append(''.join(cur))
    return [p.strip() for p in parts if p.strip() != '']

def logical_lines(text):
    raw = text.replace('\r\n', '\n').split('\n'); out = []; buf = ''; start = 0
    for i, l in enumerate(raw, 1):
        l2 = l.rstrip()
        if buf == '': start = i
        if l2.endswith(' _') or l2 == '_':
            buf += strip_comment(l2[:-1]) + ' '; continue
        line = strip_comment(buf + l2) if buf == '' else (buf + strip_comment(l2)).rstrip()
        buf = ''
        if line.strip() != '': out.append((start, line.strip()))
    return out

RE_PROC = re.compile(r'^(?:(Private|Public|Friend)\s+)?(Sub|Function)\s+(\w+)\s*\((.*)\)\s*(?:As\s+(\w+))?$', re.I)
RE_DECL = re.compile(r'^(?:Private|Public|Dim|Static)\s+(?:Const\s+)?(.*)$', re.I)

def parse_dim_items(body):
    items = []
    # split on commas outside parens
    parts = []; cur = []; depth = 0
    for c in body:
        if c == '(': depth += 1
        elif c == ')': depth -= 1
        if c == ',' and depth == 0: parts.append(''.join(cur)); cur = []; continue
        cur.append(c)
    parts.append(''.join(cur))
    for p in parts:
        p = p.strip()
        m = re.match(r'^(\w+)\s*(\((.*)\))?\s*(?:As\s+(?:New\s+)?([\w.]+))?$', p, re.I)
        if not m: raise SyntaxError('bad Dim item %r' % p)
        name, has_par, dims, typ = m.group(1), m.group(2), m.group(3), (m.group(4) or 'Variant')
        if has_par is None: items.append((name, None, typ))
        elif dims.strip() == '': items.append((name, 'dyn', typ))
        else:
            bounds = []
            for d in split_top(dims, ','):
                mm = re.match(r'^(.*?)\s+To\s+(.*)$', d.strip(), re.I)
                if mm: bounds.append((parse_expr(mm.group(1)), parse_expr(mm.group(2))))
                else: bounds.append((('lit', 0), parse_expr(d.strip())))
            items.append((name, bounds, typ))
    return items

def split_top(s, sep):
    parts = []; cur = []; depth = 0; inq = False
    for c in s:
        if c == '"': inq = not inq
        if not inq:
            if c == '(': depth += 1
            elif c == ')': depth -= 1
            elif c == sep and depth == 0: parts.append(''.join(cur)); cur = []; continue
        cur.append(c)
    parts.append(''.join(cur)); return parts

class Proc:
    def __init__(self, kind, name, params, rtype, module):
        self.kind = kind; self.name = name; self.params = params; self.rtype = rtype; self.module = module
        self.body = []; self.labels = {}
class Module:
    def __init__(self, name): self.name = name; self.vars = {}; self.consts = {}; self.procs = {}; self.decls = []

def parse_params(s):
    out = []
    for p in split_top(s, ','):
        p = p.strip()
        if not p: continue
        m = re.match(r'^(Optional\s+)?(ByVal\s+|ByRef\s+)?(ParamArray\s+)?(\w+)\s*(\(\))?\s*(?:As\s+([\w.]+))?(?:\s*=\s*(.*))?$', p, re.I)
        if not m: raise SyntaxError('bad param %r' % p)
        out.append(dict(opt=bool(m.group(1)), byval=bool(m.group(2) and m.group(2).strip().lower() == 'byval'), name=m.group(4), arr=bool(m.group(5)), typ=(m.group(6) or 'Variant'), default=m.group(7)))
    return out

class BlockParser:
    def __init__(self, lines): self.lines = lines; self.i = 0
    def peek(self): return self.lines[self.i] if self.i < len(self.lines) else None
    def parse_until(self, enders):
        out = []
        while self.i < len(self.lines):
            ln, text = self.lines[self.i]
            low = text.lower()
            for e in enders:
                if re.match(e, low): return out
            self.i += 1
            out.extend(self.parse_line(ln, text))
        return out

    def parse_line(self, ln, text):
        low = text.lower()
        if re.match(r'^\w+:$', text) and low not in ('else:',): return [('label', text[:-1].lower(), ln)]
        if low.startswith('if ') and re.search(r'\bthen\s*$', low): return [self.parse_block_if(ln, text)]
        if low.startswith('if '):
            return [self.parse_single_if(ln, text)]
        if low.startswith('for each '): return [self.parse_for_each(ln, text)]
        if low.startswith('for '): return [self.parse_for(ln, text)]
        if low.startswith('do '): return [self.parse_do(ln, text)]
        if low == 'do': return [self.parse_do(ln, text)]
        if low.startswith('select case '): return [self.parse_select(ln, text)]
        if low.startswith('with '): return [self.parse_with(ln, text)]
        stmts = []
        for part in split_colons(text): stmts.append(self.parse_simple(ln, part))
        return stmts

    def parse_block_if(self, ln, text):
        cond = parse_expr(re.match(r'^if\s+(.*)\s+then\s*$', text, re.I).group(1))
        branches = []; cur_cond = cond
        body = self.parse_until([r'^elseif\b', r'^else$', r'^end if$'])
        branches.append((cur_cond, body)); else_body = None
        while True:
            ln2, t2 = self.lines[self.i]; l2 = t2.lower(); self.i += 1
            if l2 == 'end if': break
            if l2.startswith('elseif'):
                c = parse_expr(re.match(r'^elseif\s+(.*)\s+then\s*$', t2, re.I).group(1))
                b = self.parse_until([r'^elseif\b', r'^else$', r'^end if$']); branches.append((c, b))
            elif l2 == 'else':
                else_body = self.parse_until([r'^end if$'])
        return ('if', branches, else_body, ln)

    def parse_single_if(self, ln, text):
        m = re.match(r'^if\s+(.*?)\s+then\s+(.*)$', text, re.I)
        if not m: raise SyntaxError('bad single-line If: %r' % text)
        cond = parse_expr(m.group(1)); rest = m.group(2)
        # split on top-level Else
        then_t, else_t = rest, None
        mm = re.search(r'\s+else\s+', rest, re.I)
        if mm and rest.count('"', 0, mm.start()) % 2 == 0:
            then_t, else_t = rest[:mm.start()], rest[mm.end():]
        def stmts(t): return [self.parse_simple(ln, p) for p in split_colons(t)]
        return ('if', [(cond, stmts(then_t))], stmts(else_t) if else_t else None, ln)

    def parse_for(self, ln, text):
        m = re.match(r'^for\s+(\w+)\s*=\s*(.*?)\s+to\s+(.*?)(?:\s+step\s+(.*))?$', text, re.I)
        if not m: raise SyntaxError('bad For: %r' % text)
        body = self.parse_until([r'^next\b']); self.i += 1
        return ('for', m.group(1).lower(), parse_expr(m.group(2)), parse_expr(m.group(3)), parse_expr(m.group(4)) if m.group(4) else None, body, ln)

    def parse_for_each(self, ln, text):
        m = re.match(r'^for each\s+(\w+)\s+in\s+(.*)$', text, re.I)
        body = self.parse_until([r'^next\b']); self.i += 1
        return ('foreach', m.group(1).lower(), parse_expr(m.group(2)), body, ln)

    def parse_do(self, ln, text):
        m = re.match(r'^do\s+(while|until)\s+(.*)$', text, re.I)
        body = self.parse_until([r'^loop\b']); self.i += 1
        if m: return ('do', m.group(1).lower(), parse_expr(m.group(2)), body, ln)
        return ('do', None, None, body, ln)

    def parse_select(self, ln, text):
        subj = parse_expr(text[len('select case '):])
        cases = []
        while True:
            ln2, t2 = self.lines[self.i]; l2 = t2.lower()
            if l2 == 'end select': self.i += 1; break
            if not l2.startswith('case'): raise SyntaxError('expected Case at line %d: %r' % (ln2, t2))
            self.i += 1
            head = t2[4:].strip(); rest_stmts = []
            # "Case x: stmt" colon form
            parts = split_colons(head)
            head = parts[0]; inline = parts[1:]
            tests = []
            if head.lower() == 'else': tests = 'else'
            else:
                for item in split_top(head, ','):
                    item = item.strip()
                    mm = re.match(r'^(.*?)\s+To\s+(.*)$', item, re.I)
                    if mm: tests.append(('range', parse_expr(mm.group(1)), parse_expr(mm.group(2))))
                    elif re.match(r'^is\s*(<>|<=|>=|<|>|=)\s*(.*)$', item, re.I):
                        m3 = re.match(r'^is\s*(<>|<=|>=|<|>|=)\s*(.*)$', item, re.I); tests.append(('is', m3.group(1), parse_expr(m3.group(2))))
                    else: tests.append(('eq', parse_expr(item)))
            body = [self.parse_simple(ln2, p) for p in inline]
            body += self.parse_until([r'^case\b', r'^end select$'])
            cases.append((tests, body))
        return ('select', subj, cases, ln)

    def parse_with(self, ln, text):
        obj = parse_expr(text[5:]); body = self.parse_until([r'^end with$']); self.i += 1
        return ('with', obj, body, ln)

    def parse_simple(self, ln, text):
        low = text.lower()
        if low == 'exit sub' or low == 'exit function': return ('exit', 'proc', ln)
        if low == 'exit for': return ('exit', 'for', ln)
        if low == 'exit do': return ('exit', 'do', ln)
        m = re.match(r'^(dim|static)\s+(.*)$', text, re.I)
        if m: return ('dim', parse_dim_items(m.group(2)), ln)
        m = re.match(r'^redim\s+(preserve\s+)?(.*)$', text, re.I)
        if m: return ('redim', bool(m.group(1)), parse_dim_items(m.group(2)), ln)
        m = re.match(r'^on error\s+(.*)$', text, re.I)
        if m:
            arg = m.group(1).strip().lower()
            if arg == 'resume next': return ('onerror', 'next', None, ln)
            if arg == 'goto 0': return ('onerror', 'off', None, ln)
            mm = re.match(r'^goto\s+(\w+)$', arg); return ('onerror', 'goto', mm.group(1), ln)
        m = re.match(r'^goto\s+(\w+)$', text, re.I)
        if m: return ('goto', m.group(1).lower(), ln)
        m = re.match(r'^resume\s+(\w+)$', text, re.I)
        if m: return ('resume', m.group(1).lower(), ln)
        m = re.match(r'^set\s+(.*?)\s*=\s*(.*)$', text, re.I)
        if m: return ('assign', parse_expr(m.group(1)), parse_expr(m.group(2)), True, ln)
        m = re.match(r'^call\s+(.*)$', text, re.I)
        if m: return ('call', parse_expr(m.group(1)), [], ln)
        # assignment or implicit call
        toks = tokenize(text); p = P(toks)
        if toks and toks[0] == ('op', '.') or (toks and toks[0][0] == 'id'):
            left = p.primary()
            if p.is_op('='):
                p.next(); right = p.expr()
                if not p.done(): raise SyntaxError('trailing in assignment %r' % text)
                return ('assign', left, right, False, ln)
            # implicit call with args (no parens)
            args = []
            if not p.done():
                while True:
                    name = None
                    if p.peek()[0] == 'id' and p.is_op(':=', 1): name = p.next()[1]; p.next()
                    if p.is_op(','): args.append((None, None)); p.next(); continue
                    args.append((name, p.expr()))
                    if p.is_op(','): p.next(); continue
                    break
                if not p.done(): raise SyntaxError('trailing tokens in call %r' % text)
            return ('call', left, args, ln)
        raise SyntaxError('cannot parse statement %r' % text)

def parse_module(name, text):
    mod = Module(name); lines = logical_lines(text); i = 0
    while i < len(lines):
        ln, t = lines[i]; low = t.lower()
        if low.startswith('attribute ') or low.startswith('option '): i += 1; continue
        mp = RE_PROC.match(t)
        if mp:
            vis, kind, pname, params, rtype = mp.group(1), mp.group(2), mp.group(3), mp.group(4), mp.group(5)
            proc = Proc(kind.lower(), pname, parse_params(params), rtype, mod); proc.public = (vis is None or vis.lower() != 'private')
            j = i + 1; body_lines = []
            while True:
                l2, t2 = lines[j]
                if re.match(r'^end\s+(sub|function)$', t2, re.I): break
                body_lines.append((l2, t2)); j += 1
            bp = BlockParser(body_lines); proc.body = bp.parse_until([]); i = j + 1
            for k, st in enumerate(proc.body):
                if st[0] == 'label': proc.labels[st[1]] = k
            mod.procs[pname.lower()] = proc; continue
        mc = re.match(r'^(?:Private|Public)\s+Const\s+(\w+)\s+As\s+\w+\s*=\s*(.*)$', t, re.I)
        if mc: mod.consts[mc.group(1).lower()] = parse_expr(mc.group(2)); i += 1; continue
        md = RE_DECL.match(t)
        if md: mod.decls.append(parse_dim_items(md.group(1))); i += 1; continue
        raise SyntaxError('module-level line not understood (%d): %r' % (ln, t))
    return mod

# ------------------------------------------------------------------ runtime objects
class VBObj:
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        if f is None: raise VBError(438, "Object doesn't support this property or method: %s.%s" % (type(self).__name__, name))
        return f(*args)
    def vb_set(self, name, args, value):
        f = getattr(self, 's_' + name.lower(), None)
        if f is None: raise VBError(438, "Object doesn't support setting: %s.%s" % (type(self).__name__, name))
        return f(*(list(args) + [value]))

class VBDict(VBObj):
    def __init__(self): self.d = {}
    def _k(self, k): return k if not isinstance(k, float) or k != int(k) else k
    def p_item(self, k):
        if k not in self.d: self.d[k] = None
        return self.d[k]
    def s_item(self, k, v): self.d[k] = v
    def p_exists(self, k): return k in self.d
    def p_count(self): return len(self.d)
    def p_keys(self):
        a = VBArr([(0, max(len(self.d) - 1, -1))]); 
        for i, k in enumerate(self.d): a.data[(i,)] = k
        return a
    def p_items(self):
        a = VBArr([(0, max(len(self.d) - 1, -1))])
        for i, k in enumerate(self.d): a.data[(i,)] = self.d[k]
        return a
    def p_add(self, k, v):
        if k in self.d: raise VBError(457, 'This key is already associated with an element of this collection')
        self.d[k] = v
    def p_remove(self, k):
        if k not in self.d: raise VBError(32811, 'key not found')
        del self.d[k]
    def p_removeall(self): self.d.clear()
    def s_comparemode(self, v): pass

class VBColl(VBObj):
    def __init__(self): self.items = []
    def p_add(self, v, key=None, before=None, after=None): self.items.append(v)
    def p_count(self): return len(self.items)
    def p_item(self, i): 
        if not isinstance(i, int) or i < 1 or i > len(self.items): raise VBError(9, 'Subscript out of range')
        return self.items[i - 1]
    def p_remove(self, i): del self.items[i - 1]

class VBErr(VBObj):
    def __init__(self): self.num = 0; self.desc = ''
    def p_number(self): return self.num
    def p_description(self): return self.desc
    def p_clear(self): self.num = 0; self.desc = ''
    def p_raise(self, num, src=None, desc=None, *a): raise VBError(num, desc or 'Application-defined or object-defined error')

class Cell:
    __slots__ = ('v', 't', 'arr')
    def __init__(self, v, t): self.v = v; self.t = t

class Env:
    def __init__(self, proc):
        self.proc = proc; self.vars = {}; self.withs = []; self.on_error = None; self.in_handler = False

# ------------------------------------------------------------------ the interpreter
class Interp:
    def __init__(self):
        self.mods = {}; self.err = VBErr(); self.globals = {}; self.mock_consts = {}
        self.msgbox_log = []; self.msgbox_answers = []
        self.builtins = make_builtins(self)
    def load(self, name, text):
        mod = parse_module(name, text); self.mods[name.lower()] = mod; return mod
    def init_modules(self):
        for mod in self.mods.values():
            env = Env(None)
            for name, expr in mod.consts.items(): mod.vars[name] = Cell(self.eval(expr, env, mod), 'variant')
            for items in mod.decls:
                for name, bounds, typ in items: mod.vars[name.lower()] = self.make_var(bounds, typ, env, mod)
    def make_var(self, bounds, typ, env, mod=None):
        if bounds is None: return Cell(default_for(typ), typ)
        if bounds == 'dyn':
            a = VBArr(None, typ); return Cell(a, 'array')
        bl = [(to_num(self.eval(lb, env, mod)), to_num(self.eval(ub, env, mod))) for lb, ub in bounds]
        return Cell(VBArr([(int(a), int(b)) for a, b in bl], typ), 'array')

    # ---- lookup
    def find_var(self, name, env, mod):
        n = name.lower()
        if env is not None and n in env.vars: return env.vars[n]
        if mod is not None and n in mod.vars: return mod.vars[n]
        return None
    def find_proc(self, name, mod):
        n = name.lower()
        if mod is not None and n in mod.procs: return mod.procs[n]
        for m in self.mods.values():
            p = m.procs.get(n)
            if p is not None and p.public: return p
        return None

    # ---- procedure calls
    def call_proc(self, proc, argvals, env_caller=None, argexprs=None, named=None):
        env = Env(proc)
        params = proc.params
        refs = []
        for i, prm in enumerate(params):
            if i < len(argvals) and argvals[i] is not MISSING:
                v = argvals[i]
            elif prm['default'] is not None: v = self.eval(parse_expr(prm['default']), env, proc.module)
            elif prm['opt']: v = None
            else: raise VBError(449, 'Argument not optional: %s.%s param %s' % (proc.module.name, proc.name, prm['name']))
            t = prm['typ'].lower()
            if prm['arr']: cell = Cell(v, 'array')
            else:
                if isinstance(v, VBArr) and t == 'variant': cell = Cell(v, 'variant')
                else:
                    try: cell = Cell(coerce(v, t) if t not in ('object',) else v, t)
                    except VBError: raise VBError(13, 'Type mismatch: argument %d of %s' % (i + 1, proc.name))
            env.vars[prm['name'].lower()] = cell
            refs.append(cell)
        if proc.kind == 'function': env.vars[proc.name.lower()] = Cell(default_for(proc.rtype or 'Variant'), (proc.rtype or 'variant').lower())
        self.predeclare(proc.body, env, proc.module)
        self.run_body(proc, env)
        # write back ByRef
        if argexprs is not None and env_caller is not None:
            for i, prm in enumerate(params):
                if prm['byval'] or i >= len(argexprs) or argexprs[i] is None: continue
                ex = argexprs[i][1] if isinstance(argexprs[i], tuple) else None
                if ex is not None and ex[0] == 'id' and self.find_var(ex[1], env_caller[0], env_caller[1]) is not None:
                    c = self.find_var(ex[1], env_caller[0], env_caller[1])
                    if c.t != 'array': c.v = coerce(refs[i].v, c.t)
        if proc.kind == 'function': return env.vars[proc.name.lower()].v
        return None

    def predeclare(self, stmts, env, mod):
        for st in stmts:
            k = st[0]
            if k == 'dim':
                for name, bounds, typ in st[1]:
                    if name.lower() not in env.vars: env.vars[name.lower()] = self.make_var(bounds, typ, env, mod)
            elif k == 'if':
                for _, body in st[1]: self.predeclare(body, env, mod)
                if st[2]: self.predeclare(st[2], env, mod)
            elif k == 'for': self.predeclare(st[5], env, mod)
            elif k == 'foreach': self.predeclare(st[3], env, mod)
            elif k == 'do': self.predeclare(st[3], env, mod)
            elif k == 'select':
                for _, body in st[2]: self.predeclare(body, env, mod)
            elif k == 'with': self.predeclare(st[2], env, mod)

    def run_body(self, proc, env):
        stmts = proc.body; i = 0
        while True:
            try:
                for k in range(i, len(stmts)): self.exec_stmt(stmts[k], env)
                return
            except GotoSig as g:
                if g.label in proc.labels: i = proc.labels[g.label]; continue
                raise
            except ExitSig as e:
                if e.kind == 'proc': return
                raise

    # ---- statements
    def exec_block(self, stmts, env):
        for st in stmts: self.exec_stmt(st, env)

    def exec_stmt(self, st, env):
        try: self._exec(st, env)
        except VBError as e:
            mode = env.on_error
            if mode is None or mode == 'off' or env.in_handler: raise
            self.err.num = e.num; self.err.desc = e.desc
            if mode == 'next': return
            env.in_handler = True
            raise GotoSig(mode[1])

    def _exec(self, st, env):
        k = st[0]; mod = env.proc.module if env.proc else None
        if k == 'label': return
        if k == 'dim': return
        if k == 'redim':
            preserve = st[1]
            for name, bounds, typ in st[2]:
                c = self.find_var(name, env, mod)
                bl = [(int(to_num(self.eval(lb, env, mod))), int(to_num(self.eval(ub, env, mod)))) for lb, ub in bounds]
                new = VBArr(bl, (c.v.etype if isinstance(c.v, VBArr) else typ))
                if preserve and isinstance(c.v, VBArr) and c.v.bounds:
                    for key, val in c.v.data.items():
                        if all(lb <= x <= ub for x, (lb, ub) in zip(key, bl)): new.data[key] = val
                c.v = new
            return
        if k == 'assign': return self.assign(st[1], st[2], st[3], env, mod)
        if k == 'call': return self.do_call(st, env, mod)
        if k == 'if':
            for cond, body in st[1]:
                if self.truthy(self.eval(cond, env, mod)): return self.exec_block(body, env)
            if st[2] is not None: self.exec_block(st[2], env)
            return
        if k == 'for':
            c = self.find_var(st[1], env, mod)
            if c is None: raise VBError(0, 'For variable not declared: %s' % st[1])
            a = to_num(self.eval(st[2], env, mod)); b = to_num(self.eval(st[3], env, mod)); step = to_num(self.eval(st[4], env, mod)) if st[4] else 1
            v = a
            try:
                while (v <= b) if step > 0 else (v >= b):
                    c.v = coerce(v, c.t); self.exec_block(st[5], env); v = c.v + step if False else v + step
                c.v = coerce(v, c.t)
            except ExitSig as e:
                if e.kind != 'for': raise
            return
        if k == 'foreach':
            c = self.find_var(st[1], env, mod)
            if c is None: raise VBError(0, 'For Each variable not declared: %s' % st[1])
            coll = self.eval(st[2], env, mod)
            if isinstance(coll, VBArr): seq = list(coll.values()) if coll.bounds and coll.bounds[0][1] >= coll.bounds[0][0] else []
            elif isinstance(coll, VBColl): seq = list(coll.items)
            elif isinstance(coll, VBDict): seq = list(coll.d.keys())
            elif hasattr(coll, 'iter_items'): seq = list(coll.iter_items())
            else: raise VBError(438, 'For Each not supported on %r' % (coll,))
            try:
                for item in seq:
                    c.v = item; self.exec_block(st[3], env)
            except ExitSig as e:
                if e.kind != 'for': raise
            return
        if k == 'do':
            try:
                guard = 0
                while True:
                    guard += 1
                    if guard > 10_000_000: raise VBError(0, 'runaway Do loop')
                    if st[1] == 'while' and not self.truthy(self.eval(st[2], env, mod)): break
                    if st[1] == 'until' and self.truthy(self.eval(st[2], env, mod)): break
                    self.exec_block(st[3], env)
            except ExitSig as e:
                if e.kind != 'do': raise
            return
        if k == 'select':
            v = self.eval(st[1], env, mod)
            for tests, body in st[2]:
                hit = tests == 'else'
                if not hit:
                    for t in tests:
                        if t[0] == 'eq': hit = self.cmp('=', v, self.eval(t[1], env, mod))
                        elif t[0] == 'range': hit = self.cmp('>=', v, self.eval(t[1], env, mod)) and self.cmp('<=', v, self.eval(t[2], env, mod))
                        else: hit = self.cmp(t[1], v, self.eval(t[2], env, mod))
                        if hit: break
                if hit: return self.exec_block(body, env)
            return
        if k == 'with':
            obj = self.eval(st[1], env, mod); env.withs.append(obj)
            try: self.exec_block(st[2], env)
            finally: env.withs.pop()
            return
        if k == 'exit': raise ExitSig(st[1])
        if k == 'onerror':
            if st[1] == 'next': env.on_error = 'next'
            elif st[1] == 'off': env.on_error = None
            else: env.on_error = ('goto', st[2].lower())
            if st[1] != 'goto': env.in_handler = False
            return
        if k == 'goto': raise GotoSig(st[1])
        if k == 'resume':
            env.in_handler = False; self.err.num = 0; self.err.desc = ''
            raise GotoSig(st[1])
        raise NotImplementedError(k)

    def truthy(self, v):
        if isinstance(v, bool): return v
        return bool(to_num(v))

    # ---- calls & assignment
    def eval_args(self, args, env, mod):
        out = []
        for name, ex in args:
            out.append(MISSING if ex is None else self.eval(ex, env, mod))
        return out

    def do_call(self, st, env, mod):
        target, args = st[1], st[2]
        if target[0] == 'id' and not args and self.find_var(target[1], env, mod) is None:
            return self.call_named(target[1], [], [], env, mod)
        if target[0] == 'id':
            return self.call_named(target[1], self.eval_args(args, env, mod), args, env, mod)
        if target[0] == 'member':
            obj = self.eval_obj(target[1], env, mod)
            return self.member(obj, target[2], self.eval_args(args, env, mod), kwargs=args)
        # explicit parens: expression statement
        return self.eval(target, env, mod)

    def call_named(self, name, argvals, argexprs, env, mod):
        n = name.lower()
        p = self.find_proc(name, mod)
        if p is not None: return self.call_proc(p, argvals, (env, mod), argexprs)
        if n in self.builtins: return self.builtins[n](*argvals)
        raise VBError(35, 'Sub or Function not defined: %s' % name)

    def eval_obj(self, ex, env, mod): return self.eval(ex, env, mod)

    def member(self, obj, name, args, kwargs=None):
        if obj is NOTHING or obj is None: raise VBError(91, 'Object variable not set (member %s)' % name)
        if isinstance(obj, VBArr): raise VBError(438, 'member on array')
        if not isinstance(obj, VBObj): raise VBError(438, 'member %s on non-object %r' % (name, obj))
        if kwargs is not None and any(k[0] for k in kwargs) and hasattr(obj, 'vb_get_named'):
            return obj.vb_get_named(name, args, [k[0] for k in kwargs])
        return obj.vb_get(name, args)

    def assign(self, target, value_expr, is_set, env, mod):
        val = self.eval(value_expr, env, mod)
        if target[0] == 'id':
            c = self.find_var(target[1], env, mod)
            if c is None: raise VBError(0, 'Variable not defined: %s' % target[1])
            if is_set: c.v = val
            else:
                if isinstance(val, VBArr): c.v = val.copy()
                else: c.v = coerce(val, c.t) if c.t != 'array' else val
            return
        if target[0] == 'idx':
            base = target[1]; args = [self.eval(a, env, mod) for _, a in target[2]]
            if base[0] == 'id':
                c = self.find_var(base[1], env, mod)
                if c is not None:
                    cur = c.v
                    if isinstance(cur, VBArr): return cur.set([int(a) for a in args], val)
                    if isinstance(cur, VBObj): return cur.vb_set('item', args, val)
                    raise VBError(13, 'cannot index %r' % (cur,))
                # function-name assignment with args? not supported
                raise VBError(0, 'bad indexed assignment %s' % base[1])
            if base[0] == 'member':
                obj = self.eval(base[1], env, mod)
                return obj.vb_set(base[2], args, val)
        if target[0] == 'member':
            obj = self.eval(target[1], env, mod)
            if obj is NOTHING or obj is None: raise VBError(91, 'Object variable not set (set %s)' % target[2])
            return obj.vb_set(target[2], [], val)
        raise NotImplementedError('assign to %r' % (target,))

    # ---- expressions
    def eval(self, ex, env, mod):
        k = ex[0]
        if k == 'lit': return ex[1]
        if k == 'paren': return self.eval(ex[1], env, mod)
        if k == 'id': return self.eval_id(ex[1], env, mod)
        if k == 'with':
            if not env.withs: raise VBError(0, 'With object missing')
            return env.withs[-1]
        if k == 'member':
            base = ex[1]
            obj = env.withs[-1] if base[0] == 'with' else self.eval(base, env, mod)
            return self.member(obj, ex[2], [])
        if k == 'idx': return self.eval_idx(ex, env, mod)
        if k == 'new':
            tn = ex[1].lower()
            if tn == 'collection': return VBColl()
            raise VBError(0, 'New %s unsupported' % tn)
        if k == 'un':
            v = self.eval(ex[2], env, mod)
            if ex[1] == '-': return -to_num(v)
            if isinstance(v, bool): return not v
            return ~int(to_num(v))
        if k == 'bin': return self.binop(ex, env, mod)
        raise NotImplementedError(k)

    def eval_id(self, name, env, mod):
        c = self.find_var(name, env, mod)
        if c is not None: return c.v
        p = self.find_proc(name, mod)
        if p is not None: return self.call_proc(p, [], (env, mod), [])
        n = name.lower()
        if n in self.builtins: return self.builtins[n]()
        if n in self.mock_consts: return self.mock_consts[n]
        if n in self.globals: return self.globals[n]
        raise VBError(0, 'Undefined identifier: %s' % name)

    def eval_idx(self, ex, env, mod):
        target, args = ex[1], ex[2]
        if target[0] == 'id':
            c = self.find_var(target[1], env, mod)
            argvals = self.eval_args(args, env, mod)
            if c is not None:
                cur = c.v
                if isinstance(cur, VBArr):
                    if cur.bounds is None: raise VBError(9, 'Subscript out of range (array not dimensioned: %s)' % target[1])
                    return cur.get([int(to_num(a)) for a in argvals])
                if isinstance(cur, VBObj): return cur.vb_get('item', argvals)
                raise VBError(13, 'cannot index %s=%r' % (target[1], cur))
            return self.call_named(target[1], argvals, args, env, mod)
        if target[0] == 'member':
            base = target[1]
            obj = env.withs[-1] if base[0] == 'with' else self.eval(base, env, mod)
            return self.member(obj, target[2], self.eval_args(args, env, mod), kwargs=args)
        # chained index e.g. f(x)(y)
        v = self.eval(target, env, mod); argvals = self.eval_args(args, env, mod)
        if isinstance(v, VBArr): return v.get([int(to_num(a)) for a in argvals])
        if isinstance(v, VBObj): return v.vb_get('item', argvals)
        raise VBError(13, 'cannot index %r' % (v,))

    def cmp(self, op, a, b):
        if isinstance(a, VBObj) or isinstance(b, VBObj) or a is NOTHING or b is NOTHING:
            if op == '=': return a is b
            if op == '<>': return a is not b
            raise VBError(13, 'compare objects')
        if isinstance(a, str) and isinstance(b, str): x, y = a, b
        elif isinstance(a, str) and (b is None): x, y = a, ''
        elif isinstance(b, str) and (a is None): x, y = '', b
        elif isinstance(a, str) or isinstance(b, str):
            try: x, y = to_num(a), to_num(b)
            except VBError: x, y = to_str(a), to_str(b)
        else: x, y = to_num(a), to_num(b)
        return {'=': x == y, '<>': x != y, '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y}[op]

    def binop(self, ex, env, mod):
        op = ex[1]
        if op in ('and', 'or'):
            a = self.eval(ex[2], env, mod); b = self.eval(ex[3], env, mod)
            if isinstance(a, bool) and isinstance(b, bool): return (a and b) if op == 'and' else (a or b)
            ai, bi = int(to_num(a)), int(to_num(b)); return (ai & bi) if op == 'and' else (ai | bi)
        a = self.eval(ex[2], env, mod); b = self.eval(ex[3], env, mod)
        if op == '&': return to_str(a) + to_str(b)
        if op in ('=', '<>', '<', '>', '<=', '>='): return self.cmp(op, a, b)
        if op == 'is': return a is b
        if op == '+':
            if isinstance(a, str) and isinstance(b, str): return a + b
            return to_num(a) + to_num(b)
        if op == '-': return to_num(a) - to_num(b)
        if op == '*': return to_num(a) * to_num(b)
        if op == '/':
            d = to_num(b)
            if d == 0: raise VBError(11, 'Division by zero')
            return to_num(a) / d
        if op == '\\':
            d = int(round(to_num(b)))
            if d == 0: raise VBError(11, 'Division by zero')
            return int(int(round(to_num(a))) / d) if False else (abs(int(round(to_num(a)))) // abs(d)) * (1 if (int(round(to_num(a))) >= 0) == (d > 0) else -1)
        if op == 'mod':
            d = int(round(to_num(b)))
            if d == 0: raise VBError(11, 'Division by zero')
            n = int(round(to_num(a))); return int(math.fmod(n, d))
        if op == '^': return to_num(a) ** to_num(b)
        if op == 'xor': return bool(to_num(a)) != bool(to_num(b))
        raise NotImplementedError(op)

    # ---- entry
    def run(self, modname, procname, *args):
        p = self.mods[modname.lower()].procs[procname.lower()]
        return self.call_proc(p, list(args))

class _Missing: pass
MISSING = _Missing()

# ------------------------------------------------------------------ builtins
EXCEL_EPOCH = datetime.datetime(1899, 12, 30)
def serial_to_dt(s): return EXCEL_EPOCH + datetime.timedelta(days=float(s))
def dt_to_serial(d): return (d - EXCEL_EPOCH).total_seconds() / 86400.0

def vb_format(v, fmt):
    f = to_str(fmt)
    if f.endswith('%') and set(f[:-1]) <= {'0', '.', '#'}:
        return '%d%%' % round(float(to_num(v)) * 100)
    d = serial_to_dt(to_num(v))
    out = f
    out = out.replace('yyyy', '%04d' % d.year).replace('mm', '\x01').replace('dd', '%02d' % d.day).replace('hh', '%02d' % d.hour).replace('nn', '%02d' % d.minute)
    # m/d patterns
    if '\x01' in out:
        # first 'mm' after hh: is minutes only when written nn here, so mm = month
        out = out.replace('\x01', '%02d' % d.month)
    out = re.sub(r'(?<![\d%])m(?![\d])', str(d.month), out)
    out = re.sub(r'(?<![\d%])d(?![\d])', str(d.day), out)
    return out

def make_builtins(I):
    B = {}
    def reg(*names):
        def deco(f):
            for n in names: B[n] = f
            return f
        return deco
    def s(v): return to_str(v)
    @reg('len')
    def _len(x): return len(s(x))
    @reg('left', 'left$')
    def _left(x, n): return s(x)[:int(to_num(n))]
    @reg('right', 'right$')
    def _right(x, n):
        n = int(to_num(n)); x = s(x); return x[-n:] if n > 0 else ''
    @reg('mid', 'mid$')
    def _mid(x, st, ln=None):
        x = s(x); st = int(to_num(st))
        if st < 1: raise VBError(5, 'Invalid procedure call')
        return x[st - 1:] if ln is None or ln is MISSING else x[st - 1:st - 1 + int(to_num(ln))]
    @reg('trim', 'trim$')
    def _trim(x): return s(x).strip(' ')
    @reg('ltrim', 'ltrim$')
    def _ltrim(x): return s(x).lstrip(' ')
    @reg('rtrim', 'rtrim$')
    def _rtrim(x): return s(x).rstrip(' ')
    @reg('ucase', 'ucase$')
    def _ucase(x): return s(x).upper()
    @reg('lcase', 'lcase$')
    def _lcase(x): return s(x).lower()
    @reg('instr')
    def _instr(*a):
        a = list(a)
        if len(a) >= 3 and isinstance(a[0], (int, float)) and not isinstance(a[0], bool):
            st = int(a[0]); h, n = s(a[1]), s(a[2]); cmpm = a[3] if len(a) > 3 else 0
        else: st = 1; h, n = s(a[0]), s(a[1]); cmpm = a[2] if len(a) > 2 else 0
        if cmpm == 1: h, n = h.lower(), n.lower()
        i = h.find(n, st - 1); return i + 1 if i >= 0 else 0
    @reg('instrrev')
    def _instrrev(h, n, *a):
        i = s(h).rfind(s(n)); return i + 1 if i >= 0 else 0
    @reg('replace')
    def _replace(x, f, r, *a):
        cmpm = a[2] if len(a) > 2 else 0
        if cmpm == 1: return re.sub(re.escape(s(f)), lambda m: s(r), s(x), flags=re.I)
        return s(x).replace(s(f), s(r))
    @reg('split')
    def _split(x, d=' ', *a):
        parts = s(x).split(s(d)) if s(x) != '' else ['']
        arr = VBArr([(0, len(parts) - 1)], 'string')
        for i, p in enumerate(parts): arr.data[(i,)] = p
        return arr
    @reg('join')
    def _join(a, d=' '): return s(d).join(s(v) for v in a.values())
    @reg('cstr')
    def _cstr(x): return s(x)
    @reg('clng', 'cint')
    def _clng(x):
        return vb_round(to_num(x))
    @reg('cdbl')
    def _cdbl(x): return float(to_num(x))
    @reg('cbool')
    def _cbool(x): return bool(to_num(x)) if not isinstance(x, str) else x.lower() == 'true'
    @reg('cdate')
    def _cdate(x): return float(to_num(x))
    @reg('val')
    def _val(x):
        m = re.match(r'^\s*[-+]?(\d+\.?\d*|\.\d+)', s(x))
        if not m: return 0.0
        f = float(m.group(0)); return f
    @reg('int')
    def _int(x): return math.floor(to_num(x))
    @reg('abs')
    def _abs(x): return abs(to_num(x))
    @reg('round')
    def _round(x, n=0): return round(to_num(x), int(n))
    @reg('hex', 'hex$')
    def _hex(x): return '%X' % int(to_num(x))
    @reg('chr', 'chr$', 'chrw', 'chrw$')
    def _chr(x): return chr(int(to_num(x)) % 65536)
    @reg('asc', 'ascw')
    def _asc(x):
        c = ord(s(x)[0]); return c if c < 32768 else c - 65536
    @reg('string$', 'string')
    def _string(n, c): return (c if isinstance(c, str) else chr(int(c)))[0] * int(to_num(n))
    @reg('space', 'space$')
    def _space(n): return ' ' * int(to_num(n))
    @reg('iif')
    def _iif(c, a, b): return a if I.truthy(c) else b
    @reg('choose')
    def _choose(i, *a): return a[int(to_num(i)) - 1]
    @reg('array')
    def _array(*a):
        arr = VBArr([(0, len(a) - 1)]); 
        for i, v in enumerate(a): arr.data[(i,)] = v
        return arr
    @reg('ubound')
    def _ubound(a, d=1):
        if not isinstance(a, VBArr) or a.bounds is None: raise VBError(9, 'Subscript out of range (UBound)')
        return a.bounds[int(d) - 1][1]
    @reg('lbound')
    def _lbound(a, d=1):
        if not isinstance(a, VBArr) or a.bounds is None: raise VBError(9, 'Subscript out of range (LBound)')
        return a.bounds[int(d) - 1][0]
    @reg('isnumeric')
    def _isnum(x):
        if isinstance(x, bool): return True
        if isinstance(x, (int, float)): return True
        return isinstance(x, str) and is_num_str(x)
    @reg('isdate')
    def _isdate(x):
        return isinstance(x, VBDate)
    @reg('isempty')
    def _isempty(x): return x is None
    @reg('isnull')
    def _isnull(x): return False
    @reg('iserror')
    def _iserror(x): return isinstance(x, VBErrVal)
    @reg('isobject')
    def _isobject(x): return isinstance(x, VBObj) or x is NOTHING
    @reg('now')
    def _now(): return dt_to_serial(datetime.datetime(2026, 12, 2, 10, 15))
    @reg('date')
    def _date(): return float(int(dt_to_serial(datetime.datetime(2026, 12, 2))))
    @reg('dateserial')
    def _ds(y, m, d):
        y, m, d = int(to_num(y)), int(to_num(m)), int(to_num(d))
        y += (m - 1) // 12; m = (m - 1) % 12 + 1
        return float(int(dt_to_serial(datetime.datetime(y, m, 1) + datetime.timedelta(days=d - 1))))
    @reg('year')
    def _year(x): return serial_to_dt(to_num(x)).year
    @reg('month')
    def _month(x): return serial_to_dt(to_num(x)).month
    @reg('day')
    def _day(x): return serial_to_dt(to_num(x)).day
    @reg('format')
    def _format(v, f): return vb_format(v, f)
    @reg('rgb')
    def _rgb(r, g, b): return int(to_num(r)) + int(to_num(g)) * 256 + int(to_num(b)) * 65536
    @reg('strcomp')
    def _strcomp(a, b, m=0):
        a, b = s(a), s(b)
        if m == 1: a, b = a.lower(), b.lower()
        return (a > b) - (a < b)
    @reg('msgbox')
    def _msgbox(text, buttons=0, title=''):
        I.msgbox_log.append((s(text), buttons, s(title)))
        if I.msgbox_answers: return I.msgbox_answers.pop(0)
        return 1
    @reg('createobject')
    def _co(name):
        n = s(name).lower()
        if n == 'scripting.dictionary': return VBDict()
        if n == 'scripting.filesystemobject': return I.make_fso()
        raise VBError(429, "ActiveX component can't create object: %s" % n)
    @reg('doevents')
    def _doevents(): return 0
    return B

class VBDate(float): pass
class VBErrVal: pass

# constants
CONSTS = dict(vblf='\n', vbcr='\r', vbcrlf='\r\n', vbtextcompare=1, vbbinarycompare=0, vbyes=6, vbno=7, vbcancel=2, vbok=1,
              vbyesnocancel=3, vbyesno=4, vbquestion=32, vbexclamation=48, vbinformation=64, vbcritical=16, vbdefaultbutton2=256,
              vbred=255, vbwhite=16777215, vbmsgboxrtlreading=1048576, vbmsgboxright=524288)
