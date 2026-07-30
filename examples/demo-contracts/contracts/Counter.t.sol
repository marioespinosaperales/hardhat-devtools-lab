// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Counter} from "./Counter.sol";
import {Test} from "forge-std/Test.sol";

contract CounterTest is Test {
    Counter counter;

    function setUp() public {
        counter = new Counter();
    }

    function test_InitialValue() public view {
        require(counter.x() == 0, "Initial value should be 0");
    }

    function test_Inc() public {
        counter.inc();
        require(counter.x() == 1, "x should be 1");
    }

    function test_IncByZero() public {
        vm.expectRevert();
        counter.incBy(0);
    }
}
