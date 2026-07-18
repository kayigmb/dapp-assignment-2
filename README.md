# Logo Protection

Blockchain system that protects the official ALU logo.

- Proves who registered the logo.
- Lets anyone check if a logo file is the real one or was changed (SHA-256 hash).
- Issues 1,000,000 tokens that represent ownership shares of the logo (ERC-20).

## What's inside

| File                             | What it is                                     |
| -------------------------------- | ---------------------------------------------- |
| `contracts/ALUAssetRegistry.sol` | The NFT that stores the logo's hash and owner. |
| `contracts/ALULogoToken.sol`     | The ALUT token (1,000,000 supply).             |
| `scripts/deploy.js`              | Deploys both contracts and registers the logo. |
| `scripts/hash.js`                | Prints a file's SHA-256 hash.                  |
| `test/`                          | Automated tests (10 of them).                  |

## Setup

You need Node.js and pnpm installed. Then:

```bash
make install
```

## Commands

```bash
make compile   # build the contracts
make test      # run the tests
make deploy    # deploy and register the logo on a temporary local chain
make hash      # print the SHA-256 of alu-logo.png
```

Want a local blockchain that stays running? Open two terminals:

```bash
make node              # terminal 1: starts the chain + test accounts
make deploy-localhost  # terminal 2: deploys onto it
```

Run `make clean` to delete build files.

## The logo

`alu-logo.png` is the official ALU logo. Its SHA-256 hash:

```
0x796a447d7d993f71954888a9fba0404e1ec03c30711def0a97acacaabc0f75d4
```

Recompute anytime with `make hash`. Deploy reads the file directly, so
`make deploy` always registers whatever `alu-logo.png` currently is.
