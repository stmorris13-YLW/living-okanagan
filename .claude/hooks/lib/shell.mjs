// Reads a shell command the way a shell would, as far as is needed to know which programs it runs.
// It never runs anything. What it cannot know (a variable set elsewhere, the output of a command) is marked `dyn`.
//
//   read('cd web && git commit -m "a; git push"')  ->  two commands: cd, git commit. The quoted text is one word.
//
// Output: a flat list, in the order things run, of
//   { words: [{ text, dyn }], heredoc?: string }   one simple command
//   { open: true } / { close: true }               the edges of a subshell: a `cd` inside does not reach outside

/** stands in a word for "the branch that is checked out", e.g. $(git branch --show-current) */
export const BRANCH = '\u0001branch\u0001';
/** stands in a word for the top folder of the checkout, e.g. $(git rev-parse --show-toplevel) */
export const TOP = '\u0001top\u0001';
const HOLE = '\u0002'; // where an unknown value stands in a word

export class ShellError extends Error {}

const LEADING = new Set(['if', 'then', 'elif', 'else', 'do', 'while', 'until', '!', '{', 'time', 'coproc']);
const known = (inner) => {
  const s = inner.trim().replace(/\s+2>\s*\/dev\/null$/, '').replace(/\s+/g, ' ');
  if (/^git (branch --show-current|rev-parse --abbrev-ref (HEAD|@)|symbolic-ref (-q )?--short (-q )?HEAD)$/.test(s)) return BRANCH;
  if (s === 'git rev-parse --show-toplevel') return TOP;
  return null;
};

