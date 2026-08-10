// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";

/// @title MyNFT
/// @notice Simple ERC-721 NFT contract with URI metadata and royalty support.
contract MyNFT is ERC721URIStorage, Ownable, ERC2981 {

    /// @dev Incremental token id counter for minting new NFTs.
    uint256 private _tokenIds;

    /// @dev Set the NFT name, symbol, owner, and default royalty info.
    constructor(address royaltyReceiver, uint96 royaltyFeeNumerator)
        ERC721("MyNFT", "MNFT")
        Ownable(msg.sender)
    {
        _setDefaultRoyalty(royaltyReceiver, royaltyFeeNumerator);
    }

    /// @notice Mint a new NFT with a metadata URI.
    /// @dev Only the contract owner may mint.
    /// @param to Recipient address for the freshly minted NFT.
    /// @param tokenURI Metadata URI to store on-chain for the token.
    /// @return The newly minted token ID.
    function mintNFT(address to, string memory tokenURI)
        public
        onlyOwner
        returns (uint256)
    {
        uint256 newTokenId = _tokenIds;

        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);

        _tokenIds++;

        return newTokenId;
    }

    /// @notice Support interface detection for ERC721 and ERC2981.
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
