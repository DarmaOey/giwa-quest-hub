// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {QuestBadge} from "../src/QuestBadge.sol";

contract QuestBadgeTest is Test {
    QuestBadge badge;
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        badge = new QuestBadge();
    }

    function test_owner_can_mint_welcome() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        assertTrue(badge.hasBadge(alice, uint8(QuestBadge.QuestType.WELCOME)));
        assertEq(badge.balanceOf(alice), 1);
        assertEq(badge.ownerOf(1), alice);
    }

    function test_welcome_self_mint() public {
        vm.prank(alice);
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        assertTrue(badge.hasBadge(alice, uint8(QuestBadge.QuestType.WELCOME)));
    }

    function test_non_owner_cannot_mint_non_welcome() public {
        vm.prank(alice);
        vm.expectRevert(QuestBadge.NotAuthorized.selector);
        badge.mint(alice, uint8(QuestBadge.QuestType.EXPLORER));
    }

    function test_authorized_game_can_mint_flash_guess_win() public {
        address game = makeAddr("game");
        badge.setAuthorized(game, true);
        vm.prank(game);
        badge.mint(alice, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN));
        assertTrue(badge.hasBadge(alice, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN)));
    }

    function test_unauthorized_game_cannot_mint() public {
        address game = makeAddr("game");
        vm.prank(game);
        vm.expectRevert(QuestBadge.NotAuthorized.selector);
        badge.mint(alice, uint8(QuestBadge.QuestType.FLASH_GUESS_WIN));
    }

    function test_owner_can_mint_explorer() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.EXPLORER));
        assertTrue(badge.hasBadge(alice, uint8(QuestBadge.QuestType.EXPLORER)));
    }

    function test_cannot_mint_same_quest_twice() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        vm.expectRevert(QuestBadge.AlreadyHasBadge.selector);
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
    }

    function test_invalid_quest_type_reverts() public {
        vm.expectRevert("invalid quest type");
        badge.mint(alice, 3);
    }

    function test_transfers_revert() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        vm.prank(alice);
        vm.expectRevert(QuestBadge.Soulbound.selector);
        badge.transferFrom(alice, bob, 1);
    }

    function test_safe_transfer_reverts() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        vm.prank(alice);
        vm.expectRevert(QuestBadge.Soulbound.selector);
        badge.safeTransferFrom(alice, bob, 1);
    }

    function test_approve_reverts() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        vm.prank(alice);
        vm.expectRevert(QuestBadge.Soulbound.selector);
        badge.approve(bob, 1);
    }

    function test_set_approval_for_all_reverts() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        vm.prank(alice);
        vm.expectRevert(QuestBadge.Soulbound.selector);
        badge.setApprovalForAll(bob, true);
    }

    function test_token_uri_is_onchain_json() public {
        badge.mint(alice, uint8(QuestBadge.QuestType.WELCOME));
        string memory uri = badge.tokenURI(1);
        assertEq(bytes(uri).length > 0, true);
        assertTrue(_startsWith(uri, "data:application/json;base64,"));
        assertTrue(bytes(uri).length > 40);
    }

    function _contains(string memory s, string memory needle) internal pure returns (bool) {
        return keccak2(s, needle);
    }

    function keccak2(string memory s, string memory needle) internal pure returns (bool) {
        bytes memory a = bytes(s);
        bytes memory b = bytes(needle);
        if (b.length > a.length) return false;
        for (uint256 i = 0; i <= a.length - b.length; i++) {
            bool ok = true;
            for (uint256 j = 0; j < b.length; j++) {
                if (a[i + j] != b[j]) {
                    ok = false;
                    break;
                }
            }
            if (ok) return true;
        }
        return false;
    }

    function _startsWith(string memory s, string memory prefix) internal pure returns (bool) {
        bytes memory a = bytes(s);
        bytes memory b = bytes(prefix);
        if (b.length > a.length) return false;
        for (uint256 i = 0; i < b.length; i++) {
            if (a[i] != b[i]) return false;
        }
        return true;
    }
}
