// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {QuestBadge} from "./QuestBadge.sol";

/// @title FlashGuess — commit-reveal number guessing game (1-100).
/// @notice Operator opens a round with keccak256(abi.encode(secret, salt)).
///         Players guess via tx (instant pre-confirmation via GIWA flashblocks).
///         Operator reveals in a later block. 3 wins => FLASH_GUESS_WIN badge minted.
contract FlashGuess {
    QuestBadge public immutable badge;
    address public owner;

    struct Round {
        bytes32 commit;      // keccak256(abi.encode(secret, salt))
        uint256 openedBlock;
        uint256 secret;      // set on reveal (0 until revealed)
        bool revealed;
    }

    uint256 public currentRoundId;
    mapping(uint256 => Round) public rounds;
    mapping(uint256 => mapping(address => uint256)) public guesses;
    mapping(uint256 => address[]) public roundPlayers;
    mapping(address => uint256) public wins;
    mapping(address => bool) public badgeGranted;

    uint256 public constant WINS_FOR_BADGE = 3;
    uint256 public constant MIN_REVEAL_DELAY = 1;

    error NotOwner();
    error InvalidGuess();
    error RoundNotOpen();
    error AlreadyGuessed();
    error RevealTooEarly();
    error RevealMismatch();
    error RoundAlreadyRevealed();

    event RoundOpened(uint256 indexed roundId, bytes32 commit, uint256 openedBlock);
    event Guessed(uint256 indexed roundId, address indexed player, uint256 guess);
    event RoundRevealed(uint256 indexed roundId, uint256 secret, uint256 winners);
    event WinRecorded(address indexed player, uint256 indexed totalWins);
    event BadgeGranted(address indexed player);

    // ---- leaderboard: top winners by win count ----
    address[] public leaderboard;
    mapping(address => bool) private _onLeaderboard;
    uint256 public constant LEADERBOARD_SIZE = 10;

    function leaderboardSize() external view returns (uint256) {
        return leaderboard.length;
    }

    /// @notice Top winners by win count (unsorted entries; sort client-side).
    ///         New winners are appended until LEADERBOARD_SIZE entries exist,
    ///         after which a new winner only enters if they beat the current minimum.
    function getLeaderboard() external view returns (address[] memory entries, uint256[] memory winCounts) {
        uint256 n = leaderboard.length;
        entries = new address[](n);
        winCounts = new uint256[](n);
        for (uint256 i = 0; i < n; i++) {
            entries[i] = leaderboard[i];
            winCounts[i] = wins[entries[i]];
        }
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address badgeAddr) {
        badge = QuestBadge(badgeAddr);
        owner = msg.sender;
    }

    /// @notice Operator opens a new round committing to a secret 1-100.
    function openRound(bytes32 commit) external onlyOwner returns (uint256 roundId) {
        roundId = ++currentRoundId;
        rounds[roundId] = Round({commit: commit, openedBlock: block.number, secret: 0, revealed: false});
        emit RoundOpened(roundId, commit, block.number);
    }

    /// @notice Player guesses 1-100 (one guess per player per round).
    function guess(uint256 roundId, uint256 number) external {
        Round storage r = rounds[roundId];
        if (roundId == 0 || roundId > currentRoundId) revert RoundNotOpen();
        if (r.revealed) revert RoundAlreadyRevealed();
        if (number < 1 || number > 100) revert InvalidGuess();
        if (guesses[roundId][msg.sender] != 0) revert AlreadyGuessed();
        guesses[roundId][msg.sender] = number;
        roundPlayers[roundId].push(msg.sender);
        emit Guessed(roundId, msg.sender, number);
    }

    /// @notice Operator reveals the secret. Players whose guess == secret win.
    function revealRound(uint256 roundId, uint256 secret, bytes32 salt) external onlyOwner {
        Round storage r = rounds[roundId];
        if (roundId == 0 || roundId > currentRoundId) revert RoundNotOpen();
        if (r.revealed) revert RoundAlreadyRevealed();
        if (block.number < r.openedBlock + MIN_REVEAL_DELAY) revert RevealTooEarly();
        if (secret < 1 || secret > 100) revert InvalidGuess();
        if (keccak256(abi.encode(secret, salt)) != r.commit) revert RevealMismatch();

        r.secret = secret;
        r.revealed = true;

        address[] memory players = roundPlayers[roundId];
        uint256 nWinners;
        for (uint256 i = 0; i < players.length; i++) {
            if (guesses[roundId][players[i]] == secret) {
                _recordWin(players[i]);
                nWinners++;
            }
        }
        emit RoundRevealed(roundId, secret, nWinners);
    }

    /// @notice Did `player` win round `roundId`?
    function isWinner(uint256 roundId, address player) external view returns (bool) {
        return rounds[roundId].revealed && guesses[roundId][player] == rounds[roundId].secret;
    }

    function _recordWin(address player) internal {
        wins[player]++;
        emit WinRecorded(player, wins[player]);
        _updateLeaderboard(player);
        if (wins[player] >= WINS_FOR_BADGE && !badgeGranted[player]) {
            badgeGranted[player] = true;
            try badge.mint(player, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN)) {
                emit BadgeGranted(player);
            } catch {
                // badge mint failed (e.g. already held); ignore
            }
        }
    }

    function _updateLeaderboard(address player) internal {
        if (_onLeaderboard[player]) return;
        if (leaderboard.length < LEADERBOARD_SIZE) {
            leaderboard.push(player);
            _onLeaderboard[player] = true;
            return;
        }
        // full: replace the weakest entry if this player beats it
        uint256 weakestIdx;
        uint256 weakestWins = type(uint256).max;
        for (uint256 i = 0; i < leaderboard.length; i++) {
            uint256 w = wins[leaderboard[i]];
            if (w < weakestWins) {
                weakestWins = w;
                weakestIdx = i;
            }
        }
        if (wins[player] > weakestWins) {
            _onLeaderboard[leaderboard[weakestIdx]] = false;
            leaderboard[weakestIdx] = player;
            _onLeaderboard[player] = true;
        }
    }
}
