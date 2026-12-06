// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {QuestBadge} from "../src/QuestBadge.sol";
import {FlashGuess} from "../src/FlashGuess.sol";

contract FlashGuessTest is Test {
    QuestBadge badge;
    FlashGuess game;
    address player = makeAddr("player");
    address operator = makeAddr("operator");
    address deployer = makeAddr("deployer");

    function setUp() public {
        vm.prank(deployer);
        badge = new QuestBadge();
        vm.prank(operator);
        game = new FlashGuess(address(badge));
        vm.prank(deployer);
        badge.setAuthorized(address(game), true);
    }

    function _open(uint256 secret) internal returns (uint256 roundId) {
        bytes32 salt = keccak256(abi.encodePacked("salt", secret));
        bytes32 commit = keccak256(abi.encode(secret, salt));
        vm.prank(operator);
        roundId = game.openRound(commit);
    }

    function test_open_round() public {
        uint256 id = _open(42);
        assertEq(id, 1);
        (bytes32 c, uint256 openedBlock,, bool revealed) = game.rounds(1);
        assertEq(c, keccak256(abi.encode(42, keccak256(abi.encodePacked("salt", uint256(42))))));
        assertFalse(revealed);
    }

    function test_non_operator_cannot_open() public {
        vm.expectRevert(FlashGuess.NotOwner.selector);
        game.openRound(bytes32(uint256(1)));
    }

    function test_guess_and_reveal_win() public {
        uint256 id = _open(42);
        vm.prank(player);
        game.guess(id, 42);
        assertEq(game.guesses(id, player), 42);
        assertEq(game.wins(player), 0);

        vm.roll(block.number + 1);
        vm.prank(operator);
        game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        assertTrue(game.isWinner(id, player));
        assertEq(game.wins(player), 1);
    }

    function test_wrong_guess_loses() public {
        uint256 id = _open(42);
        vm.prank(player);
        game.guess(id, 7);
        vm.roll(block.number + 1);
        vm.prank(operator);
        game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        assertFalse(game.isWinner(id, player));
        assertEq(game.wins(player), 0);
    }

    function test_guess_out_of_range_reverts() public {
        uint256 id = _open(42);
        vm.prank(player);
        vm.expectRevert(FlashGuess.InvalidGuess.selector);
        game.guess(id, 101);
        vm.prank(player);
        vm.expectRevert(FlashGuess.InvalidGuess.selector);
        game.guess(id, 0);
    }

    function test_double_guess_reverts() public {
        uint256 id = _open(42);
        vm.prank(player);
        game.guess(id, 42);
        vm.prank(player);
        vm.expectRevert(FlashGuess.AlreadyGuessed.selector);
        game.guess(id, 43);
    }

    function test_guess_after_reveal_reverts() public {
        uint256 id = _open(42);
        vm.roll(block.number + 1);
        vm.prank(operator);
        game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        vm.prank(player);
        vm.expectRevert(FlashGuess.RoundAlreadyRevealed.selector);
        game.guess(id, 42);
    }

    function test_reveal_too_early_reverts() public {
        uint256 id = _open(42);
        vm.prank(operator);
        vm.expectRevert(FlashGuess.RevealTooEarly.selector);
        game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
    }

    function test_reveal_mismatch_reverts() public {
        uint256 id = _open(42);
        vm.roll(block.number + 1);
        vm.prank(operator);
        vm.expectRevert(FlashGuess.RevealMismatch.selector);
        game.revealRound(id, 43, keccak256(abi.encodePacked("salt", uint256(42))));
    }

    function test_three_wins_grant_badge() public {
        for (uint256 i = 0; i < 3; i++) {
            uint256 id = _open(42);
            vm.prank(player);
            game.guess(id, 42);
            vm.roll(block.number + 1);
            vm.prank(operator);
            game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        }
        assertEq(game.wins(player), 3);
        assertTrue(game.badgeGranted(player));
        assertTrue(badge.hasBadge(player, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN)));
        assertEq(badge.balanceOf(player), 1);
    }

    function test_badge_not_granted_before_three_wins() public {
        for (uint256 i = 0; i < 2; i++) {
            uint256 id = _open(42);
            vm.prank(player);
            game.guess(id, 42);
            vm.roll(block.number + 1);
            vm.prank(operator);
            game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        }
        assertEq(game.wins(player), 2);
        assertFalse(game.badgeGranted(player));
        assertFalse(badge.hasBadge(player, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN)));
    }

    function test_sbt_from_badge_win_cannot_transfer() public {
        for (uint256 i = 0; i < 3; i++) {
            uint256 id = _open(42);
            vm.prank(player);
            game.guess(id, 42);
            vm.roll(block.number + 1);
            vm.prank(operator);
            game.revealRound(id, 42, keccak256(abi.encodePacked("salt", uint256(42))));
        }
        uint256 tokenId = 1; // first badge minted
        vm.prank(player);
        vm.expectRevert(QuestBadge.Soulbound.selector);
        badge.transferFrom(player, address(0xBEEF), tokenId);
    }
}
