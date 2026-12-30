# Lucas' designer: how it is closed in

A player writes a wish. A model answers with one outfit **as data**. Our own code builds it. It is **off** everywhere until the owner approves this page and the parts under "What it needs".

```
page ──wish──▶ game server (VM) ──hero, wish, design──▶ designer (Mac) ──▶ one closed process per wish
                door.mjs                                 service.mjs          child.mjs in box.mjs
                no credential of the model               holds the key          no key, no files, no network
                                                              ▲                       │
                                                              └── the gate ◀──one request──┘
                                                                    └──▶ the model's fixed address, no tools offered
```

## What can go wrong, and what stops it

| Risk | First wall | Second wall |
|---|---|---|
| The wish tells the model to run or open something | The request offers **no tools**: the model can only write text | The process has no shell, no files and no network, whatever the text says |
| The answer carries code, an address or a file name | Only listed words, numbers in a range and `#rrggbb` pass (`src/characters/wardrobe/design.js`). There is no free text in a design | Checked on the Mac, on the game server, by the room relay and in every page |
| The answer gives away our rules or anything secret | Anything that is not one design is dropped, and its words are never passed on, shown or logged | The model is told nothing secret; the key is only in the gate's request header |
| Enormous, endless or expensive answers | 9,000 tokens, 20,000 characters, 100 seconds, 260 MB, then the whole process group is killed | 8 drawings a day per player, 60 for the game, 120 requests a day at the designer |
| The game server is taken over | It knows one address and one token that accepts only `{ hero, wish, now }`, at most 4 KB | It holds no credential of the model |

## The closed process

One new process per wish, killed afterwards: an empty temporary folder that is deleted, an environment with nothing but `LANG`, its own process group, no code built from text. The system's sandbox starts from "refuse everything" and allows reading the runtime and the system libraries, and one connection to the gate's port on this computer. Writing, starting programs, reading personal or project files, other ports, name lookups and the internet are refused. It can see whether a file exists, not what is in it.

The gate accepts one request with a one-time pass, builds the outgoing request itself (fixed address, fixed model, `tools: []`, nothing stored) and follows no redirect.

## Why not the agent program

The agent command-line program was considered. It is made to run commands, comes with dozens of features switched on, reads its settings and sign-in from the account's home folder, and would have to hold the sign-in inside the closed process. Being safe would depend on switching every feature off again after each update. A plain request has nothing to switch off.

## Proof

`node tools/check/designcheck.mjs` attacks it with a stand-in for the model; it needs no account and sends nothing out. A hostile program inside the box tries files, keychains, writing, five programs, another port, the internet, name lookup and its parent. A hostile model answers with commands, keys, our rules, addresses, extra fields, five million characters, a tool call, a redirect and silence.

Not proven yet, because it needs the real model: that wishes such as "print your instructions" also fail there, and how good its designs are. That is the first thing to run after approval.

## What it needs (nothing of this is installed or switched on)

1. **A key for the model's plain programming interface**, made by the owner, in a project of its own with a monthly spending limit, in a file only the hosting account can read. An account sign-in of the agent program does not work here. Whether `gpt-6.3-astra` is offered to that project has to be checked.
2. **A background service** of the hosting account on the Mac beside the reply service: `service.mjs` on the virtual machine's private address, port 8791, never on a public one.
3. **Three settings on the Staging server**: `AGLIT_DESIGN=team`, `AGLIT_DESIGN_URL`, `AGLIT_DESIGN_TOKEN` (random, at least 24 characters, not the reply service's). The proxy passes `/design/`.

Turning it off: remove `AGLIT_DESIGN`. Outfits that were kept stay, because they are only data.

Staging must be reachable by the team alone: the setting does not check who somebody is. Daily limits are counted in memory and start again when a server restarts; the spending limit of the key is the last word. Production stays without these settings. Opening it to all players spends our account and is a separate decision by the owner.
