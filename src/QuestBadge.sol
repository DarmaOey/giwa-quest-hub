// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title QuestBadge — minimal soulbound ERC-721 quest badge for Giwa Quest Hub.
/// @notice One badge per (holder, questType). Transfers and approvals always revert.
contract QuestBadge is ERC721, Ownable {
    enum QuestType {
        WELCOME,          // 0 — first interaction / connect + signature
        FLASH_GUESS_WIN,  // 1 — won FlashGuess >= 3 times
        EXPLORER          // 2 — >= N interactions on Giwa
    }

    uint256 public nextTokenId = 1;

    mapping(address => mapping(uint8 => bool)) public hasBadge;
    mapping(uint256 => uint8) public tokenQuest;
    mapping(uint8 => uint256) public mintedByQuest;

    error Soulbound();
    error AlreadyHasBadge();
    error NotAuthorized();

    event BadgeMinted(address indexed to, uint8 indexed questType, uint256 indexed tokenId);

    mapping(address => bool) public authorized; // e.g. FlashGuess game contract

    constructor() ERC721("Giwa Quest Badge", "GQB") Ownable(msg.sender) {}

    function setAuthorized(address game, bool ok) external onlyOwner {
        authorized[game] = ok;
    }

    /// @notice Mint a quest badge. `to` must not already hold `questType`.
    ///         Callable by owner (game/quest granters) or self-mint for WELCOME.
    function mint(address to, uint8 questType) external {
        if (questType > uint8(QuestType.EXPLORER)) revert("invalid quest type");
        if (hasBadge[to][questType]) revert AlreadyHasBadge();
        if (msg.sender != owner() && !authorized[msg.sender]) {
            // WELCOME badge can be self-minted by anyone; other quests need owner/game
            if (questType != uint8(QuestType.WELCOME) || msg.sender != to) {
                revert NotAuthorized();
            }
        }
        hasBadge[to][questType] = true;
        uint256 id = nextTokenId++;
        tokenQuest[id] = questType;
        mintedByQuest[questType]++;
        _safeMint(to, id);
        emit BadgeMinted(to, questType, id);
    }

    // ---- soulbound: revert all transfers/approvals ----
    function transferFrom(address, address, uint256) public pure override {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256) public pure override {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256, bytes memory) public pure override {
        revert Soulbound();
    }

    function approve(address, uint256) public pure override {
        revert Soulbound();
    }

    function setApprovalForAll(address, bool) public pure override {
        revert Soulbound();
    }

    /// @notice On-chain metadata: ERC-721 tokenURI with in-contract SVG image.
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        uint8 q = tokenQuest[tokenId];
        string memory questName;
        if (q == uint8(QuestType.WELCOME)) questName = "WELCOME";
        else if (q == uint8(QuestType.FLASH_GUESS_WIN)) questName = "FLASH_GUESS_WIN";
        else questName = "EXPLORER";
        string memory json = string(
            abi.encodePacked(
                '{"name":"Giwa Quest Badge: ',
                questName,
                '","description":"Soulbound quest badge on GIWA Sepolia (chain 91342)","external_url":"https://sepolia-explorer.giwa.io","image":"',
                _svgDataUri(q),
                '","attributes":[{"trait_type":"quest","value":"',
                questName,
                '"}]}'
            )
        );
        return string(abi.encodePacked("data:application/json;base64,", _base64(bytes(json))));
    }

    /// @notice Per-quest on-chain SVG, GIWA dark theme (#0b0d12 bg, white art).
    function _svgDataUri(uint8 q) internal pure returns (string memory) {
        string memory motif;
        if (q == uint8(QuestType.WELCOME)) {
            // simplified GIWA-like motif: two stacked curved bars
            motif = string(
                abi.encodePacked(
                    '<path d="M70 130 Q160 92 250 130" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round"/>',
                    '<path d="M70 170 Q160 132 250 170" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.75"/>'
                )
            );
        } else if (q == uint8(QuestType.FLASH_GUESS_WIN)) {
            // lightning bolt motif
            motif = string(
                abi.encodePacked(
                    '<polygon points="170,60 118,170 158,170 138,240 226,130 178,130 200,60" fill="#ffffff"/>'
                )
            );
        } else {
            // compass motif
            motif = string(
                abi.encodePacked(
                    '<circle cx="160" cy="150" r="72" stroke="#ffffff" stroke-width="8" fill="none"/>',
                    '<polygon points="160,92 184,150 160,208 136,150" fill="#ffffff"/>',
                    '<circle cx="160" cy="150" r="10" fill="#0b0d12"/>'
                )
            );
        }
        string memory svg = string(
            abi.encodePacked(
                '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">',
                '<rect width="320" height="320" rx="24" fill="#0b0d12"/>',
                '<rect x="10" y="10" width="300" height="300" rx="18" fill="none" stroke="#232a3d" stroke-width="3"/>',
                motif,
                '<text x="160" y="292" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#8b93a7">GIWA QUEST BADGE</text>',
                "</svg>"
            )
        );
        return string(
            abi.encodePacked("data:image/svg+xml;base64,", _base64(bytes(svg)))
        );
    }

    // minimal base64 encoder (no library dependency)
    function _base64(bytes memory data) internal pure returns (string memory) {
        string memory TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        uint256 len = data.length;
        if (len == 0) return "";
        uint256 outLen = 4 * ((len + 2) / 3);
        bytes memory out = new bytes(outLen);
        uint256 j;
        for (uint256 i = 0; i < len; i += 3) {
            uint256 b0 = uint256(uint8(data[i]));
            uint256 b1 = i + 1 < len ? uint256(uint8(data[i + 1])) : 0;
            uint256 b2 = i + 2 < len ? uint256(uint8(data[i + 2])) : 0;
            uint256 chunk = (b0 << 16) | (b1 << 8) | b2;
            out[j++] = bytes(TABLE)[(chunk >> 18) & 63];
            out[j++] = bytes(TABLE)[(chunk >> 12) & 63];
            out[j++] = i + 1 < len ? bytes(TABLE)[(chunk >> 6) & 63] : bytes1("=");
            out[j++] = i + 2 < len ? bytes(TABLE)[chunk & 63] : bytes1("=");
        }
        return string(out);
    }

    // block base64URL variants? not needed; standard b64 only.
}
