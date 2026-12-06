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

    /// @notice Per-quest on-chain SVG: GIWA dark theme, official Giwa wing mark,
    ///         gradient frame, glow accents, quest label plate.
    function _svgDataUri(uint8 q) internal pure returns (string memory) {
        // official Giwa wing mark (from giwa-icon.svg, 129x129 box), scaled 0.87 -> 112px
        string memory giwaMark = string(
            abi.encodePacked(
                "<g transform='translate(104 22) scale(0.87)' fill='url(#acc)'>",
                "<path d='M36.4741 30.6603C37.3935 29.5121 39.0582 29.3205 40.2798 30.14C46.6303 34.4004 54.7101 37.1723 64.177 37.1723C73.779 37.1722 82.2813 34.4146 88.6126 30.171C89.8462 29.3442 91.5311 29.5309 92.4563 30.6925L103.46 44.507C103.77 44.8965 103.705 45.4642 103.31 45.7663C92.8709 53.7364 79.0447 58.3873 64.177 58.3873C49.1513 58.3873 35.7635 53.4104 25.55 45.7663C25.1476 45.4652 25.0799 44.8913 25.394 44.4989L36.4741 30.6603Z'/>",
                "<path d='M36.4741 98.5233C37.3935 99.6715 39.0582 99.863 40.2798 99.0436C46.6303 94.7832 54.7101 92.0113 64.177 92.0113C73.779 92.0113 82.2813 94.769 88.6126 99.0126C89.8462 99.8394 91.5311 99.6527 92.4563 98.4911L103.46 84.6766C103.77 84.2871 103.705 83.7194 103.31 83.4172C92.8709 75.4472 79.0447 70.7963 64.177 70.7963C49.1513 70.7963 35.7635 75.7732 25.55 83.4173C25.1476 83.7184 25.0799 84.2923 25.394 84.6847L36.4741 98.5233Z'/>",
                '</g>'
            )
        );
        string memory motif;
        string memory label;
        if (q == uint8(QuestType.WELCOME)) {
            label = 'WELCOME';
            motif = string(
                abi.encodePacked(
                    "<g filter='url(#glow)'>",
                    "<path d='M96 156 Q160 122 224 156' stroke='url(#acc)' stroke-width='12' fill='none' stroke-linecap='round'/>",
                    "<path d='M78 192 Q160 150 242 192' stroke='#ffffff' stroke-width='10' fill='none' stroke-linecap='round' opacity='0.8'/>",
                    "<path d='M108 220 Q160 194 212 220' stroke='#6f86ff' stroke-width='8' fill='none' stroke-linecap='round' opacity='0.75'/>",
                    '</g>',
                    "<circle cx='160' cy='176' r='4' fill='#ffffff'/>",
                    "<circle cx='88' cy='166' r='3' fill='#8f5cff'/>",
                    "<circle cx='236' cy='210' r='3' fill='#4f7cff'/>"
                )
            );
        } else if (q == uint8(QuestType.FLASH_GUESS_WIN)) {
            label = 'FLASH GUESS';
            motif = string(
                abi.encodePacked(
                    "<g filter='url(#glow)'>",
                    "<polygon points='176,118 110,220 154,220 132,286 226,178 176,178 206,118' fill='url(#bolt)'/>",
                    '</g>',
                    "<polygon points='176,118 110,220 154,220 132,286 226,178 176,178 206,118' fill='none' stroke='#ffffff' stroke-width='2' opacity='0.6'/>"
                )
            );
        } else {
            label = 'EXPLORER';
            motif = string(
                abi.encodePacked(
                    "<g filter='url(#glow)'>",
                    "<circle cx='160' cy='196' r='62' stroke='url(#ring)' stroke-width='6' fill='none'/>",
                    "<line x1='160' y1='134' x2='160' y2='148' stroke='#ffffff' stroke-width='4'/>",
                    "<line x1='160' y1='244' x2='160' y2='258' stroke='#ffffff' stroke-width='4'/>",
                    "<line x1='98' y1='196' x2='112' y2='196' stroke='#ffffff' stroke-width='4'/>",
                    "<line x1='208' y1='196' x2='222' y2='196' stroke='#ffffff' stroke-width='4'/>",
                    "<polygon points='160,152 180,196 160,240 140,196' fill='url(#acc)'/>",
                    "<circle cx='160' cy='196' r='9' fill='#0b0d12' stroke='#ffffff' stroke-width='3'/>",
                    '</g>'
                )
            );
        }
        string memory svg = string(
            abi.encodePacked(
                "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320' viewBox='0 0 320 320'>",
                '<defs>',
                "<linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#0b0d12'/><stop offset='1' stop-color='#141c33'/></linearGradient>",
                "<linearGradient id='acc' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffffff'/><stop offset='1' stop-color='#a9bdff'/></linearGradient>",
                "<linearGradient id='ring' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#4f7cff'/><stop offset='1' stop-color='#8f5cff'/></linearGradient>",
                "<linearGradient id='bolt' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffe08a'/><stop offset='1' stop-color='#ff9d3c'/></linearGradient>",
                "<filter id='glow' x='-40%' y='-40%' width='180%' height='180%'><feGaussianBlur stdDeviation='5' result='b'/><feMerge><feMergeNode in='b'/><feMergeNode in='SourceGraphic'/></feMerge></filter>",
                '</defs>',
                "<rect width='320' height='320' rx='28' fill='url(#bg)'/>",
                "<rect x='7' y='7' width='306' height='306' rx='23' fill='none' stroke='url(#ring)' stroke-width='3' opacity='0.95'/>",
                giwaMark,
                motif,
                "<rect x='46' y='282' width='228' height='24' rx='12' fill='#1a2138'/>",
                "<text x='160' y='299' text-anchor='middle' font-family='Arial, sans-serif' font-size='13' font-weight='bold' letter-spacing='3' fill='#e6ecff'>",
                label,
                '</text>',
                "<text x='160' y='317' text-anchor='middle' font-family='Arial, sans-serif' font-size='9' letter-spacing='2' fill='#8b93a7'>GIWA SEPOLIA - 91342</text>",
                '</svg>'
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
