"""Mocked Excel / Scripting objects for the VBA interpreter (just what the Weekly_Schedule modules touch)."""
import os, re, datetime, openpyxl, warnings
from openpyxl.utils import get_column_letter, column_index_from_string
from vbi import *
warnings.filterwarnings('ignore')

def col_letters(n): return get_column_letter(n)

def parse_addr(a):
    a = a.replace('$', '')
    m = re.match(r'^([A-Za-z]+)(\d+)?(?::([A-Za-z]+)(\d+)?)?$', a)
    if m:
        c1 = column_index_from_string(m.group(1).upper()); r1 = int(m.group(2)) if m.group(2) else None
        if m.group(3):
            c2 = column_index_from_string(m.group(3).upper()); r2 = int(m.group(4)) if m.group(4) else None
        else: c2, r2 = c1, r1
        if r1 is None: r1, r2 = 1, 1048576
        if r2 is None: r2 = r1
        return r1, c1, r2, c2
    m = re.match(r'^(\d+):(\d+)$', a)
    if m: return int(m.group(1)), 1, int(m.group(2)), 16384
    raise VBError(1004, 'bad address %r' % a)

class Mock(VBObj):
    """permissive object: any property/method works and returns another Mock"""
    def __init__(self, name='mock', store=None): self._n = name; self._s = store if store is not None else {}
    def vb_get(self, name, args):
        k = name.lower()
        if k in self._s and not args: return self._s[k]
        return Mock(self._n + '.' + name)
    def vb_set(self, name, args, value): self._s[name.lower()] = value
    def iter_items(self): return iter([])

class ColorObj(VBObj):
    def __init__(self, sheet, r1, c1, r2, c2, kind): self.sh = sheet; self.b = (r1, c1, r2, c2); self.kind = kind
    def p_color(self): return self.sh.style.get((self.b[0], self.b[1], self.kind), 16777215 if self.kind == 'fill' else 0)
    def s_color(self, v):
        for r in range(self.b[0], min(self.b[2], self.b[0] + 3000) + 1):
            for c in range(self.b[1], min(self.b[3], self.b[1] + 100) + 1): self.sh.style[(r, c, self.kind)] = v
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        return f(*args) if f else Mock('colorobj.' + name)
    def vb_set(self, name, args, value):
        f = getattr(self, 's_' + name.lower(), None)
        if f: return f(*(list(args) + [value]))
        return None

class Range(VBObj):
    def __init__(self, sheet, r1, c1, r2, c2): self.sh = sheet; self.r1, self.c1, self.r2, self.c2 = r1, c1, r2, c2
    # --- values
    def single(self): return self.r1 == self.r2 and self.c1 == self.c2
    def p_value(self, *a):
        if self.single(): return self.sh.get(self.r1, self.c1)
        arr = VBArr([(1, self.r2 - self.r1 + 1), (1, self.c2 - self.c1 + 1)])
        for r in range(self.r1, self.r2 + 1):
            for c in range(self.c1, self.c2 + 1):
                arr.data[(r - self.r1 + 1, c - self.c1 + 1)] = self.sh.get(r, c)
        return arr
    p_value2 = p_value
    def s_value(self, v):
        if isinstance(v, VBArr):
            if len(v.bounds) == 1:
                lb = v.bounds[0][0]; n = v.bounds[0][1] - lb + 1
                for i in range(n):
                    if self.r1 == self.r2: self.sh.put(self.r1, self.c1 + i, v.data.get((lb + i,)))
                    else: self.sh.put(self.r1 + i, self.c1, v.data.get((lb + i,)))
            else:
                (l1, u1), (l2, u2) = v.bounds
                for i in range(l1, u1 + 1):
                    for j in range(l2, u2 + 1): self.sh.put(self.r1 + i - l1, self.c1 + j - l2, v.data.get((i, j)))
        else:
            for r in range(self.r1, min(self.r2, self.r1 + 5000) + 1):
                for c in range(self.c1, min(self.c2, self.c1 + 200) + 1): self.sh.put(r, c, v)
    s_value2 = s_value
    def p_text(self): return to_str(self.sh.get(self.r1, self.c1))
    def p_formula(self): return self.sh.formulas.get((self.r1, self.c1), self.sh.get(self.r1, self.c1))
    def s_formula(self, v): self.sh.put(self.r1, self.c1, v)
    # --- geometry
    def p_row(self): return self.r1
    def p_column(self): return self.c1
    def p_rows(self, *a):
        if a: return Range(self.sh, self.r1 + int(a[0]) - 1, self.c1, self.r1 + int(a[0]) - 1, self.c2)
        return CountObj(self.r2 - self.r1 + 1)
    def p_columns(self, *a):
        if a:
            x = a[0]
            if isinstance(x, str): c1, c2 = parse_addr(x + ':' + x)[1], parse_addr(x + ':' + x)[3]; return Range(self.sh, self.r1, c1, self.r2, c2)
            return Range(self.sh, self.r1, self.c1 + int(x) - 1, self.r2, self.c1 + int(x) - 1)
        return CountObj(self.c2 - self.c1 + 1)
    def p_cells(self, r=None, c=None):
        if r is None: return self
        return Range(self.sh, self.r1 + int(r) - 1, self.c1 + int(c) - 1, self.r1 + int(r) - 1, self.c1 + int(c) - 1)
    def p_item(self, r, c=None): return self.p_cells(r, c if c is not None else 1)
    def p_resize(self, nr=None, nc=None):
        nr = (self.r2 - self.r1 + 1) if nr is None or nr is MISSING else int(nr); nc = (self.c2 - self.c1 + 1) if nc is None or nc is MISSING else int(nc)
        return Range(self.sh, self.r1, self.c1, self.r1 + nr - 1, self.c1 + nc - 1)
    def p_offset(self, dr=0, dc=0): return Range(self.sh, self.r1 + int(dr), self.c1 + int(dc), self.r2 + int(dr), self.c2 + int(dc))
    def p_end(self, d):
        if d == -4162:
            r = self.r1
            while r > 1 and self.sh.get(r, self.c1) in (None, ''): r -= 1
            return Range(self.sh, r, self.c1, r, self.c1)
        raise VBError(1004, 'End direction %r unsupported' % d)
    def p_address(self, *a): return '%s%d:%s%d' % (col_letters(self.c1), self.r1, col_letters(self.c2), self.r2)
    # --- actions
    def p_clear(self): self._clear(True)
    def p_clearcontents(self): self._clear(False)
    def _clear(self, style):
        for (r, c) in list(self.sh.cells):
            if self.r1 <= r <= self.r2 and self.c1 <= c <= self.c2: del self.sh.cells[(r, c)]
        self.sh.merged = [m for m in self.sh.merged if not (self.r1 <= m[0] <= self.r2 and self.c1 <= m[1] <= self.c2)] if style else self.sh.merged
    def p_clearcomments(self): return None
    def p_merge(self, *a): self.sh.merged.append((self.r1, self.c1, self.r2, self.c2))
    def p_unmerge(self): return None
    def p_copy(self, *a): self.sh.wb.interp_state['copied'] = self
    def p_pastespecial(self, *a): return None
    def p_autofit(self): return None
    def p_borderaround(self, *a): return None
    def p_select(self): return None
    def p_activate(self): return None
    def p_addcomment(self, *a): return Mock('comment')
    def p_autofilter(self, *a): self.sh.autofilter = True
    def p_delete(self, *a): return None
    def p_interior(self): return ColorObj(self.sh, self.r1, self.c1, self.r2, self.c2, 'fill')
    def p_font(self): return FontObj(self)
    def p_comment(self): return Mock('comment')
    def p_borders(self, *a): return Mock('borders')
    def p_validation(self): return Mock('validation')
    def p_formatconditions(self): return Mock('fc')
    def p_hyperlinks(self): return Mock('hl')
    def p_numberformat(self): return 'General'
    def vb_set(self, name, args, value):
        f = getattr(self, 's_' + name.lower(), None)
        if f: return f(*(list(args) + [value]))
        self.sh.props[(name.lower(), self.r1, self.c1)] = value
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        if f: return f(*args)
        return Mock('range.' + name)
    def iter_items(self):
        for r in range(self.r1, self.r2 + 1):
            for c in range(self.c1, self.c2 + 1): yield Range(self.sh, r, c, r, c)