export function read(src, env = {}, depth = 0) {
  if (depth > 8) throw new ShellError('nested too deeply');
  let i = 0; const vars = new Map(Object.entries(env)); const waiting = [];

  function heredocs() { // called just after a newline: the bodies of every << on the line before
    for (const h of waiting.splice(0)) {
      const body = [];
      for (;;) {
        if (i >= src.length) break;
        let e = src.indexOf('\n', i); if (e < 0) e = src.length;
        const line = src.slice(i, e); i = e + 1;
        if ((h.strip ? line.replace(/^\t+/, '') : line) === h.end) break;
        body.push(line);
      }
      h.cmd.heredoc = body.join('\n');
    }
  }

  function list(end) { // commands until `end` (")" of a subshell or substitution, or undefined for the end of the text)
    const out = []; let cmd = { words: [] }, w = null;
    const word = () => (w ??= { text: '', dyn: false });
    const put = (text, dyn = false) => { word(); w.text += text; w.dyn ||= dyn; };
    const endWord = () => { if (w) { cmd.words.push(w); w = null; } };
    const endCmd = () => {
      endWord();
      while (cmd.words.length && !cmd.words[0].quoted && LEADING.has(cmd.words[0].text)) cmd.words.shift();
      const first = cmd.words[0]?.text;
      if (first === 'for' || first === 'select') vars.set(cmd.words[1]?.text, null);
      else if (first !== 'case') {
        const set = [];
        while (cmd.words.length && /^[A-Za-z_]\w*\+?=/.test(cmd.words[0].text)) set.push(cmd.words.shift());
        if (set.length) cmd.env = set.map((x) => x.text.split('=')[0]);
        if (!cmd.words.length || ['export', 'declare', 'local', 'readonly'].includes(first)) for (const a of set.length ? set : cmd.words.slice(1)) {
          const m = /^([A-Za-z_]\w*)=([^]*)$/.exec(a.text); if (m) vars.set(m[1], a.dyn ? null : m[2]);
        }
        if (cmd.words.length) out.push(cmd);
      }
      cmd = { words: [] };
    };
    const inner = (text) => { // a command substitution whose text is known
      const k = known(text); if (k) return put(k);
      out.push({ open: true }, ...read(text, Object.fromEntries(vars), depth + 1), { close: true });
      const cat = /^\s*cat\s*<<-?\s*(['"]?)(\w+)\1\n([^]*?)\n?\s*\2\s*$/.exec(text); // the usual way to write a long message
      put(cat ? cat[3] : HOLE, !cat);
    };
    const paren = () => { // after "$(": its text, found by reading it as shell
      const from = i, was = waiting.splice(0); list(')'); waiting.unshift(...was); return src.slice(from, i - 1);
    };
    const dollar = () => { // at "$"
      if (src.startsWith('$((', i)) { const e = src.indexOf('))', i); if (e < 0) throw new ShellError('unclosed $(('); i = e + 2; return put(HOLE, true); }
      if (src[i + 1] === '(') { i += 2; return inner(paren()); }
      if (src[i + 1] === '{') {
        let d = 0, j = i + 1; for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; }
        if (j >= src.length) throw new ShellError('unclosed ${');
        const name = src.slice(i + 2, j); i = j + 1;
        return value(name);
      }
      const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!-])/.exec(src.slice(i, i + 80));
      if (!m) { i++; return put('$'); }
      i += m[0].length; value(m[1]);
    };
    const value = (name) => { const v = vars.get(name); if (typeof v === 'string') put(v); else put(HOLE, true); };
    const tick = () => { const e = src.indexOf('`', i + 1); if (e < 0) throw new ShellError('unclosed `'); const t = src.slice(i + 1, e); i = e + 1; inner(t); };

    for (;;) {
      if (i >= src.length) { if (end) throw new ShellError(`unclosed ${end === ')' ? '(' : end}`); endCmd(); return out; }
      const c = src[i], two = src.slice(i, i + 2);
      if (c === '\\') { if (src[i + 1] !== '\n') { put(src[i + 1] ?? ''); word().quoted = true; } i += 2; }
      else if (c === "'") { const e = src.indexOf("'", i + 1); if (e < 0) throw new ShellError("unclosed '"); put(src.slice(i + 1, e)); word().quoted = true; i = e + 1; }
      else if (c === '"') {
        word().quoted = true; i++;
        for (;;) {
          if (i >= src.length) throw new ShellError('unclosed "');
          if (src[i] === '"') { i++; break; }
          if (src[i] === '\\') { const n = src[i + 1]; if (n !== '\n') put('$`"\\'.includes(n) ? n : '\\' + n); i += 2; }
          else if (src[i] === '$') dollar(); else if (src[i] === '`') tick();
          else put(src[i++]);
        }
      }
      else if (two === "$'") { let j = i + 2; while (j < src.length && src[j] !== "'") j += src[j] === '\\' ? 2 : 1; if (j >= src.length) throw new ShellError("unclosed $'"); put(src.slice(i + 2, j)); word().quoted = true; i = j + 1; }
      else if (c === '$') dollar();
      else if (c === '`') tick();
      else if (c === '#' && !w) { while (i < src.length && src[i] !== '\n') i++; }
      else if (c === ' ' || c === '\t' || c === '\r') { endWord(); i++; }
      else if (c === '\n') { endCmd(); i++; heredocs(); }
      else if ((c === '<' || c === '>') && src[i + 1] === '(') { i += 2; inner(paren()); }
      else if (c === '<' || c === '>' || two === '&>') {
        if (w && !w.quoted && /^\d+$/.test(w.text)) w = null; else endWord();
        const op = /^(<<<|<<-|<<|<>|<&|<|&>>|&>|>>|>\||>&|>)[ \t]*/.exec(src.slice(i, i + 40)); i += op[0].length;
        const kept = cmd, words = cmd.words; cmd = { words: [] }; // read the next word on its own and leave it out of the command
        while (i < src.length && !/[\s;|&()<>]/.test(src[i])) {
          if (src[i] === "'" || src[i] === '"') { const q = src[i], e = src.indexOf(q, i + 1); if (e < 0) throw new ShellError('unclosed ' + q); put(src.slice(i + 1, e)); i = e + 1; }
          else if (src[i] === '$') dollar(); else if (src[i] === '`') tick(); else if (src[i] === '\\') { put(src[i + 1] ?? ''); i += 2; } else put(src[i++]);
        }
        const target = w?.text ?? ''; w = null; cmd = kept; cmd.words = words;
        if (op[1] === '<<' || op[1] === '<<-') waiting.push({ end: target, strip: op[1] === '<<-', cmd });
      }
      else if (c === ')') { endCmd(); i++; if (end === ')') return out; } // a stray ")" is the end of a `case` pattern
      else if (c === '(') { if (w) { endWord(); cmd.words = []; } else endCmd(); i++; if (src[i] === ')') { i++; continue; } out.push({ open: true }, ...list(')'), { close: true }); } // "name()" begins a function: its body is read as if it ran
      else if (c === ';' || c === '&' || c === '|') { endCmd(); while (';&|'.includes(src[i]) && i < src.length) i++; }
      else if (c === '}' && !w && !cmd.words.length) i++;
      else if (c === '{' && /^\{[^\s{}]*(,|\.\.)[^\s{}]*\}/.test(src.slice(i, i + 200))) { put(HOLE, true); i = src.indexOf('}', i) + 1; } // {a,b} is several words
      else { put(c); i++; }
    }
  }
  const out = list(); if (waiting.length) heredocs();
  return out.flatMap((c) => (c.words ? unwrap(c, vars, depth) : [c]));
}

