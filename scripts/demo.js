async function main() {
  const [deployer, bidder, another] = await ethers.getSigners();

  console.log("Deployer:", deployer.address);
  console.log("Bidder:", bidder.address);
  console.log("Another:", another.address);

  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = await MyNFT.deploy(deployer.address, 500);
  await myNFT.deployed();
  console.log("MyNFT deployed to:", myNFT.address);

  const NFTAuction = await ethers.getContractFactory("NFTAuction");
  const nftAuction = await NFTAuction.deploy(deployer.address, 250);
  await nftAuction.deployed();
  console.log("NFTAuction deployed to:", nftAuction.address);

  const tokenURI = "https://example.com/metadata/1.json";
  const mintedTokenId = 0;
  const mintTx = await myNFT.mintNFT(deployer.address, tokenURI);
  await mintTx.wait();
  console.log("Minted NFT tokenId:", mintedTokenId.toString());

  await myNFT.approve(nftAuction.address, mintedTokenId);
  console.log("Approved auction contract to transfer NFT");

  const startPrice = ethers.utils.parseEther("0.01");
  const durationInHours = 1;
  const createTx = await nftAuction.createAuction(myNFT.address, mintedTokenId, startPrice, durationInHours);
  await createTx.wait();
  console.log("Auction created with tokenId:", mintedTokenId.toString());

  const bidValue = ethers.utils.parseEther("0.02");
  const bidTx = await nftAuction.connect(bidder).placeBid(0, { value: bidValue });
  await bidTx.wait();
  console.log("Bid placed by bidder for 0.02 ETH");

  // Advance time in hardhat network
  await ethers.provider.send("evm_increaseTime", [durationInHours * 3600]);
  await ethers.provider.send("evm_mine", []);

  const endTx = await nftAuction.endAuction(0);
  await endTx.wait();
  console.log("Auction ended successfully");

  const ownerOfToken = await myNFT.ownerOf(mintedTokenId);
  console.log("New owner of token:", ownerOfToken);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });