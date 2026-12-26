# TLA-blood

A model checker for [Blood](https://github.com/anomalyco/blood), written in Blood. It runs your real `.blood` functions in every order, from every state they can reach, and prints the shortest list of calls that breaks a rule or traps.

It is inspired by [TLA-ts](https://github.com/aidenybai/tla-ts) by Aiden Bai, which does this for TypeScript. TLA-blood shares no code with it and isn't affiliated with it.

## Example

`examples/seats.blood` sells one seat to two people. Each one looks first and books later:

```text
$ tla-blood examples/seats.blood
FAIL  book(1) traps: integer_overflow: 0 - 1 does not fit in u64 (line 19)

  1. init
       free = 1
       saw_free = [false, false]
       has_ticket = [false, false]
       sold = 0
  2. look(0)
       saw_free = [true, false]
  3. look(1)
       saw_free = [true, true]
  4. book(0)
       free = 0
       has_ticket[0] = true
       sold = 1
```

## Build

You need Blood 0.0.23 and Clang 16 or newer.

```sh
blood test
blood build -o tla-blood
./tla-blood examples/seats.blood
```

## Write a model

A model is a Blood file. TLA-blood looks for three things in it:

- **The start:** `init() -> State`. If `init` has parameters, every value is a start.
- **Actions:** each `pub fn f(mut s: State, ...)`. A call that changes nothing isn't a step.
- **Rules:** each `pub fn r(s: State) -> bool`. It must return `true` in every state.

Overflow, out-of-bounds access, division by zero, a failed `assert` and a broken `requires` fail the run without any rule.

Parameters take every value of their type, within limits: integers go from 0 to 3, or -3 to 3 when signed, a `str` is `""`, `"a"` or `"b"`, and a `Vec` has up to 2 elements. To choose integers, write a refined type with both ends: `type Slot = u64 where self < 2`. A type whose values can't be listed stops the run.

The report lists under `not run` the functions that take the state but are neither an action nor a rule.

## Check existing code

Put the code first and the model last:

```sh
tla-blood pool.blood relay.blood pool_model.blood
```

Give the model the same `namespace` as the code to reach its private functions. For calls that leave these files, such as the clock or a socket, list the possible answers in the model. Each one is explored. The call's arguments still run, but it changes none of them:

```blood
// tla-any std.perf.now_ns = 0 | 99
// tla-any Sys.recv = 4 | 0 | fail std.os.Errno { code: 11 }
```

A pass is only as good as these answers.

| Option | Effect |
|---|---|
| `-checkDeadlock` | Fail when no action can change the state |
| `-maxStates N` | Stop after N states (default 1,000,000) |

Exit status: 0 pass, 1 could not finish, 11 deadlock, 12 a rule broke or the code trapped.

## Limits

This is version 0.2, and Blood itself is pre-alpha.

- It interprets the source itself and doesn't use the Blood compiler. It doesn't check types or ownership: run `blood check` first.
- Not supported: floats, block strings, traits and `impl`, services and layers, tasks, `ensures`, named arguments and most of `std`. `provide` runs only its body.
- Code it can't run stops the search with status 1. It never counts as a pass. A definition that can't be read, or that is defined twice, stops the run when it is in the model or when something uses it.
- It checks safety only, not "this happens eventually". It doesn't generate TLA+ or prove anything.

## License

MIT