class FontObj(VBObj):
    def __init__(self, rng): self.r = rng
    def vb_get(self, name, args): return self.r.sh.props.get(('font.' + name.lower(), self.r.r1, self.r.c1), 0)
    def vb_set(self, name, args, value): self.r.sh.props[('font.' + name.lower(), self.r.r1, self.r.c1)] = value

class CountObj(VBObj):
    def __init__(self, n): self.n = n
    def p_count(self): return self.n

class Sheet(VBObj):
    def __init__(self, wb, name):
        self.wb = wb; self._name = name; self.cells = {}; self.formulas = {}; self.style = {}; self.props = {}; self.merged = []
        self.tables = []; self.autofilter = False; self.dims = None; self.deleted = False
    def get(self, r, c):
        v = self.cells.get((r, c)); return v
    def put(self, r, c, v):
        if v is None: self.cells.pop((r, c), None)
        else:
            if isinstance(v, VBArr): raise VBError(13, 'array into cell')
            self.cells[(r, c)] = v
    def p_name(self): return self._name
    def s_name(self, v):
        if any(s._name.lower() == to_str(v).lower() and s is not self for s in self.wb.sheets): raise VBError(1004, 'duplicate sheet name %s' % v)
        self._name = to_str(v)
    def p_range(self, a, b=None):
        if isinstance(a, Range):
            r2 = b if isinstance(b, Range) else a
            return Range(self, min(a.r1, r2.r1), min(a.c1, r2.c1), max(a.r2, r2.r2), max(a.c2, r2.c2))
        r1, c1, r2, c2 = parse_addr(to_str(a)); return Range(self, r1, c1, r2, c2)
    def p_cells(self, r=None, c=None):
        if r is None: return Range(self, 1, 1, 1048576, 16384)
        return Range(self, int(r), int(c), int(r), int(c))
    def p_rows(self, *a):
        if not a: return CountObj(1048576)
        x = a[0]
        if isinstance(x, str): r1, c1, r2, c2 = parse_addr(x); return Range(self, r1, 1, r2, 16384)
        return Range(self, int(x), 1, int(x), 16384)
    def p_columns(self, *a):
        if not a: return CountObj(16384)
        r1, c1, r2, c2 = parse_addr(to_str(a[0]) if ':' in to_str(a[0]) else to_str(a[0]) + ':' + to_str(a[0]))
        return Range(self, 1, c1, 1048576, c2)
    def p_usedrange(self):
        if self.dims: return Range(self, *self.dims)
        if not self.cells: return Range(self, 1, 1, 1, 1)
        rs = [k[0] for k in self.cells]; cs = [k[1] for k in self.cells]
        return Range(self, min(rs), min(cs), max(rs), max(cs))
    def p_listobjects(self, *a):
        if a:
            for t in self.tables:
                if t.name.lower() == to_str(a[0]).lower(): return t
            raise VBError(9, 'Subscript out of range (ListObjects %s)' % a[0])
        return ListObjects(self)
    def p_autofiltermode(self): return self.autofilter
    def p_activate(self): self.wb.activate(self)
    def p_delete(self): self.wb.sheets.remove(self); self.deleted = True
    def p_tab(self): return Mock('tab')
    def p_chartobjects(self, *a): return Mock('chartobjects')
    def p_hpagebreaks(self): return Mock('hpb')
    def p_pagesetup(self): return Mock('ps')
    def p_hyperlinks(self): return Mock('hl')
    def s_displayrighttoleft(self, v): self.props['rtl'] = v
    def p_displayrighttoleft(self): return self.props.get('rtl', False)
    def p_move(self, *a): return None
    def p_calculate(self): return None
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        if f: return f(*args)
        return Mock('sheet.' + name)
    def vb_set(self, name, args, value):
        f = getattr(self, 's_' + name.lower(), None)
        if f: return f(*(list(args) + [value]))
        self.props[name.lower()] = value

