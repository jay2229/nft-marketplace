const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NFT Marketplace Integration", function () {
  let myNFT;
  let nftAuction;
  let deployer;
  let bidder;
  let another;

  beforeEach(async function () {
    [deployer, bidder, another] = await ethers.getSigners();

    const MyNFT = await ethers.getContractFactory("MyNFT");
    myNFT = await MyNFT.deploy(deployer.address, 500);
    await myNFT.deployed();

    const NFTAuction = await ethers.getContractFactory("NFTAuction");
    nftAuction = await NFTAuction.deploy(deployer.address, 250);
    await nftAuction.deployed();
  });

  it("should deploy contracts and mint an NFT", async function () {
    const tokenURI = "https://example.com/metadata/1.json";
    await myNFT.mintNFT(deployer.address, tokenURI);

    expect(await myNFT.ownerOf(0)).to.equal(deployer.address);
    expect(await myNFT.tokenURI(0)).to.equal(tokenURI);
  });

  it("should create auction, receive bid, and end auction", async function () {
    const tokenURI = "https://example.com/metadata/1.json";
    await myNFT.mintNFT(deployer.address, tokenURI);

    await myNFT.approve(nftAuction.address, 0);

    const startPrice = ethers.utils.parseEther("0.01");
    await nftAuction.createAuction(myNFT.address, 0, startPrice, 1);

    let auction = await nftAuction.auctions(0);
    expect(auction.nftAddress).to.equal(myNFT.address);
    expect(auction.tokenId).to.deep.equal(ethers.BigNumber.from(0));
    expect(auction.seller).to.equal(deployer.address);
    expect(auction.startPrice).to.deep.equal(startPrice);

    const bidValue = ethers.utils.parseEther("0.02");
    await nftAuction.connect(bidder).placeBid(0, { value: bidValue });

    auction = await nftAuction.auctions(0);
    expect(auction.highestBid).to.deep.equal(bidValue);
    expect(auction.highestBidder).to.equal(bidder.address);

    await ethers.provider.send("evm_increaseTime", [3600]);
    await ethers.provider.send("evm_mine", []);

    await nftAuction.endAuction(0);

    expect(await myNFT.ownerOf(0)).to.equal(bidder.address);
  });
});
