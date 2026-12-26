// Each function holds in Node, so each must hold here too. `node tests/semantics.ts` checks Node.
let tick = 0;
export const step = () => { if (tick < 1) tick += 1; };
const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));
const total = (...xs: number[]) => xs.reduce((a, b) => a + b, 0);
const tryIt = (n: number): string => {
  let log = "";
  try { if (n === 1) throw new Error("one"); if (n === 2) return "early"; log += "body"; }
  catch (e) { log += `caught ${e.message}`; }
  finally { log += "!"; }
  return log;
};
const kind = (n: number): string => { switch (n) { case 0: case 1: return "low"; case 2: break; default: return "high"; } return "mid"; };
export const alias = () => { const a = [{ v: 1 }]; const b = a[0]; b.v = 5; return a[0].v === 5; };
export const chain = () => { const o: any = { a: null }; return o.a?.b.c.d === undefined && o.z?.() === undefined; };
export const nullish = () => { let a: any = null; a ??= 4; const z: any = 0; return a === 4 && (z || 7) === 7 && (z ?? 7) === 0; };
export const recursion = () => fib(12) === 144;
export const rest = () => total(...[1, 2], 3) === 6 && Math.max(...[4, 9, 2]) === 9;
export const errors = () => tryIt(0) === "body!" && tryIt(1) === "caught one!" && tryIt(2) === "early";
export const engineError = () => { try { const u: any = undefined; u.x; return false; } catch (e) { return e.name === "TypeError"; } };
export const switches = () => [0, 1, 2, 3].map(kind).join() === "low,low,mid,high";
export const closures = () => { const fs: any[] = []; for (let i = 0; i < 3; i++) fs.push(() => i); return fs.map((f) => f()).join("-") === "0-1-2"; };
export const destructure = () => { const { a, b: [c, d = 9] } = { a: 1, b: [2] } as any; return a + c + d === 12; };
export const splices = () => { const a = [1, 2, 3, 4, 5]; const cut = a.splice(1, 2, 8); return cut.join() === "2,3" && a.join() === "1,8,4,5"; };
export const slices = () => [1, 2, 3, 4].slice(-3, -1).join() === "2,3" && "hello".slice(1, -1) === "ell";
export const sorts = () => [10, 9, 1].sort().join() === "1,10,9" && [10, 9, 1].sort((a, b) => a - b).join() === "1,9,10";
export const sets = () => { const s = new Set([1, 2, 2]); s.delete(1); s.add(3); return s.size === 2 && [...s].join() === "2,3"; };
export const maps = () => { const m = new Map([["a", 1]]); m.set("a", 2).set("b", 3); let t = 0; for (const [k, v] of m) t += v; return t === 5; };
export const nan = () => NaN !== NaN && [NaN].includes(NaN) && ![NaN].includes(1);
export const keyOrder = () => Object.keys({ b: 1, 2: 1, a: 1, 1: 1 }).join() === "1,2,b,a";
export const strings = () => "1" + 2 === "12" && `${[1, 2]}` === "1,2" && String(null) === "null" && "a" < "b";
export const maths = () => 7 % 3 === 1 && -7 % 3 === -1 && 2 ** 3 ** 2 === 512 && Math.floor(-1.5) === -2 && 1 / 4 === 0.25;
export const loops = () => { let n = 0; for (;;) { n++; if (n === 2) continue; if (n > 4) break; } do { n--; } while (n > 0); return n === 0; };
export const updates = () => { let i = 1; const o = { k: 1 }; const a = i++ + ++i; o.k *= 5; return a === 4 && o.k-- === 5 && o.k === 4; };
export const spreadObject = () => { const o = { a: 1, b: 2 }; const q = { ...o, b: 3 }; return q.b === 3 && o.b === 2 && "a" in q && !("z" in q); };
export const removes = () => { const o: any = { a: 1, b: 2 }; delete o.a; return Object.entries(o).length === 1 && typeof o.a === "undefined"; };
export const visits = () => { const a = [1, 2, 3]; let n = 0; a.forEach((x) => { if (x === 1) a.pop(); n += 1; }); return n === 2; };
export const compares = () => null !== undefined && !(undefined > 0) && null >= 0;