class ListObjects(VBObj):
    def __init__(self, sh): self.sh = sh
    def p_count(self): return len(self.sh.tables)
    def p_item(self, n): return self.sh.p_listobjects(n)
    def p_add(self, src=1, rng=None, link=None, hdr=1, *a):
        for t in self.sh.tables:
            if t.name == ('Table%d' % (len(self.sh.tables) + 1)): pass
        lo = ListObject(self.sh, 'Table%d' % (len(self.sh.tables) + 1), rng.r1, rng.c1, rng.r2, rng.c2); self.sh.tables.append(lo); return lo

class ListObject(VBObj):
    def __init__(self, sh, name, r1, c1, r2, c2): self.sh = sh; self.name = name; self.r1, self.c1, self.r2, self.c2 = r1, c1, r2, c2
    def p_name(self): return self.name
    def s_name(self, v):
        if any(t.name.lower() == to_str(v).lower() for s in self.sh.wb.sheets for t in s.tables if t is not self): raise VBError(1004, 'duplicate table name')
        self.name = to_str(v)
    def s_tablestyle(self, v): pass
    def p_listrows(self): return ListRows(self)
    def p_databodyrange(self, i=None, j=None):
        n = self.r2 - self.r1
        if n <= 0: return NOTHING
        if i is None: return Range(self.sh, self.r1 + 1, self.c1, self.r2, self.c2)
        i, j = int(i), int(j)
        if i < 1 or i > n or j < 1 or j > self.c2 - self.c1 + 1: raise VBError(9, 'Subscript out of range (DataBodyRange %d,%d)' % (i, j))
        return Range(self.sh, self.r1 + i, self.c1 + j - 1, self.r1 + i, self.c1 + j - 1)
    def p_range(self): return Range(self.sh, self.r1, self.c1, self.r2, self.c2)
    def p_listcolumns(self, k): return ListColumn(self, int(k))
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        if f: return f(*args)
        return Mock('lo.' + name)
    def vb_set(self, name, args, value):
        f = getattr(self, 's_' + name.lower(), None)
        if f: return f(*(list(args) + [value]))

class ListColumn(VBObj):
    def __init__(self, lo, k): self.lo = lo; self.k = k
    def p_databodyrange(self):
        lo = self.lo; c = lo.c1 + self.k - 1
        return Range(lo.sh, lo.r1 + 1, c, lo.r2, c)

class ListRows(VBObj):
    def __init__(self, lo): self.lo = lo
    def p_count(self): return self.lo.r2 - self.lo.r1
    def p_add(self, *a):
        self.lo.r2 += 1
        return ListRow(self.lo, self.lo.r2)

class ListRow(VBObj):
    def __init__(self, lo, r): self.lo = lo; self.r = r
    def p_range(self): return Range(self.lo.sh, self.r, self.lo.c1, self.r, self.lo.c2)

class SheetsColl(VBObj):
    def __init__(self, wb): self.wb = wb
    def p_count(self): return len(self.wb.sheets)
    def p_item(self, k): return self.wb.p_worksheets(k)
    def p_add(self, after=None, *a):
        sh = Sheet(self.wb, 'Sheet%d' % (len(self.wb.sheets) + 1))
        if isinstance(after, Sheet) and after in self.wb.sheets: self.wb.sheets.insert(self.wb.sheets.index(after) + 1, sh)
        else: self.wb.sheets.append(sh)
        self.wb.activate(sh); return sh
    def iter_items(self): return iter(list(self.wb.sheets))

