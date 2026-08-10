# Contributing to NFT Marketplace

Thank you for contributing! This repository implements a simple NFT marketplace using Hardhat and OpenZeppelin.

## Getting started

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Compile the contracts:

```bash
npm run compile
```

3. Run the test suite:

```bash
npm test
```

## Project structure

- `contracts/` — Solidity contracts for the NFT and auction system.
- `scripts/` — Deployment and demo scripts.
- `test/` — Automated Hardhat tests.
- `README.md` — User documentation.

## Guidelines

- Use `npx hardhat compile` before submitting code.
- Add tests for new functionality in `test/`.
- Keep Solidity comments clear and concise.
- Use `npm run demo` to verify auction flow on a local Hardhat network.

## Notes

- The marketplace currently supports one auction per `auctionId` and requires users to approve the auction contract before creating auctions.
- Royalties are handled by `MyNFT` via ERC-2981.
