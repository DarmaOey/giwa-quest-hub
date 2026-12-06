// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {QuestBadge} from "../src/QuestBadge.sol";
import {FlashGuess} from "../src/FlashGuess.sol";

contract Deploy is Script {
    function run() external {
        vm.startBroadcast();
        QuestBadge badge = new QuestBadge();
        FlashGuess game = new FlashGuess(address(badge));
        badge.setAuthorized(address(game), true);
        vm.stopBroadcast();
    }
}