class Workbook(VBObj):
    def __init__(self, interp, name, path, full=None):
        self.I = interp; self._name = name; self._path = path; self.sheets = []; self.full = full or os.path.join(path, name); self.interp_state = {}
        self.active = None
    def activate(self, sh): self.active = sh; self.I.globals['activesheet'] = sh
    def p_name(self): return self._name
    def p_path(self): return self._path
    def p_fullname(self): return self.full
    def p_worksheets(self, *a):
        if not a: return SheetsColl(self)
        k = a[0]
        if isinstance(k, (int, float)) and not isinstance(k, bool):
            if 1 <= int(k) <= len(self.sheets): return self.sheets[int(k) - 1]
            raise VBError(9, 'Subscript out of range (sheet %r)' % k)
        for s in self.sheets:
            if s._name.lower() == to_str(k).lower(): return s
        raise VBError(9, 'Subscript out of range (sheet %r)' % k)
    p_sheets = p_worksheets
    def p_activate(self): self.I.globals['activesheet'] = self.active
    def p_close(self, *a):
        if self in self.I.app.workbooks: self.I.app.workbooks.remove(self)
    def vb_get(self, name, args):
        f = getattr(self, 'p_' + name.lower(), None)
        if f: return f(*args)
        return Mock('wb.' + name)

class WorkbooksColl(VBObj):
    def __init__(self, app): self.app = app
    def p_count(self): return len(self.app.workbooks)
    def iter_items(self): return iter(list(self.app.workbooks))
    def p_item(self, k): return self.app.workbooks[int(k) - 1]
    def p_open(self, path, *a):
        path = to_str(path)
        if not os.path.exists(path): raise VBError(1004, "'%s' could not be found" % path)
        wb = load_xlsx(self.app.I, path); self.app.workbooks.append(wb); self.app.I.globals['activesheet'] = wb.active; return wb

class Application(VBObj):
    def __init__(self, I):
        self.I = I; self.workbooks = []; self.props = {'screenupdating': True, 'statusbar': False, 'displayalerts': True, 'cutcopymode': False}
        self.runlog = []
    def p_workbooks(self): return WorkbooksColl(self)
    def p_pathseparator(self): return os.sep
    def p_run(self, name, *args):
        n = to_str(name).lower(); self.runlog.append(n)
        for m in self.I.mods.values():
            p = m.procs.get(n)
            if p is not None: return self.I.call_proc(p, list(args))
        raise VBError(1004, "Cannot run the macro '%s'. The macro may not be available in this workbook" % name)
    def p_activesheet(self): return self.I.globals.get('activesheet')
    def vb_get(self, name, args):
        k = name.lower()
        f = getattr(self, 'p_' + k, None)
        if f: return f(*args)
        if k in self.props: return self.props[k]
        return Mock('app.' + name)
    def vb_set(self, name, args, value): self.props[name.lower()] = value

class FSOFile(VBObj):
    def __init__(self, path): self.path = path
    def p_name(self): return os.path.basename(self.path)
    def p_path(self): return self.path
    def p_datelastmodified(self): return dt_to_serial(datetime.datetime.fromtimestamp(os.path.getmtime(self.path)))
class FSOFiles(VBObj):
    def __init__(self, paths): self.paths = paths
    def iter_items(self): return iter([FSOFile(p) for p in self.paths])
    def p_count(self): return len(self.paths)
class FSOFolder(VBObj):
    def __init__(self, path): self.path = path
    def p_files(self):
        if not os.path.isdir(self.path): raise VBError(76, 'Path not found')
        return FSOFiles(sorted(os.path.join(self.path, f) for f in os.listdir(self.path) if os.path.isfile(os.path.join(self.path, f))))
class TextStream(VBObj):
    def __init__(self, path): self.f = open(path, 'w', encoding='latin-1', newline='')
    def p_write(self, s): self.f.write(to_str(s))
    def p_close(self): self.f.close()
class FSO(VBObj):
    def p_getfolder(self, p): return FSOFolder(to_str(p))
    def p_getextensionname(self, n): return os.path.splitext(to_str(n))[1].lstrip('.')
    def p_createtextfile(self, path, over=True, uni=False): return TextStream(to_str(path))

