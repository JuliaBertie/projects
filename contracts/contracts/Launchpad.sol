// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract Launchpad is ReentrancyGuard, Ownable, Pausable {
    // Structs
    struct Project {
        address tokenAddress;
        address creator;
        uint256 totalSupply;
        uint256 pricePerToken;
        uint256 minContribution;
        uint256 maxContribution;
        uint256 softCap;
        uint256 hardCap;
        uint256 raisedAmount;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isCompleted;
        mapping(address => uint256) contributions;
        mapping(address => bool) hasClaimed;
    }

    struct UserInfo {
        uint256 totalContributed;
        uint256 totalTokens;
        bool isWhitelisted;
        bool isKycVerified;
    }

    // State variables
    IERC20 public platformToken;
    uint256 public platformFeePercentage = 500; // 5%
    uint256 public minStakeAmount = 1000 * 10**18; // 1000 platform tokens
    uint256 public projectCounter;
    
    mapping(uint256 => Project) public projects;
    mapping(address => UserInfo) public userInfo;
    mapping(address => bool) public whitelistedUsers;
    mapping(address => bool) public kycVerifiedUsers;
    
    // Events
    event ProjectCreated(
        uint256 indexed projectId,
        address indexed tokenAddress,
        address indexed creator,
        uint256 totalSupply,
        uint256 pricePerToken,
        uint256 startTime,
        uint256 endTime
    );
    
    event ContributionMade(
        uint256 indexed projectId,
        address indexed contributor,
        uint256 amount,
        uint256 tokensReceived
    );
    
    event TokensClaimed(
        uint256 indexed projectId,
        address indexed user,
        uint256 amount
    );
    
    event ProjectCompleted(
        uint256 indexed projectId,
        bool success,
        uint256 totalRaised
    );
    
    event UserWhitelisted(address indexed user, bool status);
    event UserKycVerified(address indexed user, bool status);

    // Modifiers
    modifier onlyWhitelisted() {
        require(whitelistedUsers[msg.sender], "User not whitelisted");
        _;
    }
    
    modifier onlyKycVerified() {
        require(kycVerifiedUsers[msg.sender], "User not KYC verified");
        _;
    }
    
    modifier validProject(uint256 _projectId) {
        require(_projectId < projectCounter, "Invalid project ID");
        require(projects[_projectId].isActive, "Project not active");
        _;
    }
    
    modifier projectActive(uint256 _projectId) {
        require(
            block.timestamp >= projects[_projectId].startTime &&
            block.timestamp <= projects[_projectId].endTime,
            "Project not in active period"
        );
        _;
    }

    constructor(address _platformToken) {
        platformToken = IERC20(_platformToken);
    }

    // External functions
    function createProject(
        address _tokenAddress,
        uint256 _totalSupply,
        uint256 _pricePerToken,
        uint256 _minContribution,
        uint256 _maxContribution,
        uint256 _softCap,
        uint256 _hardCap,
        uint256 _startTime,
        uint256 _endTime
    ) external onlyOwner {
        require(_tokenAddress != address(0), "Invalid token address");
        require(_totalSupply > 0, "Invalid total supply");
        require(_pricePerToken > 0, "Invalid price");
        require(_minContribution > 0, "Invalid min contribution");
        require(_maxContribution >= _minContribution, "Invalid max contribution");
        require(_softCap > 0 && _hardCap >= _softCap, "Invalid caps");
        require(_startTime > block.timestamp, "Invalid start time");
        require(_endTime > _startTime, "Invalid end time");
        
        Project storage project = projects[projectCounter];
        project.tokenAddress = _tokenAddress;
        project.creator = msg.sender;
        project.totalSupply = _totalSupply;
        project.pricePerToken = _pricePerToken;
        project.minContribution = _minContribution;
        project.maxContribution = _maxContribution;
        project.softCap = _softCap;
        project.hardCap = _hardCap;
        project.startTime = _startTime;
        project.endTime = _endTime;
        project.isActive = true;
        
        emit ProjectCreated(
            projectCounter,
            _tokenAddress,
            msg.sender,
            _totalSupply,
            _pricePerToken,
            _startTime,
            _endTime
        );
        
        projectCounter++;
    }

    function contribute(uint256 _projectId) 
        external 
        payable 
        nonReentrant 
        whenNotPaused
        onlyWhitelisted
        onlyKycVerified
        validProject(_projectId)
        projectActive(_projectId)
    {
        Project storage project = projects[_projectId];
        require(msg.value >= project.minContribution, "Contribution too low");
        require(
            project.contributions[msg.sender] + msg.value <= project.maxContribution,
            "Exceeds max contribution"
        );
        require(
            project.raisedAmount + msg.value <= project.hardCap,
            "Exceeds hard cap"
        );
        
        // Check if user has staked enough platform tokens
        require(
            platformToken.balanceOf(msg.sender) >= minStakeAmount,
            "Insufficient platform token stake"
        );
        
        uint256 tokensToReceive = (msg.value * 10**18) / project.pricePerToken;
        require(tokensToReceive > 0, "No tokens to receive");
        
        project.contributions[msg.sender] += msg.value;
        project.raisedAmount += msg.value;
        
        userInfo[msg.sender].totalContributed += msg.value;
        userInfo[msg.sender].totalTokens += tokensToReceive;
        
        emit ContributionMade(_projectId, msg.sender, msg.value, tokensToReceive);
    }

    function claimTokens(uint256 _projectId) 
        external 
        nonReentrant 
        validProject(_projectId)
    {
        Project storage project = projects[_projectId];
        require(project.isCompleted, "Project not completed");
        require(!project.hasClaimed[msg.sender], "Already claimed");
        require(project.contributions[msg.sender] > 0, "No contribution made");
        
        uint256 tokensToClaim = (project.contributions[msg.sender] * 10**18) / project.pricePerToken;
        require(tokensToClaim > 0, "No tokens to claim");
        
        project.hasClaimed[msg.sender] = true;
        
        IERC20(project.tokenAddress).transfer(msg.sender, tokensToClaim);
        
        emit TokensClaimed(_projectId, msg.sender, tokensToClaim);
    }

    function completeProject(uint256 _projectId) external onlyOwner validProject(_projectId) {
        Project storage project = projects[_projectId];
        require(block.timestamp > project.endTime, "Project not ended");
        require(!project.isCompleted, "Project already completed");
        
        project.isCompleted = true;
        project.isActive = false;
        
        bool success = project.raisedAmount >= project.softCap;
        
        if (success) {
            // Transfer raised funds to project creator (minus platform fee)
            uint256 platformFee = (project.raisedAmount * platformFeePercentage) / 10000;
            uint256 creatorAmount = project.raisedAmount - platformFee;
            
            payable(project.creator).transfer(creatorAmount);
            payable(owner()).transfer(platformFee);
        } else {
            // Refund all contributions
            // This would require implementing a refund mechanism
        }
        
        emit ProjectCompleted(_projectId, success, project.raisedAmount);
    }

    // Admin functions
    function setPlatformFee(uint256 _feePercentage) external onlyOwner {
        require(_feePercentage <= 1000, "Fee too high"); // Max 10%
        platformFeePercentage = _feePercentage;
    }
    
    function setMinStakeAmount(uint256 _amount) external onlyOwner {
        minStakeAmount = _amount;
    }
    
    function whitelistUser(address _user, bool _status) external onlyOwner {
        whitelistedUsers[_user] = _status;
        userInfo[_user].isWhitelisted = _status;
        emit UserWhitelisted(_user, _status);
    }
    
    function verifyKyc(address _user, bool _status) external onlyOwner {
        kycVerifiedUsers[_user] = _status;
        userInfo[_user].isKycVerified = _status;
        emit UserKycVerified(_user, _status);
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }

    // View functions
    function getProject(uint256 _projectId) external view returns (
        address tokenAddress,
        address creator,
        uint256 totalSupply,
        uint256 pricePerToken,
        uint256 minContribution,
        uint256 maxContribution,
        uint256 softCap,
        uint256 hardCap,
        uint256 raisedAmount,
        uint256 startTime,
        uint256 endTime,
        bool isActive,
        bool isCompleted
    ) {
        Project storage project = projects[_projectId];
        return (
            project.tokenAddress,
            project.creator,
            project.totalSupply,
            project.pricePerToken,
            project.minContribution,
            project.maxContribution,
            project.softCap,
            project.hardCap,
            project.raisedAmount,
            project.startTime,
            project.endTime,
            project.isActive,
            project.isCompleted
        );
    }
    
    function getUserContribution(uint256 _projectId, address _user) external view returns (uint256) {
        return projects[_projectId].contributions[_user];
    }
    
    function getTotalProjects() external view returns (uint256) {
        return projectCounter;
    }
}
