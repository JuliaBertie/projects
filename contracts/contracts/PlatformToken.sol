// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract PlatformToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable, ReentrancyGuard {
    // Token configuration
    uint256 public constant MAX_SUPPLY = 1000000000 * 10**18; // 1 billion tokens
    uint256 public constant INITIAL_SUPPLY = 200000000 * 10**18; // 200 million tokens
    
    // Staking functionality
    struct StakeInfo {
        uint256 amount;
        uint256 stakingTime;
        uint256 lockPeriod;
        uint256 rewards;
        bool isActive;
    }
    
    mapping(address => StakeInfo[]) public userStakes;
    mapping(address => uint256) public totalStaked;
    
    uint256 public stakingRewardRate = 1000; // 10% APY (1000 basis points)
    uint256 public minStakingPeriod = 30 days;
    uint256 public maxStakingPeriod = 365 days;
    
    // Events
    event TokensStaked(address indexed user, uint256 amount, uint256 lockPeriod);
    event TokensUnstaked(address indexed user, uint256 amount, uint256 rewards);
    event RewardsClaimed(address indexed user, uint256 amount);
    event StakingRewardRateUpdated(uint256 newRate);
    
    constructor() ERC20("Launchpad Token", "LPT") {
        _mint(msg.sender, INITIAL_SUPPLY);
    }
    
    // Staking functions
    function stake(uint256 _amount, uint256 _lockPeriod) external nonReentrant whenNotPaused {
        require(_amount > 0, "Amount must be greater than 0");
        require(_lockPeriod >= minStakingPeriod, "Lock period too short");
        require(_lockPeriod <= maxStakingPeriod, "Lock period too long");
        require(balanceOf(msg.sender) >= _amount, "Insufficient balance");
        
        // Transfer tokens to contract
        _transfer(msg.sender, address(this), _amount);
        
        // Create stake record
        userStakes[msg.sender].push(StakeInfo({
            amount: _amount,
            stakingTime: block.timestamp,
            lockPeriod: _lockPeriod,
            rewards: 0,
            isActive: true
        }));
        
        totalStaked[msg.sender] += _amount;
        
        emit TokensStaked(msg.sender, _amount, _lockPeriod);
    }
    
    function unstake(uint256 _stakeIndex) external nonReentrant {
        require(_stakeIndex < userStakes[msg.sender].length, "Invalid stake index");
        
        StakeInfo storage stakeInfo = userStakes[msg.sender][_stakeIndex];
        require(stakeInfo.isActive, "Stake not active");
        require(
            block.timestamp >= stakeInfo.stakingTime + stakeInfo.lockPeriod,
            "Stake still locked"
        );
        
        // Calculate rewards
        uint256 stakingDuration = block.timestamp - stakeInfo.stakingTime;
        uint256 rewards = calculateRewards(stakeInfo.amount, stakingDuration);
        
        stakeInfo.isActive = false;
        totalStaked[msg.sender] -= stakeInfo.amount;
        
        // Transfer staked tokens and rewards back to user
        uint256 totalAmount = stakeInfo.amount + rewards;
        _transfer(address(this), msg.sender, totalAmount);
        
        emit TokensUnstaked(msg.sender, stakeInfo.amount, rewards);
    }
    
    function claimRewards(uint256 _stakeIndex) external nonReentrant {
        require(_stakeIndex < userStakes[msg.sender].length, "Invalid stake index");
        
        StakeInfo storage stakeInfo = userStakes[msg.sender][_stakeIndex];
        require(stakeInfo.isActive, "Stake not active");
        
        uint256 stakingDuration = block.timestamp - stakeInfo.stakingTime;
        uint256 rewards = calculateRewards(stakeInfo.amount, stakingDuration);
        
        require(rewards > 0, "No rewards to claim");
        
        // Update staking time to reset reward calculation
        stakeInfo.stakingTime = block.timestamp;
        stakeInfo.rewards += rewards;
        
        // Mint new tokens for rewards
        _mint(msg.sender, rewards);
        
        emit RewardsClaimed(msg.sender, rewards);
    }
    
    function calculateRewards(uint256 _amount, uint256 _duration) public view returns (uint256) {
        // Calculate rewards based on staking duration and rate
        // Formula: (amount * rate * duration) / (365 days * 10000)
        return (_amount * stakingRewardRate * _duration) / (365 days * 10000);
    }
    
    function getStakeInfo(address _user, uint256 _index) external view returns (
        uint256 amount,
        uint256 stakingTime,
        uint256 lockPeriod,
        uint256 rewards,
        bool isActive
    ) {
        require(_index < userStakes[_user].length, "Invalid stake index");
        StakeInfo storage stake = userStakes[_user][_index];
        return (
            stake.amount,
            stake.stakingTime,
            stake.lockPeriod,
            stake.rewards,
            stake.isActive
        );
    }
    
    function getUserStakeCount(address _user) external view returns (uint256) {
        return userStakes[_user].length;
    }
    
    function getTotalStaked(address _user) external view returns (uint256) {
        return totalStaked[_user];
    }
    
    // Admin functions
    function setStakingRewardRate(uint256 _newRate) external onlyOwner {
        require(_newRate <= 5000, "Rate too high"); // Max 50% APY
        stakingRewardRate = _newRate;
        emit StakingRewardRateUpdated(_newRate);
    }
    
    function setMinStakingPeriod(uint256 _period) external onlyOwner {
        minStakingPeriod = _period;
    }
    
    function setMaxStakingPeriod(uint256 _period) external onlyOwner {
        maxStakingPeriod = _period;
    }
    
    function mint(address _to, uint256 _amount) external onlyOwner {
        require(totalSupply() + _amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(_to, _amount);
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // Override required functions
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override(ERC20, ERC20Pausable) {
        super._beforeTokenTransfer(from, to, amount);
    }
}