# ---------------------------------------------------------------- loaders
def theme_color(idx):
    pal = [0xE8C59E, 0xB1A0C7, 0x8FB4F4, 0x9ED19A, 0xFFD966, 0xC3B3E6, 0xA5A5F8, 0xC8D7A8]
    return pal[(idx or 0) % len(pal)]

def fill_long(cell):
    f = cell.fill
    try:
        if f is None or f.fill_type is None: return 16777215
        c = f.fgColor
        if c.type == 'rgb' and isinstance(c.rgb, str) and len(c.rgb) == 8:
            r, g, b = int(c.rgb[2:4], 16), int(c.rgb[4:6], 16), int(c.rgb[6:8], 16); return r + g * 256 + b * 65536
        if c.type == 'theme': return theme_color(c.theme)
    except Exception: pass
    return 16777215

def load_xlsx(I, path):
    wbv = openpyxl.load_workbook(path, data_only=True)
    wb = Workbook(I, os.path.basename(path), os.path.dirname(path), path)
    for ws in wbv.worksheets:
        sh = Sheet(wb, ws.title)
        for row in ws.iter_rows():
            for c in row:
                if c.value is not None: sh.cells[(c.row, c.column)] = c.value if not isinstance(c.value, int) or isinstance(c.value, bool) else c.value
        try:
            mn_c, mn_r, mx_c, mx_r = ws.min_column, ws.min_row, ws.max_column, ws.max_row
            sh.dims = (mn_r, mn_c, mx_r, mx_c)
        except Exception: pass
        wb.sheets.append(sh)
    wb.active = wb.sheets[0]
    return wb

def load_master(I, path, workdir, sheets=('Settings', 'Weekly_Schedule')):
    wbv = openpyxl.load_workbook(path, data_only=True)
    wbf = openpyxl.load_workbook(path)
    wb = Workbook(I, os.path.basename(path), workdir, os.path.join(workdir, os.path.basename(path)))
    for name in sheets:
        wsv = wbv[name]; wsf = wbf[name]
        sh = Sheet(wb, name)
        for row in wsv.iter_rows():
            for c in row:
                if c.value is not None: sh.cells[(c.row, c.column)] = c.value
        for row in wsf.iter_rows():
            for c in row:
                if isinstance(c.value, str) and c.value.startswith('='): sh.formulas[(c.row, c.column)] = c.value
                sh.style[(c.row, c.column, 'fill')] = fill_long(c)
        for tname in list(wsf.tables.keys()):
            t = wsf.tables[tname]
            m = re.match(r'^([A-Z]+)(\d+):([A-Z]+)(\d+)$', t.ref)
            c1, r1, c2, r2 = column_index_from_string(m.group(1)), int(m.group(2)), column_index_from_string(m.group(3)), int(m.group(4))
            base = re.sub(r'\d+$', '', tname)
            if tname in ('TeachersTable', 'ColorRulesTable', 'DaysFormatTable', 'Class_Data', 'Manual_Schedule'):
                sh.tables.append(ListObject(sh, tname, r1, c1, r2, c2))
        wb.sheets.append(sh)
    wb.active = wb.sheets[-1]
    return wb

def install(I, workdir, master_path):
    I.app = Application(I)
    I.globals['application'] = I.app
    I.globals['err'] = I.err
    I.mock_consts.update(CONSTS)
    I.mock_consts.update(dict(xlcenter=-4108, xlleft=-4131, xlright=-4152, xltop=-4160, xlcontinuous=1, xlmedium=-4138, xlthick=4, xlnone=-4142,
                              xlpasteformats=-4122, xlltr=-5003, xlsrcrange=1, xlyes=1, xlvalidatelist=3, xlvalidalertstop=1, xlvalidalertwarning=2, xlbetween=1,
                              xlup=-4162))
    I.make_fso = lambda: FSO()
    wb = load_master(I, master_path, workdir)
    I.app.workbooks.append(wb)
    I.globals['thisworkbook'] = wb
    I.globals['activesheet'] = wb.p_worksheets('Weekly_Schedule')
    I.globals['activewindow'] = Mock('activewindow')
    I.globals['workbooks'] = WorkbooksColl(I.app)
    return wb
