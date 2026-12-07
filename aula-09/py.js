/* Mini-Python das aulas (operadores, if, laços, listas, funções, arquivos) */
(() => {
  /* ===== Mini-Python com operadores: valores {t, v} ===== */
  const V = (t, v) => ({ t, v });
  const isNum = x => x.t === "int" || x.t === "float" || x.t === "bool";
  const rep = x => x.t === "func" ? `<function ${x.v.nome} at 0x7f3a2c1d4e00>` : x.t === "file" ? `<_io.TextIOWrapper name='${x.v.nome}' mode='${x.v.modo}' encoding='UTF-8'>` : x.t === "list" ? "[" + x.v.map(reprQ).join(", ") + "]" : x.t === "range" ? x.txt : x.t === "str" ? x.v : x.t === "bool" ? (x.v ? "True" : "False") : x.t === "float" ? (!isFinite(x.v) ? (x.v > 0 ? "inf" : "-inf") : Number.isInteger(x.v) && Math.abs(x.v) < 1e16 ? x.v.toFixed(1) : String(x.v)) : x.t === "type" ? `<class '${x.v}'>` : x.t === "none" ? "None" : String(x.v);
  function reprQ(x) { return x.t === "str" ? `'${x.v}'` : rep(x); }
  const verdade = x => x.t === "list" ? x.v.length > 0 : x.t === "str" ? x.v !== "" : x.t === "none" ? false : !!+x.v;
  function paraInt(x) {
    if (x.t === "int") return x; if (x.t === "float") return V("int", Math.trunc(x.v)); if (x.t === "bool") return V("int", x.v ? 1 : 0);
    const s = x.v.trim(); if (/^[-+]?\d+$/.test(s)) return V("int", parseInt(s, 10));
    throw new Error(`ValueError: invalid literal for int() with base 10: '${x.v}'`);
  }
  function paraFloat(x) {
    if (x.t === "float") return x; if (x.t === "int") return V("float", x.v); if (x.t === "bool") return V("float", x.v ? 1 : 0);
    const s = x.v.trim(); if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return V("float", parseFloat(s));
    throw new Error(`ValueError: could not convert string to float: '${x.v}'`);
  }
  const tnome = x => x.t === "none" ? "NoneType" : x.t;
  function bin(o, a, b) {
    const sem = () => new Error(`TypeError: unsupported operand type(s) for ${o}: '${tnome(a)}' and '${tnome(b)}'`);
    if (o === "+") {
      if (a.t === "str" && b.t === "str") return V("str", a.v + b.v);
      if (a.t === "str") throw new Error(`TypeError: can only concatenate str (not "${tnome(b)}") to str`);
    }
    if (o === "+" && a.t === "list") { if (b.t !== "list") throw new Error(`TypeError: can only concatenate list (not "${tnome(b)}") to list`); return V("list", [...a.v, ...b.v]); }
    if (o === "*" && (a.t === "list" || b.t === "list")) { const [l, k] = a.t === "list" ? [a, b] : [b, a]; if (k.t !== "int") throw new Error(`TypeError: can't multiply sequence by non-int of type '${tnome(k)}'`); const out = []; for (let i = 0; i < k.v; i++) out.push(...l.v); return V("list", out); }
    if (o === "*") {
      if (a.t === "str" && (b.t === "int" || b.t === "bool")) return V("str", a.v.repeat(Math.max(0, +b.v)));
      if (b.t === "str" && (a.t === "int" || a.t === "bool")) return V("str", b.v.repeat(Math.max(0, +a.v)));
      if (a.t === "str" || b.t === "str") { const o2 = a.t === "str" ? b : a; if (isNum(o2)) throw new Error(`TypeError: can't multiply sequence by non-int of type '${o2.t}'`); }
    }
    if (!isNum(a) || !isNum(b)) throw sem();
    const x = +a.v, y = +b.v, fl = a.t === "float" || b.t === "float", T = fl ? "float" : "int";
    switch (o) {
      case "+": return V(T, x + y);
      case "-": return V(T, x - y);
      case "*": return V(T, x * y);
      case "/": if (y === 0) throw new Error(fl ? "ZeroDivisionError: float division by zero" : "ZeroDivisionError: division by zero"); return V("float", x / y);
      case "//": if (y === 0) throw new Error(fl ? "ZeroDivisionError: float floor division by zero" : "ZeroDivisionError: integer division or modulo by zero"); return V(T, Math.floor(x / y));
      case "%": if (y === 0) throw new Error(fl ? "ZeroDivisionError: float modulo" : "ZeroDivisionError: integer modulo by zero"); return V(T, x - y * Math.floor(x / y));
      case "**": if (!fl && y >= 0) return V("int", Math.pow(x, y)); if (x === 0 && y < 0) throw new Error("ZeroDivisionError: 0.0 cannot be raised to a negative power"); return V("float", Math.pow(x, y));
    }
  }
  function cmp(o, a, b) {
    if (o === "==" || o === "!=") {
      let eq = isNum(a) && isNum(b) ? +a.v === +b.v : a.t === "list" && b.t === "list" ? rep(a) === rep(b) : a.t === b.t ? a.v === b.v : false;
      return o === "==" ? eq : !eq;
    }
    if (o === "in" || o === "not in") {
      let r; if (b.t === "list") r = b.v.some(x => cmp("==", x, a)); else if (b.t === "str") { if (a.t !== "str") throw new Error(`TypeError: 'in <string>' requires string as left operand, not ${tnome(a)}`); r = b.v.includes(a.v); } else if (b.t === "range") r = isNum(a) && b.v.includes(+a.v); else throw new Error(`TypeError: argument of type '${tnome(b)}' is not iterable`);
      return o === "in" ? r : !r;
    }
    let x, y;
    if (isNum(a) && isNum(b)) { x = +a.v; y = +b.v; } else if (a.t === "str" && b.t === "str") { x = a.v; y = b.v; }
    else throw new Error(`TypeError: '${o}' not supported between instances of '${tnome(a)}' and '${tnome(b)}'`);
    return o === "<" ? x < y : o === ">" ? x > y : o === "<=" ? x <= y : x >= y;
  }
  const OPS = ["**=", "//=", "**", "//", "==", "!=", ">=", "<=", "+=", "-=", "*=", "/=", "%=", "+", "-", "*", "/", "%", "<", ">", "(", ")", "[", "]", ".", ",", "="];
  function lexer(s) {
    const T = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === " " || c === "\t") { i++; continue; }
      if (c === "#") break;
      const r = s.slice(i); let m;
      if ((m = r.match(/^([fF]?)(["'])((?:\\.|(?!\2)[^\\])*)\2/))) { T.push({ k: m[1] ? "fstr" : "str", v: m[3].replace(/\\(.)/g, (_, c) => c === "n" ? "\n" : c === "t" ? "\t" : c) }); i += m[0].length; continue; }
      if (/^[fF]?["']/.test(r)) throw new Error("SyntaxError: unterminated string literal");
      if ((m = r.match(/^(\d+\.\d*|\.\d+|\d+)/))) { T.push({ k: "num", v: m[0] }); i += m[0].length; continue; }
      if ((m = r.match(/^[A-Za-z_À-ſ][\wÀ-ſ]*/))) { T.push({ k: ["and", "or", "not", "in", "True", "False", "None"].includes(m[0]) ? "kw" : "name", v: m[0] }); i += m[0].length; continue; }
      const op = OPS.find(o => r.startsWith(o)); if (op) { T.push({ k: "op", v: op }); i += op.length; continue; }
      throw new Error("SyntaxError: invalid syntax");
    }
    return T;
  }
  function parser(T, ini = 0) {
    let p = ini;
    const is = (k, v) => T[p] && T[p].k === k && (v === undefined || T[p].v === v), op = v => is("op", v);
    const falta = () => new Error(p >= T.length ? "SyntaxError: '(' was never closed" : "SyntaxError: invalid syntax");
    function E() { return OR(); }
    function OR() { let a = AND(); while (is("kw", "or")) { p++; a = { n: "or", a, b: AND() }; } return a; }
    function AND() { let a = NOT(); while (is("kw", "and")) { p++; a = { n: "and", a, b: NOT() }; } return a; }
    function NOT() { if (is("kw", "not")) { p++; return { n: "not", a: NOT() }; } return CMP(); }
    function CMP() { const xs = [ARI()], ops = []; while (true) { if (T[p] && T[p].k === "op" && ["==", "!=", "<", ">", "<=", ">="].includes(T[p].v)) ops.push(T[p++].v); else if (is("kw", "in")) { p++; ops.push("in"); } else if (is("kw", "not") && T[p + 1] && T[p + 1].k === "kw" && T[p + 1].v === "in") { p += 2; ops.push("not in"); } else break; xs.push(ARI()); } return ops.length ? { n: "cmp", ops, xs } : xs[0]; }
    function ARI() { let a = TER(); while (op("+") || op("-")) { const o = T[p++].v; a = { n: "bin", o, a, b: TER() }; } return a; }
    function TER() { let a = UN(); while (op("*") || op("/") || op("//") || op("%")) { const o = T[p++].v; a = { n: "bin", o, a, b: UN() }; } return a; }
    function UN() { if (op("-")) { p++; return { n: "neg", a: UN() }; } if (op("+")) { p++; return UN(); } return POW(); }
    function POS() {
      let a = AT();
      while (true) {
        if (op("[")) { p++; const i = E(); if (!op("]")) throw new Error("SyntaxError: '[' was never closed"); p++; a = { n: "idx", a, i }; }
        else if (op(".")) { p++; const m = T[p++]; if (!m || m.k !== "name") throw new Error("SyntaxError: invalid syntax"); if (!op("(")) throw new Error("SyntaxError: invalid syntax"); p++; const args = []; if (!op(")")) { args.push(E()); while (op(",")) { p++; args.push(E()); } } if (!op(")")) throw falta(); p++; a = { n: "meth", a, m: m.v, args }; }
        else return a;
      }
    }
    function POW() { const a = POS(); if (op("**")) { p++; return { n: "bin", o: "**", a, b: UN() }; } return a; }
    function AT() {
      const t = T[p++]; if (!t) throw new Error("SyntaxError: invalid syntax");
      if (t.k === "num") return { n: "lit", v: t.v.includes(".") ? V("float", parseFloat(t.v)) : V("int", parseInt(t.v, 10)) };
      if (t.k === "str") return { n: "lit", v: V("str", t.v) };
      if (t.k === "fstr") return { n: "fstr", v: t.v };
      if (t.k === "kw" && t.v === "None") return { n: "lit", v: V("none", null) };
      if (t.k === "kw" && (t.v === "True" || t.v === "False")) return { n: "lit", v: V("bool", t.v === "True") };
      if (t.k === "op" && t.v === "[") { const it = []; if (!op("]")) { it.push(E()); while (op(",")) { p++; if (op("]")) break; it.push(E()); } } if (!op("]")) throw new Error("SyntaxError: '[' was never closed"); p++; return { n: "list", it }; }
      if (t.k === "op" && t.v === "(") { const e = E(); if (!op(")")) throw falta(); p++; return e; }
      if (t.k === "name") {
        if (op("(")) { p++; const args = [], kw = {}; const um = () => { if (T[p] && T[p].k === "name" && T[p + 1] && T[p + 1].k === "op" && T[p + 1].v === "=") { const nm = T[p].v; p += 2; kw[nm] = E(); } else args.push(E()); }; if (!op(")")) { um(); while (op(",")) { p++; um(); } } if (!op(")")) throw falta(); p++; return { n: "call", f: t.v, args, kw }; }
        return { n: "name", v: t.v };
      }
      throw new Error("SyntaxError: invalid syntax");
    }
    const e = E(); if (p < T.length) throw new Error("SyntaxError: invalid syntax"); return e;
  }
  async function ev(n, vars, io) {
    switch (n.n) {
      case "lit": return n.v;
      case "list": { const v = []; for (const x of n.it) v.push(await ev(x, vars, io)); return V("list", v); }
      case "idx": { const a = await ev(n.a, vars, io), i = await ev(n.i, vars, io); return pega(a, i); }
      case "meth": {
        const a = await ev(n.a, vars, io), args = []; for (const x of n.args) args.push(await ev(x, vars, io));
        if (a.t === "list" && n.m === "append") { if (args.length !== 1) throw new Error(`TypeError: list.append() takes exactly one argument (${args.length} given)`); a.v.push(args[0]); return V("none", null); }
        if (a.t === "list" && n.m === "pop") { if (!a.v.length) throw new Error("IndexError: pop from empty list"); return a.v.pop(); }
        if (a.t === "str" && n.m === "join") { const L = args[0]; if (!L || L.t !== "list") throw new Error("TypeError: can only join an iterable"); L.v.forEach((x, i) => { if (x.t !== "str") throw new Error(`TypeError: sequence item ${i}: expected str instance, ${tnome(x)} found`); }); return V("str", L.v.map(x => x.v).join(a.v)); }
        if (a.t === "str" && n.m === "strip") return V("str", a.v.trim());
        if (a.t === "str" && n.m === "split") { const sep = args[0] ? args[0].v : null; return V("list", (sep === null ? a.v.trim().split(/\s+/).filter(Boolean) : a.v.split(sep)).map(x => V("str", x))); }
        if (a.t === "file") {
          const F = a.v, fs = FS();
          if (n.m === "close") { F.fechado = true; return V("none", null); }
          if (F.fechado) throw new Error("ValueError: I/O operation on closed file.");
          if (n.m === "write") { if (F.modo === "r") throw new Error("io.UnsupportedOperation: not writable"); const s = args[0]; if (!s || s.t !== "str") throw new Error(`TypeError: write() argument must be str, not ${s ? tnome(s) : "nothing"}`); fs[F.nome] = (fs[F.nome] || "") + s.v; io.arquivo && io.arquivo(F.nome); return V("int", [...s.v].length); }
          if (n.m === "read") { if (F.modo !== "r") throw new Error("io.UnsupportedOperation: not readable"); const s = (fs[F.nome] || "").slice(F.pos); F.pos += s.length; return V("str", s); }
          if (n.m === "readlines") { if (F.modo !== "r") throw new Error("io.UnsupportedOperation: not readable"); const s = (fs[F.nome] || "").slice(F.pos); F.pos += s.length; return V("list", linhasDe(s).map(x => V("str", x))); }
        }
        if (a.t === "str" && n.m === "upper") return V("str", a.v.toUpperCase());
        if (a.t === "str" && n.m === "lower") return V("str", a.v.toLowerCase());
        throw new Error(`AttributeError: '${tnome(a)}' object has no attribute '${n.m}'`);
      }
      case "name": if (n.v in vars) return vars[n.v]; throw new Error(`NameError: name '${n.v}' is not defined`);
      case "neg": { const a = await ev(n.a, vars, io); if (!isNum(a)) throw new Error(`TypeError: bad operand type for unary -: '${tnome(a)}'`); return V(a.t === "float" ? "float" : "int", -a.v); }
      case "bin": return bin(n.o, await ev(n.a, vars, io), await ev(n.b, vars, io));
      case "cmp": { let a = await ev(n.xs[0], vars, io); for (let k = 0; k < n.ops.length; k++) { const b = await ev(n.xs[k + 1], vars, io); if (!cmp(n.ops[k], a, b)) return V("bool", false); a = b; } return V("bool", true); }
      case "and": { const a = await ev(n.a, vars, io); return verdade(a) ? ev(n.b, vars, io) : a; }
      case "or": { const a = await ev(n.a, vars, io); return verdade(a) ? a : ev(n.b, vars, io); }
      case "not": return V("bool", !verdade(await ev(n.a, vars, io)));
      case "fstr": { let out = ""; for (const p of n.v.split(/(\{[^}]*\})/)) out += p.startsWith("{") && p.endsWith("}") ? rep(await calcula(p.slice(1, -1), vars, io)) : p; return V("str", out); }
      case "call": {
        const args = []; for (const a of n.args) args.push(await ev(a, vars, io));
        const f = n.f;
        if (f === "int") return paraInt(args[0]);
        if (f === "float") return paraFloat(args[0]);
        if (f === "str") return V("str", rep(args[0]));
        if (f === "bool") return V("bool", verdade(args[0]));
        if (f === "open") {
          const nome = args[0], modo = args[1] ? args[1].v : "r";
          if (!nome || nome.t !== "str") throw new Error("TypeError: expected str, bytes or os.PathLike object");
          if (!["r", "w", "a"].includes(modo)) throw new Error(`ValueError: invalid mode: '${modo}'`);
          const fs = FS();
          if (modo === "r" && !(nome.v in fs)) throw new Error(`FileNotFoundError: [Errno 2] No such file or directory: '${nome.v}'`);
          if (modo === "w") fs[nome.v] = ""; if (modo === "a" && !(nome.v in fs)) fs[nome.v] = "";
          io.arquivo && io.arquivo(nome.v);
          return V("file", { nome: nome.v, modo, pos: 0, fechado: false });
        }
        if (vars[f] && vars[f].t === "func") return chama(vars[f].v, args, io);
        if (f === "len") { const a = args[0]; if (a && (a.t === "list" || a.t === "range")) return V("int", a.v.length); if (a && a.t === "str") return V("int", [...a.v].length); throw new Error(`TypeError: object of type '${tnome(a)}' has no len()`); }
        if (f === "sum" || f === "max" || f === "min") {
          const a = args.length === 1 ? args[0] : V("list", args); const L = a.t === "range" ? a.v.map(x => V("int", x)) : a.t === "list" ? a.v : null;
          if (!L) throw new Error(`TypeError: '${tnome(a)}' object is not iterable`);
          if (f === "sum") return L.reduce((s, x) => bin("+", s, x), V("int", 0));
          if (!L.length) throw new Error(`ValueError: ${f}() iterable argument is empty`);
          return L.reduce((m, x) => cmp(f === "max" ? ">" : "<", x, m) ? x : m);
        }
        if (f === "list") { const a = args[0]; if (!a) return V("list", []); if (a.t === "range") return V("list", a.v.map(x => V("int", x))); if (a.t === "str") return V("list", [...a.v].map(c => V("str", c))); if (a.t === "list") return V("list", a.v.slice()); throw new Error(`TypeError: '${tnome(a)}' object is not iterable`); }
        if (f === "round") { const x = +args[0].v, d = args[1] ? +args[1].v : 0; const r = Math.round(x * 10 ** d) / 10 ** d; return args[1] ? V("float", r) : V("int", Math.round(x)); }
        if (f === "type") return V("type", tnome(args[0]));
        if (f === "input") return V("str", await io.input(args[0] ? rep(args[0]) : ""));
        if (f === "print") { const kw = {}; for (const k in n.kw || {}) kw[k] = await ev(n.kw[k], vars, io); const sep = kw.sep ? rep(kw.sep) : " ", end = kw.end ? rep(kw.end) : "\n"; io.print(args.map(rep).join(sep), end); return V("none", null); }
        if (f === "range") {
          if (!args.length || args.length > 3) throw new Error(`TypeError: range expected at least 1 argument, got ${args.length}`);
          const a = args.map(x => { if (x.t !== "int" && x.t !== "bool") throw new Error(`TypeError: '${tnome(x)}' object cannot be interpreted as an integer`); return +x.v; });
          let [i, fim, pas] = a.length === 1 ? [0, a[0], 1] : [a[0], a[1], a[2] ?? 1];
          if (pas === 0) throw new Error("ValueError: range() arg 3 must not be zero");
          const v = []; for (; pas > 0 ? i < fim : i > fim; i += pas) { v.push(i); if (v.length > 100000) break; }
          const r = V("range", v); r.txt = `range(${a.join(", ")})`; return r;
        }
        throw new Error(`NameError: name '${f}' is not defined`);
      }
    }
  }
  const FS = () => window.Py.fs;
  const linhasDe = s => s.match(/[^\n]*\n|[^\n]+$/g) || [];
  const RET = { sinal: "return" };
  async function chama(F, args, io) {
    if (args.length < F.params.length) { const falt = F.params.slice(args.length); throw new Error(`TypeError: ${F.nome}() missing ${falt.length} required positional argument${falt.length > 1 ? "s" : ""}: ${falt.map(x => `'${x}'`).join(" and ")}`); }
    if (args.length > F.params.length) throw new Error(`TypeError: ${F.nome}() takes ${F.params.length} positional argument${F.params.length === 1 ? "" : "s"} but ${args.length} ${args.length === 1 ? "was" : "were"} given`);
    io._prof = (io._prof || 0) + 1; if (io._prof > 200) { io._prof = 0; throw new Error("RecursionError: maximum recursion depth exceeded"); }
    const loc = Object.create(io._g); F.params.forEach((p, k) => loc[p] = args[k]);
    io.chamada && io.chamada(F.nome, args);
    try { await exec(F.corpo, loc, io); } catch (e) { if (e && e.sinal === "return") { io._prof--; return e.valor; } io._prof--; throw e; }
    io._prof--; return V("none", null);
  }
  function pos(a, i) {
    const nome = a.t === "list" ? "list" : "string";
    if (i.t !== "int" && i.t !== "bool") throw new Error(`TypeError: ${nome} indices must be integers or slices, not ${tnome(i)}`);
    const n = a.t === "list" ? a.v.length : [...a.v].length; let k = +i.v; if (k < 0) k += n;
    if (k < 0 || k >= n) throw new Error(`IndexError: ${nome} index out of range`); return k;
  }
  function pega(a, i) {
    if (a.t === "list") return a.v[pos(a, i)];
    if (a.t === "str") return V("str", [...a.v][pos(a, i)]);
    throw new Error(`TypeError: '${tnome(a)}' object is not subscriptable`);
  }
  const calcula = (src, vars = {}, io = null) => ev(parser(lexer(src)), vars, io);
  // ===== blocos: if / elif / else com recuo =====
  const comLinha = (e, n) => { if (e.linha == null) e.linha = n; return e; };
  function expr(src, n) {
    let T; try { T = lexer(src); } catch (e) { throw comLinha(e, n); }
    if (T.some(t => t.k === "op" && t.v === "=")) throw comLinha(new Error("SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?"), n);
    if (!T.length) throw comLinha(new Error("SyntaxError: invalid syntax"), n);
    try { return parser(T); } catch (e) { throw comLinha(e, n); }
  }
  function compila(codigo) {
    const L = codigo.split("\n").map((raw, i) => ({ raw, n: i + 1, ind: raw.match(/^[ \t]*/)[0].replace(/\t/g, "    ").length, s: raw.trim() })).filter(l => l.s && !l.s.startsWith("#"));
    let p = 0, laco = 0, func = 0;
    const erro = (msg, n) => comLinha(new Error(msg), n);
    function cab(l, kw) {
      const resto = l.s.slice(kw.length).trim();
      if (kw === "else") { if (resto !== ":") throw erro("SyntaxError: expected ':'", l.n); return null; }
      if (!resto.endsWith(":")) throw erro("SyntaxError: expected ':'", l.n);
      return expr(resto.slice(0, -1).trim(), l.n);
    }
    function corpo(l, kw) {
      p++;
      if (p >= L.length || L[p].ind <= l.ind) throw erro(`IndentationError: expected an indented block after '${kw}' statement on line ${l.n}`, l.n);
      return bloco(L[p].ind);
    }
    function bloco(ind) {
      const out = [];
      while (p < L.length) {
        const l = L[p];
        if (l.ind < ind) { if (!out.length) break; break; }
        if (l.ind > ind) throw erro("IndentationError: unexpected indent", l.n);
        out.push(stmt(ind));
      }
      return out;
    }
    function stmt(ind) {
      const l = L[p];
      if (/^(for|while)\b/.test(l.s)) {
        let s;
        if (/^while\b/.test(l.s)) s = { k: "while", c: cab(l, "while"), n: l.n };
        else {
          if (!l.s.endsWith(":")) throw erro("SyntaxError: expected ':'", l.n);
          const m = l.s.match(/^for\s+([A-Za-z_\u00C0-\u017F][\w\u00C0-\u017F]*)\s+in\s+(.+):$/);
          if (!m) throw erro("SyntaxError: invalid syntax", l.n);
          s = { k: "for", v: m[1], it: expr(m[2], l.n), n: l.n };
        }
        laco++; s.b = corpo(l, s.k); laco--; return s;
      }
      if (/^def\b/.test(l.s)) {
        if (!l.s.endsWith(":")) throw erro("SyntaxError: expected ':'", l.n);
        const m = l.s.match(/^def\s+([A-Za-z_\u00C0-\u017F][\w\u00C0-\u017F]*)\s*\(([^)]*)\)\s*:$/);
        if (!m) throw erro("SyntaxError: invalid syntax", l.n);
        const params = m[2].split(",").map(x => x.trim()).filter(Boolean);
        const lacoAntes = laco; laco = 0; func++; const corpoF = corpo(l, "function definition"); func--; laco = lacoAntes;
        return { k: "def", nome: m[1], params, corpo: corpoF, n: l.n };
      }
      if (/^return\b/.test(l.s)) { if (!func) throw erro("SyntaxError: 'return' outside function", l.n); p++; const r = l.s.slice(6).trim(); return { k: "return", e: r ? expr(r, l.n) : null, n: l.n }; }
      if (/^with\b/.test(l.s)) {
        if (!l.s.endsWith(":")) throw erro("SyntaxError: expected ':'", l.n);
        const m = l.s.match(/^with\s+(.+)\s+as\s+([A-Za-z_\u00C0-\u017F][\w\u00C0-\u017F]*)\s*:$/);
        if (!m) throw erro("SyntaxError: invalid syntax", l.n);
        return { k: "with", e: expr(m[1], l.n), v: m[2], n: l.n, b: corpo(l, "with") };
      }
      if (/^try\s*:$/.test(l.s) || /^try\b/.test(l.s)) {
        if (!/^try\s*:$/.test(l.s)) throw erro("SyntaxError: expected ':'", l.n);
        const s = { k: "try", n: l.n, b: corpo(l, "try"), exc: [], senao: null, fim: null };
        while (p < L.length && L[p].ind === ind && /^except\b/.test(L[p].s)) {
          const e = L[p];
          if (!e.s.endsWith(":")) throw erro("SyntaxError: expected ':'", e.n);
          const m = e.s.match(/^except(?:\s+(\(?[\w\s,.]+?\)?)(?:\s+as\s+([A-Za-z_\u00C0-\u017F][\w\u00C0-\u017F]*))?)?\s*:$/);
          if (!m) throw erro("SyntaxError: invalid syntax", e.n);
          const tipos = m[1] ? m[1].replace(/[()]/g, "").split(",").map(x => x.trim()).filter(Boolean) : null;
          s.exc.push({ tipos, v: m[2] || null, n: e.n, b: corpo(e, "except") });
        }
        if (p < L.length && L[p].ind === ind && /^else\b/.test(L[p].s)) { const e = L[p]; if (!s.exc.length) throw erro("SyntaxError: invalid syntax", e.n); if (!/^else\s*:$/.test(e.s)) throw erro("SyntaxError: expected ':'", e.n); s.senao = corpo(e, "else"); }
        if (p < L.length && L[p].ind === ind && /^finally\b/.test(L[p].s)) { const e = L[p]; if (!/^finally\s*:$/.test(e.s)) throw erro("SyntaxError: expected ':'", e.n); s.fim = corpo(e, "finally"); }
        if (!s.exc.length && !s.fim) throw erro("SyntaxError: expected 'except' or 'finally' block", p < L.length ? L[p].n : l.n);
        return s;
      }
      if (/^(except|finally)\b/.test(l.s)) throw erro("SyntaxError: invalid syntax", l.n);
      if (/^raise\b/.test(l.s)) {
        p++; const r = l.s.slice(5).trim(); if (!r) return { k: "raise", n: l.n, tipo: null };
        const m = r.match(/^([A-Za-z_]\w*)\s*(?:\((.*)\))?$/); if (!m) throw erro("SyntaxError: invalid syntax", l.n);
        return { k: "raise", n: l.n, tipo: m[1], e: m[2] && m[2].trim() ? expr(m[2], l.n) : null };
      }
      if (/^(break|continue|pass)$/.test(l.s)) { if (l.s !== "pass" && !laco) throw erro(`SyntaxError: '${l.s}' outside loop`, l.n); p++; return { k: l.s, n: l.n }; }
      if (/^if\b/.test(l.s)) {
        const ramos = [{ c: cab(l, "if"), n: l.n, b: corpo(l, "if") }]; let senao = null;
        while (p < L.length && L[p].ind === ind && /^elif\b/.test(L[p].s)) { const e = L[p]; ramos.push({ c: cab(e, "elif"), n: e.n, b: corpo(e, "elif") }); }
        if (p < L.length && L[p].ind === ind && /^else\b/.test(L[p].s)) { const e = L[p]; cab(e, "else"); senao = corpo(e, "else"); }
        return { k: "if", ramos, senao };
      }
      if (/^(elif|else)\b/.test(l.s)) throw erro("SyntaxError: invalid syntax", l.n);
      p++;
      let T; try { T = lexer(l.s); } catch (e) { throw comLinha(e, l.n); }
      try {
        if (T.length > 1 && T[0].k === "name" && T[1].k === "op" && /^(\*\*|\/\/|[+\-*/%])?=$/.test(T[1].v)) return { k: "atr", n: l.n, nome: T[0].v, op: T[1].v, e: parser(T, 2) };
        let d = 0, k = -1; for (let j = 0; j < T.length; j++) { const x = T[j]; if (x.k !== "op") continue; if (x.v === "[" || x.v === "(") d++; else if (x.v === "]" || x.v === ")") d--; else if (!d && /^(\*\*|\/\/|[+\-*/%])?=$/.test(x.v)) { k = j; break; } }
        if (k > 0) { const alvo = parser(T.slice(0, k)); if (alvo.n !== "idx") throw new Error("SyntaxError: cannot assign to expression here. Maybe you meant '==' instead of '='?"); return { k: "atr", n: l.n, alvo, op: T[k].v, e: parser(T, k + 1) }; }
        return { k: "exp", n: l.n, e: parser(T) };
      } catch (e) { throw comLinha(e, l.n); }
    }
    const prog = bloco(0);
    if (p < L.length) {
      const l = L[p];
      throw erro(l.ind > 0 ? "IndentationError: unindent does not match any outer indentation level" : "SyntaxError: invalid syntax", l.n);
    }
    return prog;
  }
  const BRK = { sinal: "break" }, CNT = { sinal: "continue" };
  function volta(io) { io._v = (io._v || 0) + 1; const lim = io.limite || 5000; if (io._v > lim) throw new Error(`⚠ Laço infinito? Passou de ${lim} voltas e o programa foi parado.`); }
  async function laco_(s, vars, io) {
    if (s.k === "for") {
      let it; try { it = await ev(s.it, vars, io); } catch (e) { throw comLinha(e, s.n); }
      const itens = it.t === "range" ? it.v.map(x => V("int", x)) : it.t === "str" ? [...it.v].map(c => V("str", c)) : it.t === "list" ? it.v.slice() : it.t === "file" ? (() => { if (it.v.fechado) throw comLinha(new Error("ValueError: I/O operation on closed file."), s.n); if (it.v.modo !== "r") throw comLinha(new Error("io.UnsupportedOperation: not readable"), s.n); const s2 = (FS()[it.v.nome] || "").slice(it.v.pos); it.v.pos += s2.length; return linhasDe(s2).map(x => V("str", x)); })() : null;
      if (!itens) throw comLinha(new Error(`TypeError: '${tnome(it)}' object is not iterable`), s.n);
      for (const x of itens) {
        io.linha && io.linha(s.n); volta(io); vars[s.v] = x; io.volta && io.volta(s, vars);
        try { await exec(s.b, vars, io); } catch (e) { if (e === BRK) return; if (e === CNT) continue; throw e; }
      }
    } else {
      while (true) {
        io.linha && io.linha(s.n);
        let c; try { c = await ev(s.c, vars, io); } catch (e) { throw comLinha(e, s.n); }
        if (!verdade(c)) return;
        volta(io); io.volta && io.volta(s, vars);
        try { await exec(s.b, vars, io); } catch (e) { if (e === BRK) return; if (e === CNT) continue; throw e; }
      }
    }
  }
  async function exec(S, vars, io) {
    for (const s of S) {
      if (s.k === "break") { io.linha && io.linha(s.n); throw BRK; }
      if (s.k === "continue") { io.linha && io.linha(s.n); throw CNT; }
      if (s.k === "pass") continue;
      if (s.k === "def") { io.linha && io.linha(s.n); vars[s.nome] = V("func", { nome: s.nome, params: s.params, corpo: s.corpo }); continue; }
      if (s.k === "return") { io.linha && io.linha(s.n); let v = V("none", null); if (s.e) { try { v = await ev(s.e, vars, io); } catch (e) { throw comLinha(e, s.n); } } throw { sinal: "return", valor: v }; }
      if (s.k === "with") {
        io.linha && io.linha(s.n); let f; try { f = await ev(s.e, vars, io); } catch (e) { throw comLinha(e, s.n); }
        vars[s.v] = f; try { await exec(s.b, vars, io); } finally { if (f.t === "file") f.v.fechado = true; } continue;
      }
      if (s.k === "raise") {
        io.linha && io.linha(s.n);
        if (!s.tipo) { if (io._exc) throw io._exc; throw comLinha(new Error("RuntimeError: No active exception to reraise"), s.n); }
        let msg = ""; if (s.e) { try { msg = rep(await ev(s.e, vars, io)); } catch (e) { throw comLinha(e, s.n); } }
        throw comLinha(new Error(s.tipo + (msg ? ": " + msg : "")), s.n);
      }
      if (s.k === "try") {
        io.linha && io.linha(s.n);
        let ok = false;
        try {
          try { await exec(s.b, vars, io); ok = true; }
          catch (e) {
            if (e === BRK || e === CNT || (e && e.sinal) || !(e instanceof Error) || /^⚠/.test(e.message)) throw e;
            const tipo = (e.message.match(/^([A-Za-z_.]+)(?::|$)/) || [, "Exception"])[1];
            const h = s.exc.find(x => !x.tipos || x.tipos.some(t => t === tipo || t === "Exception" || (t === "ArithmeticError" && tipo === "ZeroDivisionError") || (t === "LookupError" && tipo === "IndexError")));
            if (!h) throw e;
            io.linha && io.linha(h.n);
            if (h.v) vars[h.v] = V("str", e.message.replace(/^[A-Za-z_.]+:\s?/, "").replace(/^[A-Za-z_.]+$/, ""));
            const antes = io._exc; io._exc = e; try { await exec(h.b, vars, io); } finally { io._exc = antes; }
          }
          if (ok && s.senao) await exec(s.senao, vars, io);
        } finally { if (s.fim) await exec(s.fim, vars, io); }
        continue;
      }
      if (s.k === "for" || s.k === "while") { await laco_(s, vars, io); continue; }
      try {
        if (s.k === "if") {
          let feito = false;
          for (const r of s.ramos) { io.linha && io.linha(r.n); let v; try { v = await ev(r.c, vars, io); } catch (e) { throw comLinha(e, r.n); } if (verdade(v)) { await exec(r.b, vars, io); feito = true; break; } }
          if (!feito && s.senao) await exec(s.senao, vars, io);
        } else {
          io.linha && io.linha(s.n);
          const val = await ev(s.e, vars, io);
          if (s.k === "atr") {
            if (s.alvo) {
              const a = await ev(s.alvo.a, vars, io), i = await ev(s.alvo.i, vars, io);
              if (a.t !== "list") throw new Error(a.t === "str" ? "TypeError: 'str' object does not support item assignment" : `TypeError: '${tnome(a)}' object is not subscriptable`);
              const j = pos(a, i); a.v[j] = s.op === "=" ? val : bin(s.op.slice(0, -1), a.v[j], val);
            } else if (s.op === "=") vars[s.nome] = val;
            else { if (!(s.nome in vars)) throw new Error(`NameError: name '${s.nome}' is not defined`); vars[s.nome] = bin(s.op.slice(0, -1), vars[s.nome], val); }
          }
        }
      } catch (e) { throw (e === BRK || e === CNT || (e && e.sinal === "return")) ? e : comLinha(e, s.n); }
    }
  }
  async function roda(codigo, io) { const vars = {}; io._g = vars; io._prof = 0; await exec(compila(codigo), vars, io); return vars; }
  function ioEm(el) {
    return {
      print: (t, end = "\n") => el.insertAdjacentText("beforeend", t + end),
      input: p => new Promise(r => {
        el.insertAdjacentText("beforeend", p); const inp = document.createElement("input"); el.appendChild(inp); inp.focus();
        inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { inp.replaceWith(document.createTextNode(inp.value + "\n")); r(inp.value); } });
      })
    };
  }
  window.Py = { fs: {}, V, rep, reprQ, verdade, isNum, calcula, roda, compila, ioEm, cmp, bin, lexer, parser };
})();
