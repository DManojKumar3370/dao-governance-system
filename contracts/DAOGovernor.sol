// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DAOGovernor {
    event OffchainVoteResultSubmitted(
        uint256 indexed proposalId,
        bool passed
    );

    function submitOffchainVoteResult(
        uint256 proposalId,
        bool passed
    ) public {
        emit OffchainVoteResultSubmitted(proposalId, passed);
    }
}
