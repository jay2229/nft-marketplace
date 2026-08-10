#!/bin/bash
# Manual contract verification using Etherscan API

CONTRACT_ADDRESS="0x3cd1c29208c8bE7979fbba72C7A22fc0dba8767c"
API_KEY="72SNPKRSAJBSVYZS9C6IHESSIEVBCC1A2P"
CHAIN="sepolia"

# Get the contract source code
cat artifacts/contracts/MyNFT.sol/MyNFT.json

echo "To manually verify your contract on Etherscan:"
echo "1. Go to https://sepolia.etherscan.io/address/$CONTRACT_ADDRESS"
echo "2. Click on the 'Code' tab"
echo "3. Click 'Verify and Publish'"
echo "4. Select solidity source code"
echo "5. Paste the contract source code from:"
echo "   - contracts/MyNFT.sol"
echo ""
echo "Constructor Arguments (ABI encoded):"
echo "0x000000000000000000000000698ce42cd64cc34a6c64a1d0f87f5f7524b4e83d00000000000000000000000000000000000000000000000000000000000001f4"
