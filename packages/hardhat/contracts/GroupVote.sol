// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Records one public vote for each wallet address on a fixed proposal.
contract GroupVote {
    string private constant PROPOSAL = unicode"Проводить разбор учебных проектов по пятницам?";
    uint256 private votesFor;
    uint256 private votesAgainst;
    mapping(address => bool) private voted;

    event VoteCast(address indexed voter, bool inFavor);

    function getResults() external view returns (string memory proposal, uint256 inFavor, uint256 against) {
        return (PROPOSAL, votesFor, votesAgainst);
    }

    function hasVoted(address voter) external view returns (bool) {
        return voted[voter];
    }

    function vote(bool inFavor) external {
        require(!voted[msg.sender], "Already voted");
        voted[msg.sender] = true;

        if (inFavor) {
            votesFor += 1;
        } else {
            votesAgainst += 1;
        }

        emit VoteCast(msg.sender, inFavor);
    }
}
