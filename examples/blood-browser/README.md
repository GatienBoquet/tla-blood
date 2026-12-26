# Case study: Blood Browser

[Blood Browser](https://github.com/context-dot-dev/blood-browser) is a web browser written in Blood. These five models check parts of it at commit [`7de0bf2`](https://github.com/context-dot-dev/blood-browser/tree/7de0bf2d81da4c5505af7010505c4ca4ab850599). Four of them end in a bug.

This is our own work. The Blood Browser project isn't involved in it and doesn't endorse it.

| Code | Rule | Result | Trace |
|---|---|---|---|
| Worker pool, `pkg/app/pool.blood` | A job never gets two results | Broken: an idle worker that sends stray bytes makes its last job end a second time, as crashed | 6 steps |
| Chunked HTTP reader, `pkg/netio/h1.blood` | Between two chunks, the count of extension bytes is back at zero | Broken: every chunk adds one, so a response with more than 65,535 chunks is refused | 2 steps |
| DNS lookup, `pkg/netio/dns.blood` | A truncated answer doesn't mean "no address" | Broken: it is taken as "no address" | 3 steps |
| Many-URL loop, `pkg/app/cli_many.blood` (hand-written model) | Giving up throws no finished page away | Broken: finished pages are dropped when workers can't start | 10 steps |
| Request queue, `pkg/app/serve.blood` | The linked list stays sound | Passes: 16 states | none |

The pool, chunk, DNS and queue models run the project's real functions, with only outside calls replaced and, for the pool, a smaller read buffer. `many_model.blood` is a hand-written model of the loop in `cli_many.blood`, not the file itself.

## How sure are the bugs?

- The chunk, DNS and many-URL bugs were also reproduced on the published 0.1.1 program.
- The duplicate result was only confirmed by a test on the real code. We haven't seen it with a real page.
- The chunk and DNS bugs were first noticed by reading the code, then confirmed with TLA-blood.

Fixes for all four have been written. The models run the code from before them.

## Run it

Build TLA-blood at the top of this repository, then run the script. It needs `curl`:

```sh
blood build -o tla-blood
sh examples/blood-browser/run.sh
```

It downloads the six files it needs, at that exact commit, into a temporary folder and deletes them at the end. No Blood Browser code is kept in this repository. To work offline, give it a clone, which needs `git` instead: `sh examples/blood-browser/run.sh path/to/blood-browser`. Add `-v` first to see the full traces.

```text
pool    expected 12  actual 12  ok         FAIL  one_result_per_job() returned false
chunks  expected 12  actual 12  ok         FAIL  nothing_adds_up() returned false
dns     expected 12  actual 12  ok         FAIL  truncated_is_not_an_answer() returned false
many    expected 12  actual 12  ok         FAIL  no_result_is_thrown_away() returned false
queue   expected 0   actual 0   ok         PASS  16 states, 48 steps, depth 4
```

Status 12 means that a rule broke, and 0 that the model passed. The script exits with a nonzero status when a result differs from the expected one.

## One trace

A DNS server sets the TC flag when its answer doesn't fit, and expects the question again over TCP. Here both answers, for IPv4 and IPv6, come back truncated and without an address:

```text
FAIL  truncated_is_not_an_answer() returned false

  1. init
       l = Lookup { host: "h", names: ["h"], gen: 0, ids: [1, 2], got: [false, false], addrs: [], ttl: 600, missing: false, failed: false, server: 0, tries: 0, retry_plain: false, sent_plain: false, deadline_ns: 0 }
       end = .None
       cut = false
  2. truncated(0)
       l.got[0] = true
       cut = true
  3. truncated(1)
       l.got[1] = true
       end = .Some(.Done)

The last state is where it fails. 4 states found before stopping.
```

The lookup says `.Done` while `addrs` is still empty, so the caller concludes that the name has no address.

## What the models leave out

- **Pool:** one worker, two jobs and at most three starts. The kernel gives only the answers listed at the top of the model. `run.sh` makes the code read 8 bytes at a time instead of 262,144, the only change to it, because each state holds that buffer. Memory use is always 0, writes always succeed, and large answers sent through a pipe are never tried. The search stops at the first broken rule, so the second rule (a cancelled job stays silent) is not fully checked.
- **Chunks:** three one-byte chunks, each whole and well formed. The model shows that the count grows, not the refusal itself, which needs 65,536 chunks.
- **DNS:** only truncated answers without an address. Timeouts, other servers and answers that did fit aren't tried.
- **Many URLs:** three pages and two workers. A worker dies only while it loads a page, and starting one works, fails or is put off. Because the model is written by hand, it can differ from the real loop.
- **Queue:** three clients, and only joining and leaving. The rest of the server isn't run.

A pass covers only what the model tries. TLA-blood doesn't check types either: `many_model.blood` stands on its own and also passes `blood check`, but the other models need Blood Browser's code and weren't checked with the compiler.
