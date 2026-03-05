// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DAOTimelock {
    uint256 public minDelay;
    
    constructor(uint256 minDelay_) {
        minDelay = minDelay_;
    }
}
