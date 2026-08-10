const connectButton = document.getElementById("connectWallet");
const loadContractsButton = document.getElementById("loadContracts");
const mintButton = document.getElementById("mintButton");
const approveButton = document.getElementById("approveButton");
const createAuctionButton = document.getElementById("createAuctionButton");
const bidButton = document.getElementById("bidButton");
const endAuctionButton = document.getElementById("endAuctionButton");
const queryTokenButton = document.getElementById("queryTokenButton");
const queryAuctionButton = document.getElementById("queryAuctionButton");
const statusEl = document.getElementById("status");
const contractSummaryEl = document.getElementById("contractSummary");
const tokenDetailsEl = document.getElementById("tokenDetails");
const auctionDetailsEl = document.getElementById("auctionDetails");

let provider;
let signer;
let account;
let myNFT;
let nftAuction;

const myNFTAbi = [
  "function mintNFT(address to,string memory tokenURI) public returns (uint256)",
  "function approve(address to,uint256 tokenId) public",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function tokenURI(uint256 tokenId) public view returns (string)",
];

const nftAuctionAbi = [
  "function createAuction(address nftAddress,uint256 tokenId,uint256 startPrice,uint256 durationInHours) external",
  "function placeBid(uint256 auctionId) external payable",
  "function endAuction(uint256 auctionId) external",
  "function cancelAuction(uint256 auctionId) external",
  "function auctions(uint256 auctionId) external view returns (address nftAddress,uint256 tokenId,address seller,uint256 startPrice,uint256 highestBid,address highestBidder,uint256 startTime,uint256 endTime,bool ended,bool canceled)",
];

function setStatus(message, type = "info") {
  statusEl.textContent = message;
  statusEl.style.color = type === "error" ? "#fecaca" : type === "success" ? "#86efac" : "#e2e8f0";
}

function updateContractSummary() {
  const myNFTAddress = document.getElementById("myNFTAddress").value.trim();
  const nftAuctionAddress = document.getElementById("nftAuctionAddress").value.trim();
  contractSummaryEl.textContent =
    `MyNFT: ${myNFTAddress || "not set"} | NFTAuction: ${nftAuctionAddress || "not set"}`;
}

async function connectWallet() {
  if (!window.ethereum) {
    setStatus("MetaMask not found. Install a wallet and refresh.", "error");
    return;
  }

  provider = new ethers.providers.Web3Provider(window.ethereum);
  signer = provider.getSigner();

  try {
    await provider.send("eth_requestAccounts", []);
    account = await signer.getAddress();
    setStatus(`Connected: ${account}`, "success");
  } catch (error) {
    setStatus("Wallet connection rejected.", "error");
  }
}

function getContractAddress(id) {
  return document.getElementById(id).value.trim();
}

function loadContracts() {
  const myNFTAddress = getContractAddress("myNFTAddress");
  const nftAuctionAddress = getContractAddress("nftAuctionAddress");

  if (!ethers.utils.isAddress(myNFTAddress)) {
    setStatus("Enter a valid MyNFT contract address.", "error");
    return;
  }

  if (!ethers.utils.isAddress(nftAuctionAddress)) {
    setStatus("Enter a valid NFTAuction contract address.", "error");
    return;
  }

  myNFT = new ethers.Contract(myNFTAddress, myNFTAbi, signer || provider);
  nftAuction = new ethers.Contract(nftAuctionAddress, nftAuctionAbi, signer || provider);
  setStatus("Contracts loaded successfully.", "success");
  updateContractSummary();
}