const name = (w) => (w && !w.dyn ? w.text.replace(/^.*\//, '') : '');
/** `env A=1 timeout 60 git push` runs git push, and `bash -c "git push"` does too */
function unwrap(cmd, vars, depth) {
  let ws = cmd.words;
  const options = (withValue) => { let k = 1; while (k < ws.length && /^-/.test(ws[k].text)) k += withValue.includes(ws[k].text) ? 2 : 1; return k; };
  for (;;) {
    const n = name(ws[0]); let k = 0;
    if (/^[A-Za-z_]\w*=/.test(ws[0]?.text ?? '')) { cmd = { ...cmd, env: [...(cmd.env ?? []), ws[0].text.split('=')[0]] }; k = 1; }
    else if (n === 'env') { k = options(['-u', '-C', '--unset', '--chdir']); }
    else if (['command', 'builtin', 'exec', 'nohup', 'setsid', 'stdbuf', 'time', 'then', 'watch', 'strace', 'ltrace', 'script', 'parallel'].includes(n)) { k = options(['-a', '-n', '-e', '-o', '-j']); if (n === 'command' && /^-[vV]/.test(ws[1]?.text ?? '')) return [cmd]; }
    else if (n === 'nice' || n === 'ionice') k = options(['-n', '-c', '-p']);
    else if (n === 'sudo') k = options(['-u', '-g', '-h', '-p']);
    else if (n === 'timeout') k = options(['-k', '-s', '--kill-after', '--signal']) + 1;
    else if (n === 'flock') { // flock file git push, or flock file -c "git push"; with a number alone it only takes a lock
      const valued = (t) => /^-[A-Za-z]*[wE]$/.test(t) || (t.length > 2 && ['--wait', '--timeout', '--conflict-exit-code'].some((o) => o.startsWith(t))); // -xw 60 and --time 60 too
      k = 1; while (k < ws.length && /^-/.test(ws[k].text)) k += valued(ws[k].text) ? 2 : 1; k++;
      if (/^(-c|--command)$/.test(ws[k]?.text ?? '') && ws[k + 1]) return nested(ws[k + 1]);
    }
    else if (n === 'find') { const x = ws.findIndex((w) => /^-(exec|execdir|ok|okdir)$/.test(w.text)); if (x > 0 && ws[x + 1]) { const e = ws.findIndex((w, j) => j > x && (w.text === ';' || w.text === '+')); return [cmd, ...unwrap({ ...cmd, words: ws.slice(x + 1, e < 0 ? undefined : e).map((w) => (w.text === '{}' ? { text: HOLE, dyn: true } : w)) }, vars, depth)]; } }
    else if (n === 'xargs') { k = options(['-I', '-n', '-P', '-L', '-d', '-s', '-a', '-E']); if (k < ws.length) return unwrap({ ...cmd, words: [...ws.slice(k), { text: HOLE, dyn: true }] }, vars, depth); }
    else if (['bash', 'sh', 'zsh', 'dash', 'ksh'].includes(n)) {
      const c = ws.findIndex((w, j) => j && /^-[a-z]*c$/.test(w.text));
      if (c > 0 && ws[c + 1] && ws.slice(1, c).every((w) => w.text.startsWith('-'))) return nested(ws[c + 1]);
      if (cmd.heredoc !== undefined && ws.slice(1).every((w) => w.text.startsWith('-'))) return nested({ text: cmd.heredoc }); // bash <<EOF
    }
    else if (n === 'eval') return nested({ text: ws.slice(1).map((w) => w.text).join(' '), dyn: ws.some((w) => w.dyn) });
    if (!k || k >= ws.length) return [{ ...cmd, words: ws }];
    ws = ws.slice(k);
  }
  function nested(w) {
    if (w.dyn) return [{ words: ws, opaque: w.text }];
    return [{ open: true }, ...read(w.text, Object.fromEntries(vars), depth + 1), { close: true }];
  }
}
