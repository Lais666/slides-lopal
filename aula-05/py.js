/* Mini-Python das aulas (operadores + if/elif/else) */
(() => {
  /* ===== Mini-Python com operadores: valores {t, v} ===== */
  const V = (t, v) => ({ t, v });
  const isNum = x => x.t === "int" || x.t === "float" || x.t === "bool";
  const rep = x => x.t === "str" ? x.v : x.t === "bool" ? (x.v ? "True" : "False") : x.t === "float" ? (!isFinite(x.v) ? (x.v > 0 ? "inf" : "-inf") : Number.isInteger(x.v) && Math.abs(x.v) < 1e16 ? x.v.toFixed(1) : String(x.v)) : x.t === "type" ? `<class '${x.v}'>` : x.t === "none" ? "None" : String(x.v);
  const reprQ = x => x.t === "str" ? `'${x.v}'` : rep(x);
  const verdade = x => x.t === "str" ? x.v !== "" : x.t === "none" ? false : !!+x.v;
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
      let eq = isNum(a) && isNum(b) ? +a.v === +b.v : a.t === b.t ? a.v === b.v : false;
      return o === "==" ? eq : !eq;
    }
    let x, y;
    if (isNum(a) && isNum(b)) { x = +a.v; y = +b.v; } else if (a.t === "str" && b.t === "str") { x = a.v; y = b.v; }
    else throw new Error(`TypeError: '${o}' not supported between instances of '${tnome(a)}' and '${tnome(b)}'`);
    return o === "<" ? x < y : o === ">" ? x > y : o === "<=" ? x <= y : x >= y;
  }
  const OPS = ["**=", "//=", "**", "//", "==", "!=", ">=", "<=", "+=", "-=", "*=", "/=", "%=", "+", "-", "*", "/", "%", "<", ">", "(", ")", ",", "="];
  function lexer(s) {
    const T = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === " " || c === "\t") { i++; continue; }
      if (c === "#") break;
      const r = s.slice(i); let m;
      if ((m = r.match(/^([fF]?)(["'])(.*?)\2/))) { T.push({ k: m[1] ? "fstr" : "str", v: m[3] }); i += m[0].length; continue; }
      if (/^[fF]?["']/.test(r)) throw new Error("SyntaxError: unterminated string literal");
      if ((m = r.match(/^(\d+\.\d*|\.\d+|\d+)/))) { T.push({ k: "num", v: m[0] }); i += m[0].length; continue; }
      if ((m = r.match(/^[A-Za-z_À-ſ][\wÀ-ſ]*/))) { T.push({ k: ["and", "or", "not", "True", "False"].includes(m[0]) ? "kw" : "name", v: m[0] }); i += m[0].length; continue; }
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
    function CMP() { const xs = [ARI()], ops = []; while (T[p] && T[p].k === "op" && ["==", "!=", "<", ">", "<=", ">="].includes(T[p].v)) { ops.push(T[p++].v); xs.push(ARI()); } return ops.length ? { n: "cmp", ops, xs } : xs[0]; }
    function ARI() { let a = TER(); while (op("+") || op("-")) { const o = T[p++].v; a = { n: "bin", o, a, b: TER() }; } return a; }
    function TER() { let a = UN(); while (op("*") || op("/") || op("//") || op("%")) { const o = T[p++].v; a = { n: "bin", o, a, b: UN() }; } return a; }
    function UN() { if (op("-")) { p++; return { n: "neg", a: UN() }; } if (op("+")) { p++; return UN(); } return POW(); }
    function POW() { const a = AT(); if (op("**")) { p++; return { n: "bin", o: "**", a, b: UN() }; } return a; }
    function AT() {
      const t = T[p++]; if (!t) throw new Error("SyntaxError: invalid syntax");
      if (t.k === "num") return { n: "lit", v: t.v.includes(".") ? V("float", parseFloat(t.v)) : V("int", parseInt(t.v, 10)) };
      if (t.k === "str") return { n: "lit", v: V("str", t.v) };
      if (t.k === "fstr") return { n: "fstr", v: t.v };
      if (t.k === "kw" && (t.v === "True" || t.v === "False")) return { n: "lit", v: V("bool", t.v === "True") };
      if (t.k === "op" && t.v === "(") { const e = E(); if (!op(")")) throw falta(); p++; return e; }
      if (t.k === "name") {
        if (op("(")) { p++; const args = []; if (!op(")")) { args.push(E()); while (op(",")) { p++; args.push(E()); } } if (!op(")")) throw falta(); p++; return { n: "call", f: t.v, args }; }
        return { n: "name", v: t.v };
      }
      throw new Error("SyntaxError: invalid syntax");
    }
    const e = E(); if (p < T.length) throw new Error("SyntaxError: invalid syntax"); return e;
  }
  async function ev(n, vars, io) {
    switch (n.n) {
      case "lit": return n.v;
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
        if (f === "type") return V("type", tnome(args[0]));
        if (f === "input") return V("str", await io.input(args[0] ? rep(args[0]) : ""));
        if (f === "print") { io.print(args.map(rep).join(" ")); return V("none", null); }
        throw new Error(`NameError: name '${f}' is not defined`);
      }
    }
  }
  const calcula = (src, vars = {}, io = null) => ev(parser(lexer(src)), vars, io);
  // ===== blocos: if / elif / else com recuo =====
  const comLinha = (e, n) => { if (e.linha == null) e.linha = n; return e; };
  function expr(src, n) {
    const T = lexer(src);
    if (T.some(t => t.k === "op" && t.v === "=")) throw comLinha(new Error("SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?"), n);
    if (!T.length) throw comLinha(new Error("SyntaxError: invalid syntax"), n);
    return parser(T);
  }
  function compila(codigo) {
    const L = codigo.split("\n").map((raw, i) => ({ raw, n: i + 1, ind: raw.match(/^[ \t]*/)[0].replace(/\t/g, "    ").length, s: raw.trim() })).filter(l => l.s && !l.s.startsWith("#"));
    let p = 0;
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
  async function exec(S, vars, io) {
    for (const s of S) {
      try {
        if (s.k === "if") {
          let feito = false;
          for (const r of s.ramos) { io.linha && io.linha(r.n); let v; try { v = await ev(r.c, vars, io); } catch (e) { throw comLinha(e, r.n); } if (verdade(v)) { await exec(r.b, vars, io); feito = true; break; } }
          if (!feito && s.senao) await exec(s.senao, vars, io);
        } else {
          io.linha && io.linha(s.n);
          const val = await ev(s.e, vars, io);
          if (s.k === "atr") {
            if (s.op === "=") vars[s.nome] = val;
            else { if (!(s.nome in vars)) throw new Error(`NameError: name '${s.nome}' is not defined`); vars[s.nome] = bin(s.op.slice(0, -1), vars[s.nome], val); }
          }
        }
      } catch (e) { throw comLinha(e, s.n); }
    }
  }
  async function roda(codigo, io) { const vars = {}; await exec(compila(codigo), vars, io); return vars; }
  function ioEm(el) {
    return {
      print: t => el.insertAdjacentText("beforeend", t + "\n"),
      input: p => new Promise(r => {
        el.insertAdjacentText("beforeend", p); const inp = document.createElement("input"); el.appendChild(inp); inp.focus();
        inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { inp.replaceWith(document.createTextNode(inp.value + "\n")); r(inp.value); } });
      })
    };
  }
  window.Py = { V, rep, reprQ, verdade, isNum, calcula, roda, compila, ioEm, cmp, bin, lexer, parser };
})();
