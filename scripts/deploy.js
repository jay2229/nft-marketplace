async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy MyNFT with royalty settings
  // royaltyReceiver: deployer address
  // royaltyFee: 500 (5% in basis points)
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = await MyNFT.deploy(deployer.address, 500);
  await myNFT.deployed();
  console.log("MyNFT deployed to:", myNFT.address);

  // Deploy NFT Auction contract
  // platformFeeRecipient: deployer address
  // platformFeePercentage: 250 (2.5% in basis points)
  const NFTAuction = await ethers.getContractFactory("NFTAuction");
  const nftAuction = await NFTAuction.deploy(deployer.address, 250);
  await nftAuction.deployed();
  console.log("NFTAuction deployed to:", nftAuction.address);

  // Verify deployment info
  console.log("\n========== Deployment Summary ==========");
  console.log("Network: Sepolia Testnet");
  console.log("Deployer:", deployer.address);
  console.log("MyNFT Address:", myNFT.address);
  console.log("MyNFT Royalty Receiver:", deployer.address);
  console.log("MyNFT Royalty Fee:", "5% (500 basis points)");
  console.log("NFTAuction Address:", nftAuction.address);
  console.log("Platform Fee Recipient:", deployer.address);
  console.log("Platform Fee:", "2.5% (250 basis points)");
  console.log("========================================\n");

  // Save deployment addresses
  const deploymentAddresses = {
    myNFT: myNFT.address,
    nftAuction: nftAuction.address,
    deployer: deployer.address,
  };

  console.log("Deployment addresses saved. Use these for verification:");
  console.log(JSON.stringify(deploymentAddresses, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
