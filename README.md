# TLA-blood

A model checker for TypeScript, written in [Blood](https://github.com/anomalyco/blood). It calls every exported function of a file, with every argument, in every state the file can reach. When a rule breaks, it prints the shortest list of calls that breaks it.

TLA-blood is an independent implementation inspired by [TLA-ts](https://github.com/aidenybai/tla-ts) by Aiden Bai. It follows the same conventions for writing a model, shares no code with it, and isn't affiliated with it. TLA-ts covers far more.

## Example

`examples/seats.ts` sells one seat to two people. Each one looks first and books later. Shortened output:

```text
$ tla-blood examples/seats.ts
FAIL  neverOversold() returned false

  1. start
  2. look("ana")
  3. look("bob")
  4. book("ana")
  5. book("bob")
       free = -1
```

## Build

You need Blood 0.0.23 and Clang 16 or newer.

```sh
blood test
blood build -o tla-blood
./tla-blood examples/seats.ts
```

## Write a model

```ts
let count = 0; // state: a top-level let
export const add = (n: 1 | 2) => { if (count < 3) count += n; }; // action: changes state
export const small = () => count < 5; // rule: no parameters, returns a boolean
```

- A rule must return `true` in every state.
- No function may crash with a `TypeError`, `RangeError` or `ReferenceError`.
- A `let` with a type and no value starts at every value of its type.
- `number` means -3 to 3, `string` means `""`, `"a"` and `"b"`, and arrays go up to 3 long. Use a union of literals to try other values.

| Option | Effect |
|---|---|
| `-checkDeadlock` | Fail when no action can run |
| `-strictThrows` | Fail on errors the code throws itself |
| `-maxStates N` | Stop after N states (default 1,000,000) |

Exit status: 0 pass, 1 could not finish, 11 deadlock, 12 a rule broke.

## Limits

This is version 0.1, and Blood itself is pre-alpha.

- It interprets the TypeScript directly. It doesn't generate TLA+, read `.tla` files or prove anything.
- Not supported: classes, `async`, `import`, generics, regular expressions, liveness tags such as `@eventually`, and symmetry reduction.
- Unsupported code stops the run with status 1. It never counts as a pass.
- An exported function whose parameter values can't be listed is skipped, and the run says so.
- A pass covers only the values and states that were tried.

`tests/semantics.ts` holds JavaScript facts that must be true both in Node and here.

## License

MIT
