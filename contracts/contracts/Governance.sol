// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Governance is ReentrancyGuard, Ownable {
    // Structs
    struct Proposal {
        uint256 id;
        address proposer;
        string title;
        string description;
        uint256 startTime;
        uint256 endTime;
        uint256 forVotes;
        uint256 againstVotes;
        bool executed;
        bool canceled;
        mapping(address => bool) hasVoted;
        mapping(address => uint256) votes;
    }
    
    struct ProposalParams {
        string title;
        string description;
        uint256 votingPeriod;
    }
    
    // State variables
    IERC20 public platformToken;
    uint256 public proposalCounter;
    uint256 public votingDelay = 1 days;
    uint256 public votingPeriod = 3 days;
    uint256 public quorumPercentage = 1000; // 10%
    uint256 public minProposalThreshold = 10000 * 10**18; // 10,000 tokens
    
    mapping(uint256 => Proposal) public proposals;
    mapping(address => uint256) public lastProposalTime;
    
    // Events
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        string title,
        uint256 startTime,
        uint256 endTime
    );
    
    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        bool support,
        uint256 votes
    );
    
    event ProposalExecuted(uint256 indexed proposalId);
    event ProposalCanceled(uint256 indexed proposalId);
    
    // Modifiers
    modifier onlyTokenHolders() {
        require(platformToken.balanceOf(msg.sender) > 0, "Must hold platform tokens");
        _;
    }
    
    modifier validProposal(uint256 _proposalId) {
        require(_proposalId < proposalCounter, "Invalid proposal ID");
        _;
    }
    
    modifier proposalActive(uint256 _proposalId) {
        Proposal storage proposal = proposals[_proposalId];
        require(
            block.timestamp >= proposal.startTime &&
            block.timestamp <= proposal.endTime,
            "Proposal not active"
        );
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.canceled, "Proposal canceled");
        _;
    }
    
    modifier proposalExecutable(uint256 _proposalId) {
        Proposal storage proposal = proposals[_proposalId];
        require(block.timestamp > proposal.endTime, "Voting still active");
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.canceled, "Proposal canceled");
        require(
            proposal.forVotes > proposal.againstVotes,
            "Proposal not passed"
        );
        require(
            (proposal.forVotes + proposal.againstVotes) >= 
            (platformToken.totalSupply() * quorumPercentage) / 10000,
            "Quorum not met"
        );
        _;
    }

    constructor(address _platformToken) {
        platformToken = IERC20(_platformToken);
    }

    // External functions
    function propose(ProposalParams memory _params) 
        external 
        onlyTokenHolders 
        nonReentrant 
    {
        require(
            platformToken.balanceOf(msg.sender) >= minProposalThreshold,
            "Insufficient tokens to propose"
        );
        require(
            block.timestamp >= lastProposalTime[msg.sender] + votingDelay,
            "Must wait before proposing again"
        );
        require(bytes(_params.title).length > 0, "Title required");
        require(bytes(_params.description).length > 0, "Description required");
        require(_params.votingPeriod > 0, "Invalid voting period");
        
        uint256 proposalId = proposalCounter;
        Proposal storage proposal = proposals[proposalId];
        
        proposal.id = proposalId;
        proposal.proposer = msg.sender;
        proposal.title = _params.title;
        proposal.description = _params.description;
        proposal.startTime = block.timestamp + votingDelay;
        proposal.endTime = block.timestamp + votingDelay + _params.votingPeriod;
        proposal.executed = false;
        proposal.canceled = false;
        
        lastProposalTime[msg.sender] = block.timestamp;
        proposalCounter++;
        
        emit ProposalCreated(
            proposalId,
            msg.sender,
            _params.title,
            proposal.startTime,
            proposal.endTime
        );
    }
    
    function vote(uint256 _proposalId, bool _support) 
        external 
        onlyTokenHolders 
        validProposal(_proposalId)
        proposalActive(_proposalId)
    {
        Proposal storage proposal = proposals[_proposalId];
        require(!proposal.hasVoted[msg.sender], "Already voted");
        
        uint256 votes = platformToken.balanceOf(msg.sender);
        require(votes > 0, "No voting power");
        
        proposal.hasVoted[msg.sender] = true;
        proposal.votes[msg.sender] = votes;
        
        if (_support) {
            proposal.forVotes += votes;
        } else {
            proposal.againstVotes += votes;
        }
        
        emit VoteCast(_proposalId, msg.sender, _support, votes);
    }
    
    function executeProposal(uint256 _proposalId) 
        external 
        validProposal(_proposalId)
        proposalExecutable(_proposalId)
    {
        Proposal storage proposal = proposals[_proposalId];
        proposal.executed = true;
        
        // Here you would implement the actual proposal execution logic
        // For now, we'll just mark it as executed
        
        emit ProposalExecuted(_proposalId);
    }
    
    function cancelProposal(uint256 _proposalId) 
        external 
        validProposal(_proposalId)
    {
        Proposal storage proposal = proposals[_proposalId];
        require(
            msg.sender == proposal.proposer || msg.sender == owner(),
            "Not authorized to cancel"
        );
        require(!proposal.executed, "Proposal already executed");
        require(!proposal.canceled, "Proposal already canceled");
        
        proposal.canceled = true;
        
        emit ProposalCanceled(_proposalId);
    }
    
    // Admin functions
    function setVotingDelay(uint256 _delay) external onlyOwner {
        votingDelay = _delay;
    }
    
    function setVotingPeriod(uint256 _period) external onlyOwner {
        votingPeriod = _period;
    }
    
    function setQuorumPercentage(uint256 _percentage) external onlyOwner {
        require(_percentage <= 5000, "Quorum too high"); // Max 50%
        quorumPercentage = _percentage;
    }
    
    function setMinProposalThreshold(uint256 _threshold) external onlyOwner {
        minProposalThreshold = _threshold;
    }
    
    // View functions
    function getProposal(uint256 _proposalId) external view returns (
        uint256 id,
        address proposer,
        string memory title,
        string memory description,
        uint256 startTime,
        uint256 endTime,
        uint256 forVotes,
        uint256 againstVotes,
        bool executed,
        bool canceled
    ) {
        require(_proposalId < proposalCounter, "Invalid proposal ID");
        Proposal storage proposal = proposals[_proposalId];
        return (
            proposal.id,
            proposal.proposer,
            proposal.title,
            proposal.description,
            proposal.startTime,
            proposal.endTime,
            proposal.forVotes,
            proposal.againstVotes,
            proposal.executed,
            proposal.canceled
        );
    }
    
    function hasVoted(uint256 _proposalId, address _voter) external view returns (bool) {
        return proposals[_proposalId].hasVoted[_voter];
    }
    
    function getVotes(uint256 _proposalId, address _voter) external view returns (uint256) {
        return proposals[_proposalId].votes[_voter];
    }
    
    function getTotalProposals() external view returns (uint256) {
        return proposalCounter;
    }
    
    function getVotingPower(address _voter) external view returns (uint256) {
        return platformToken.balanceOf(_voter);
    }
}
