// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice Minimal demo contract for Hardhat DevTools plugins.
contract Counter {
    uint256 public x;

    event Increment(uint256 by);
    event Transfer(address indexed from, address indexed to, uint256 value);

    function inc() public {
        x += 1;
        emit Increment(1);
    }

    function incBy(uint256 by) public {
        require(by > 0, "incBy: increment should be positive");
        x += by;
        emit Increment(by);
    }

    /// @dev Emits a Transfer-shaped log for decoder demos (not an ERC-20).
    function ping(address to, uint256 value) public {
        emit Transfer(msg.sender, to, value);
    }
}
