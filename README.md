# NFT Marketplace

This repository implements a simple NFT marketplace using Hardhat, OpenZeppelin, and Solidity.

## Contracts

- `contracts/MyNFT.sol` — ERC-721 NFT contract with URI storage and ERC-2981 royalties.
- `contracts/NFTAuction.sol` — auction contract that accepts bids, transfers NFTs, and distributes seller and platform fees.

## Scripts

- `scripts/deploy.js` — deploys `MyNFT` and `NFTAuction` to the configured network.
- `scripts/demo.js` — runs a local Hardhat demo that deploys both contracts, mints an NFT, creates an auction, places a bid, advances time, and ends the auction.

## Tests

- `test/nft-auction.test.js` — integration test for minting, auction creation, bidding, and auction settlement.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Compile contracts:

```bash
npm run compile
```

3. Run the local Hardhat demo:

```bash
npm run demo
```

4. Run automated tests:

```bash
npm test
```

## Frontend

A simple static frontend is available in the `frontend/` folder.

Start it locally with:

```bash
npm run frontend
```

Then open `http://localhost:3000` in your browser.

## Deploying to Sepolia

To deploy to Sepolia, create a `.env` file with:

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=0xYOUR_PRIVATE_KEY
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_KEY
```

Then run:

```bash
npm run deploy
```

## Notes

- The `demo` script is designed for the Hardhat local network and uses `evm_increaseTime` to finish the auction.
- The `MyNFT` contract owner can mint NFTs using `mintNFT`.
- `NFTAuction` requires the NFT owner to approve the auction contract before creating an auction.
- The auction contract sends platform fees and seller proceeds when the auction ends.
