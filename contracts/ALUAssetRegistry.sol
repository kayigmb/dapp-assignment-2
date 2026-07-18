// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract ALUAssetRegistry is ERC721 {
    struct AssetMetadata {
        string name;
        string fileType;
        bytes32 contentHash;
        address registrant;
        uint256 timestamp;
    }

    mapping(uint256 => AssetMetadata) private _assets;
    mapping(bytes32 => bool) public hashRegistered;

    uint256 private _nextTokenId = 1;

    event AssetRegistered(
        uint256 indexed tokenId,
        address indexed registrant,
        bytes32 indexed contentHash,
        string name,
        string fileType,
        uint256 timestamp
    );

    constructor() ERC721("ALU Asset Registry", "ALUASSET") {}

    function registerAsset(
        string calldata name,
        string calldata fileType,
        bytes32 contentHash
    ) external returns (uint256 tokenId) {
        require(!hashRegistered[contentHash], "Asset already registered");

        tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);

        _assets[tokenId] = AssetMetadata({
            name: name,
            fileType: fileType,
            contentHash: contentHash,
            registrant: msg.sender,
            timestamp: block.timestamp
        });
        hashRegistered[contentHash] = true;

        emit AssetRegistered(
            tokenId,
            msg.sender,
            contentHash,
            name,
            fileType,
            block.timestamp
        );
    }

    function verifyLogoIntegrity(
        uint256 tokenId,
        bytes32 contentHash
    ) external view returns (bool authentic, string memory message) {
        require(_exists(tokenId), "Token does not exist");

        if (_assets[tokenId].contentHash == contentHash) {
            return (true, "Logo is authentic.");
        }
        return (false, "Warning: logo does not match.");
    }

    function getAsset(
        uint256 tokenId
    ) external view returns (AssetMetadata memory) {
        require(_exists(tokenId), "Token does not exist");
        return _assets[tokenId];
    }

    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }
}
