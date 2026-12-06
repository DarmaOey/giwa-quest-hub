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

    /// @notice On-chain metadata: ERC-721 tokenURI built from quest type.
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        uint8 q = tokenQuest[tokenId];
        string memory questName;
        if (q == uint8(QuestType.WELCOME)) questName = "WELCOME";
        else if (q == uint8(QuestType.FLASH_GUESS_WIN)) questName = "FLASH_GUESS_WIN";
        else questName = "EXPLORER";
        return string(
            abi.encodePacked(
                "data:application/json;base64,",
                _base64(
                    bytes(
                        string(
                            abi.encodePacked(
                                '{"name":"Giwa Quest Badge: ',
                                questName,
                                '","description":"Soulbound quest badge on GIWA Sepolia (chain 91342)","external_url":"https://sepolia-explorer.giwa.io","attributes":[{"trait_type":"quest","value":"',
                                questName,
                                '"}]}'
                            )
                        )
                    )
                )
            )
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