async function mintNFT() {
  if (!myNFT) {
    setStatus("Load contracts before minting.", "error");
    return;
  }

  const toValue = document.getElementById("mintTo").value.trim();
  const tokenURI = document.getElementById("mintURI").value.trim();
  const to = toValue || account;

  if (!to || !ethers.utils.isAddress(to)) {
    setStatus("Enter a valid recipient address.", "error");
    return;
  }

  if (!tokenURI) {
    setStatus("Enter a token URI.", "error");
    return;
  }

  try {
    setStatus("Sending mint transaction...");
    const tx = await myNFT.connect(signer).mintNFT(to, tokenURI);
    const receipt = await tx.wait();

    const transferEvent = receipt.events?.find((event) => event.event === "Transfer");
    const tokenId = transferEvent ? transferEvent.args.tokenId.toString() : "0";
    setStatus(`Minted NFT token ${tokenId}`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Mint transaction failed.", "error");
  }
}

async function approveNFT() {
  if (!myNFT || !nftAuction) {
    setStatus("Load contracts before approving.", "error");
    return;
  }

  const tokenId = document.getElementById("approveTokenId").value.trim();
  if (tokenId === "" || isNaN(tokenId)) {
    setStatus("Enter a valid token ID.", "error");
    return;
  }

  try {
    setStatus("Sending approval transaction...");
    const tx = await myNFT.connect(signer).approve(nftAuction.address, tokenId);
    await tx.wait();
    setStatus(`Approved NFT ${tokenId} for auction contract.`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Approval failed.", "error");
  }
}

async function createAuction() {
  if (!nftAuction) {
    setStatus("Load contracts before creating an auction.", "error");
    return;
  }

  const tokenId = document.getElementById("auctionTokenId").value.trim();
  const startPrice = document.getElementById("auctionStartPrice").value.trim();
  const duration = document.getElementById("auctionDuration").value.trim();

  if (tokenId === "" || isNaN(tokenId)) {
    setStatus("Enter a valid token ID.", "error");
    return;
  }

  if (!startPrice || isNaN(startPrice)) {
    setStatus("Enter a valid start price.", "error");
    return;
  }

  if (!duration || isNaN(duration) || Number(duration) <= 0) {
    setStatus("Enter a valid duration.", "error");
    return;
  }

  try {
    setStatus("Creating auction...");
    const price = ethers.utils.parseEther(startPrice);
    const tx = await nftAuction.connect(signer).createAuction(myNFT.address, tokenId, price, duration);
    await tx.wait();
    setStatus(`Auction created for token ${tokenId}.`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Auction creation failed.", "error");
  }
}

async function placeBid() {
  if (!nftAuction) {
    setStatus("Load contracts before bidding.", "error");
    return;
  }

  const auctionId = document.getElementById("bidAuctionId").value.trim();
  const bidAmount = document.getElementById("bidAmount").value.trim();

  if (auctionId === "" || isNaN(auctionId)) {
    setStatus("Enter a valid auction ID.", "error");
    return;
  }

  if (!bidAmount || isNaN(bidAmount)) {
    setStatus("Enter a valid bid amount.", "error");
    return;
  }

  try {
    setStatus("Sending bid...");
    const value = ethers.utils.parseEther(bidAmount);
    const tx = await nftAuction.connect(signer).placeBid(auctionId, { value });
    await tx.wait();
    setStatus(`Bid of ${bidAmount} ETH placed on auction ${auctionId}.`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Bid failed.", "error");
  }
}

async function endAuction() {
  if (!nftAuction) {
    setStatus("Load contracts before ending an auction.", "error");
    return;
  }

  const auctionId = document.getElementById("endAuctionId").value.trim();
  if (auctionId === "" || isNaN(auctionId)) {
    setStatus("Enter a valid auction ID.", "error");
    return;
  }

  try {
    setStatus("Ending auction...");
    const tx = await nftAuction.connect(signer).endAuction(auctionId);
    await tx.wait();
    setStatus(`Auction ${auctionId} ended successfully.`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Ending auction failed.", "error");
  }
}

async function queryToken() {
  if (!myNFT) {
    setStatus("Load contracts before querying token info.", "error");
    return;
  }

  const tokenId = document.getElementById("queryTokenId").value.trim();
  if (tokenId === "" || isNaN(tokenId)) {
    setStatus("Enter a valid token ID.", "error");
    return;
  }

  try {
    setStatus("Fetching token details...");
    const owner = await myNFT.ownerOf(tokenId);
    const uri = await myNFT.tokenURI(tokenId);
    tokenDetailsEl.textContent = `Owner: ${owner}\nToken URI: ${uri}`;
    setStatus("Token details loaded.", "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Failed to fetch token details.", "error");
    tokenDetailsEl.textContent = "";
  }
}

async function queryAuction() {
  if (!nftAuction) {
    setStatus("Load contracts before querying auction info.", "error");
    return;
  }

  const auctionId = document.getElementById("queryAuctionId").value.trim();
  if (auctionId === "" || isNaN(auctionId)) {
    setStatus("Enter a valid auction ID.", "error");
    return;
  }

  try {
    setStatus("Fetching auction details...");
    const auction = await nftAuction.auctions(auctionId);
    auctionDetailsEl.textContent =
      `NFT: ${auction.nftAddress}\n` +
      `Token ID: ${auction.tokenId.toString()}\n` +
      `Seller: ${auction.seller}\n` +
      `Start Price: ${ethers.utils.formatEther(auction.startPrice)} ETH\n` +
      `Highest Bid: ${ethers.utils.formatEther(auction.highestBid)} ETH\n` +
      `Highest Bidder: ${auction.highestBidder}\n` +
      `Start Time: ${new Date(auction.startTime.toNumber() * 1000).toLocaleString()}\n` +
      `End Time: ${new Date(auction.endTime.toNumber() * 1000).toLocaleString()}\n` +
      `Ended: ${auction.ended}\n` +
      `Canceled: ${auction.canceled}`;
    setStatus("Auction details loaded.", "success");
  } catch (error) {
    console.error(error);
    setStatus(error?.message || "Failed to fetch auction details.", "error");
    auctionDetailsEl.textContent = "";
  }
}

connectButton.addEventListener("click", connectWallet);
loadContractsButton.addEventListener("click", loadContracts);

const saveContractsButton = document.createElement("button");
saveContractsButton.textContent = "Save Addresses";
const contractSection = document.querySelector("section.card:nth-of-type(1)");
contractSection.querySelector(".button-row").appendChild(saveContractsButton);
saveContractsButton.addEventListener("click", () => {
  localStorage.setItem("myNFTAddress", document.getElementById("myNFTAddress").value.trim());
  localStorage.setItem("nftAuctionAddress", document.getElementById("nftAuctionAddress").value.trim());
  setStatus("Saved contract addresses.", "success");
});

const loadSavedButton = document.createElement("button");
loadSavedButton.textContent = "Load Saved";
contractSection.querySelector(".button-row").appendChild(loadSavedButton);
loadSavedButton.addEventListener("click", () => {
  const myNFTAddress = localStorage.getItem("myNFTAddress") || "";
  const nftAuctionAddress = localStorage.getItem("nftAuctionAddress") || "";
  document.getElementById("myNFTAddress").value = myNFTAddress;
  document.getElementById("nftAuctionAddress").value = nftAuctionAddress;
  updateContractSummary();
  setStatus("Loaded saved contract addresses.", "success");
});

mintButton.addEventListener("click", mintNFT);
approveButton.addEventListener("click", approveNFT);
createAuctionButton.addEventListener("click", createAuction);
bidButton.addEventListener("click", placeBid);
endAuctionButton.addEventListener("click", endAuction);
queryTokenButton.addEventListener("click", queryToken);
queryAuctionButton.addEventListener("click", queryAuction);

window.addEventListener("load", () => {
  const myNFTAddress = localStorage.getItem("myNFTAddress") || "";
  const nftAuctionAddress = localStorage.getItem("nftAuctionAddress") || "";
  document.getElementById("myNFTAddress").value = myNFTAddress;
  document.getElementById("nftAuctionAddress").value = nftAuctionAddress;
  updateContractSummary();
});
