// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract NFTAuction is Ownable, ReentrancyGuard {
    /// @dev Auction data structure for each listed NFT.
    struct Auction {
        address nftAddress;
        uint256 tokenId;
        address seller;
        uint256 startPrice;
        uint256 highestBid;
        address highestBidder;
        uint256 startTime;
        uint256 endTime;
        bool ended;
        bool canceled;
    }

    /// @notice Mapping from auction id to auction state.
    mapping(uint256 => Auction) public auctions;
    /// @notice Counter for the next auction id.
    uint256 public auctionCounter;
    /// @notice Address that receives platform fees.
    address public platformFeeRecipient;
    /// @notice Platform fee in basis points (10000 = 100%).
    uint256 public platformFeePercentage;

    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed nftAddress,
        uint256 indexed tokenId,
        address seller,
        uint256 startPrice,
        uint256 endTime
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );

    event AuctionEnded(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 amount
    );

    event AuctionCanceled(uint256 indexed auctionId);

    /// @dev Set the initial platform fee recipient and fee percentage.
    constructor(address feeRecipient, uint256 feePercentage) Ownable(msg.sender) {
        platformFeeRecipient = feeRecipient;
        platformFeePercentage = feePercentage;
    }

    /// @notice Create a new auction by transferring the NFT into this contract.
    /// @param nftAddress The ERC721 contract address for the NFT.
    /// @param tokenId The token ID being auctioned.
    /// @param startPrice Minimum starting bid in wei.
    /// @param durationInHours Auction duration in hours.
    function createAuction(
        address nftAddress,
        uint256 tokenId,
        uint256 startPrice,
        uint256 durationInHours
    ) external nonReentrant {
        require(startPrice > 0, "Start price must be greater than 0");
        require(durationInHours > 0, "Duration must be greater than 0");

        // Transfer NFT to contract
        IERC721(nftAddress).transferFrom(msg.sender, address(this), tokenId);

        uint256 auctionId = auctionCounter;
        auctionCounter++;

        auctions[auctionId] = Auction({
            nftAddress: nftAddress,
            tokenId: tokenId,
            seller: msg.sender,
            startPrice: startPrice,
            highestBid: 0,
            highestBidder: address(0),
            startTime: block.timestamp,
            endTime: block.timestamp + (durationInHours * 1 hours),
            ended: false,
            canceled: false
        });

        emit AuctionCreated(
            auctionId,
            nftAddress,
            tokenId,
            msg.sender,
            startPrice,
            auctions[auctionId].endTime
        );
    }

    /// @notice Place a bid for an active auction.
    /// @param auctionId The auction id to bid on.
    function placeBid(uint256 auctionId) external payable nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(!auction.ended, "Auction has ended");
        require(!auction.canceled, "Auction was canceled");
        require(block.timestamp < auction.endTime, "Auction time expired");
        require(
            msg.value > auction.highestBid && msg.value >= auction.startPrice,
            "Bid must be higher than current highest bid"
        );

        // Refund previous bidder
        if (auction.highestBidder != address(0)) {
            (bool success, ) = auction.highestBidder.call{
                value: auction.highestBid
            }("");
            require(success, "Refund failed");
        }

        auction.highestBid = msg.value;
        auction.highestBidder = msg.sender;

        emit BidPlaced(auctionId, msg.sender, msg.value);
    }

    /// @notice End a finished auction and transfer the NFT to the winner.
    /// @param auctionId The auction id to close.
    function endAuction(uint256 auctionId) external nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(!auction.ended, "Auction already ended");
        require(!auction.canceled, "Auction was canceled");
        require(
            block.timestamp >= auction.endTime,
            "Auction has not ended yet"
        );

        auction.ended = true;

        if (auction.highestBidder != address(0)) {
            // Transfer NFT to winner
            IERC721(auction.nftAddress).transferFrom(
                address(this),
                auction.highestBidder,
                auction.tokenId
            );

            // Calculate and transfer fees
            uint256 platformFee = (auction.highestBid *
                platformFeePercentage) / 10000;
            uint256 sellerAmount = auction.highestBid - platformFee;

            if (platformFee > 0) {
                (bool feeSuccess, ) = platformFeeRecipient.call{
                    value: platformFee
                }("");
                require(feeSuccess, "Platform fee transfer failed");
            }

            (bool sellerSuccess, ) = auction.seller.call{
                value: sellerAmount
            }("");
            require(sellerSuccess, "Seller payment failed");

            emit AuctionEnded(auctionId, auction.highestBidder, auction.highestBid);
        } else {
            // No bids - return NFT to seller
            IERC721(auction.nftAddress).transferFrom(
                address(this),
                auction.seller,
                auction.tokenId
            );
        }
    }

    /// @notice Cancel an auction and return assets to their owners.
    /// @param auctionId The auction id to cancel.
    function cancelAuction(uint256 auctionId) external nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(auction.seller == msg.sender || msg.sender == owner(), "Not authorized");
        require(!auction.ended, "Auction has ended");
        require(!auction.canceled, "Auction already canceled");

        auction.canceled = true;

        // Return NFT to seller
        IERC721(auction.nftAddress).transferFrom(
            address(this),
            auction.seller,
            auction.tokenId
        );

        // Refund bidder if there are bids
        if (auction.highestBidder != address(0)) {
            (bool success, ) = auction.highestBidder.call{
                value: auction.highestBid
            }("");
            require(success, "Refund failed");
        }

        emit AuctionCanceled(auctionId);
    }

    /// @notice Update platform fee recipient and fee rate.
    /// @dev Only the contract owner may call this.
    /// @param newRecipient The new address to receive platform fees.
    /// @param newFeePercentage Fee rate in basis points (max 1000 = 10%).
    function updatePlatformFee(address newRecipient, uint256 newFeePercentage)
        external
        onlyOwner
    {
        require(newFeePercentage <= 1000, "Fee cannot exceed 10%");
        platformFeeRecipient = newRecipient;
        platformFeePercentage = newFeePercentage;
    }

    function getAuction(uint256 auctionId)
        external
        view
        returns (Auction memory)
    {
        return auctions[auctionId];
    }
}
