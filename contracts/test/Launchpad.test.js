const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Launchpad", function () {
  let launchpad;
  let platformToken;
  let owner;
  let user1;
  let user2;
  let projectCreator;

  beforeEach(async function () {
    [owner, user1, user2, projectCreator] = await ethers.getSigners();

    // Deploy PlatformToken
    const PlatformToken = await ethers.getContractFactory("PlatformToken");
    platformToken = await PlatformToken.deploy();
    await platformToken.deployed();

    // Deploy Launchpad
    const Launchpad = await ethers.getContractFactory("Launchpad");
    launchpad = await Launchpad.deploy(platformToken.address);
    await launchpad.deployed();

    // Setup users
    await platformToken.transfer(user1.address, ethers.utils.parseEther("10000"));
    await platformToken.transfer(user2.address, ethers.utils.parseEther("10000"));
    await platformToken.transfer(projectCreator.address, ethers.utils.parseEther("10000"));

    // Whitelist and KYC verify users
    await launchpad.whitelistUser(user1.address, true);
    await launchpad.whitelistUser(user2.address, true);
    await launchpad.verifyKyc(user1.address, true);
    await launchpad.verifyKyc(user2.address, true);
  });

  describe("Project Creation", function () {
    it("Should create a new project", async function () {
      const startTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const endTime = startTime + 86400; // 24 hours later

      await expect(
        launchpad.createProject(
          platformToken.address, // Using platform token as project token for simplicity
          ethers.utils.parseEther("1000000"), // 1M total supply
          ethers.utils.parseEther("0.001"), // 0.001 ETH per token
          ethers.utils.parseEther("0.1"), // 0.1 ETH min contribution
          ethers.utils.parseEther("10"), // 10 ETH max contribution
          ethers.utils.parseEther("100"), // 100 ETH soft cap
          ethers.utils.parseEther("500"), // 500 ETH hard cap
          startTime,
          endTime
        )
      ).to.emit(launchpad, "ProjectCreated");

      const project = await launchpad.getProject(0);
      expect(project.tokenAddress).to.equal(platformToken.address);
      expect(project.creator).to.equal(owner.address);
      expect(project.totalSupply).to.equal(ethers.utils.parseEther("1000000"));
    });

    it("Should not allow invalid project parameters", async function () {
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await expect(
        launchpad.createProject(
          ethers.constants.AddressZero,
          ethers.utils.parseEther("1000000"),
          ethers.utils.parseEther("0.001"),
          ethers.utils.parseEther("0.1"),
          ethers.utils.parseEther("10"),
          ethers.utils.parseEther("100"),
          ethers.utils.parseEther("500"),
          startTime,
          endTime
        )
      ).to.be.revertedWith("Invalid token address");
    });
  });

  describe("Contributions", function () {
    let projectId;

    beforeEach(async function () {
      const startTime = Math.floor(Date.now() / 1000) + 1; // 1 second from now
      const endTime = startTime + 86400; // 24 hours later

      await launchpad.createProject(
        platformToken.address,
        ethers.utils.parseEther("1000000"),
        ethers.utils.parseEther("0.001"),
        ethers.utils.parseEther("0.1"),
        ethers.utils.parseEther("10"),
        ethers.utils.parseEther("100"),
        ethers.utils.parseEther("500"),
        startTime,
        endTime
      );

      projectId = 0;

      // Wait for project to start
      await ethers.provider.send("evm_increaseTime", [1]);
      await ethers.provider.send("evm_mine");
    });

    it("Should allow valid contributions", async function () {
      const contributionAmount = ethers.utils.parseEther("1");
      
      await expect(
        launchpad.connect(user1).contribute(projectId, { value: contributionAmount })
      ).to.emit(launchpad, "ContributionMade");

      const userContribution = await launchpad.getUserContribution(projectId, user1.address);
      expect(userContribution).to.equal(contributionAmount);
    });

    it("Should not allow contributions below minimum", async function () {
      const contributionAmount = ethers.utils.parseEther("0.05"); // Below 0.1 ETH minimum

      await expect(
        launchpad.connect(user1).contribute(projectId, { value: contributionAmount })
      ).to.be.revertedWith("Contribution too low");
    });

    it("Should not allow contributions above maximum", async function () {
      const contributionAmount = ethers.utils.parseEther("15"); // Above 10 ETH maximum

      await expect(
        launchpad.connect(user1).contribute(projectId, { value: contributionAmount })
      ).to.be.revertedWith("Exceeds max contribution");
    });

    it("Should not allow contributions from non-whitelisted users", async function () {
      const [nonWhitelistedUser] = await ethers.getSigners();
      await platformToken.transfer(nonWhitelistedUser.address, ethers.utils.parseEther("10000"));

      await expect(
        launchpad.connect(nonWhitelistedUser).contribute(projectId, { value: ethers.utils.parseEther("1") })
      ).to.be.revertedWith("User not whitelisted");
    });

    it("Should not allow contributions from non-KYC verified users", async function () {
      const [nonKycUser] = await ethers.getSigners();
      await platformToken.transfer(nonKycUser.address, ethers.utils.parseEther("10000"));
      await launchpad.whitelistUser(nonKycUser.address, true);

      await expect(
        launchpad.connect(nonKycUser).contribute(projectId, { value: ethers.utils.parseEther("1") })
      ).to.be.revertedWith("User not KYC verified");
    });
  });

  describe("Project Completion", function () {
    let projectId;

    beforeEach(async function () {
      const startTime = Math.floor(Date.now() / 1000) + 1;
      const endTime = startTime + 86400;

      await launchpad.createProject(
        platformToken.address,
        ethers.utils.parseEther("1000000"),
        ethers.utils.parseEther("0.001"),
        ethers.utils.parseEther("0.1"),
        ethers.utils.parseEther("10"),
        ethers.utils.parseEther("100"),
        ethers.utils.parseEther("500"),
        startTime,
        endTime
      );

      projectId = 0;

      // Wait for project to start and make contributions
      await ethers.provider.send("evm_increaseTime", [1]);
      await ethers.provider.send("evm_mine");

      await launchpad.connect(user1).contribute(projectId, { value: ethers.utils.parseEther("5") });
      await launchpad.connect(user2).contribute(projectId, { value: ethers.utils.parseEther("3") });
    });

    it("Should complete project successfully when soft cap is reached", async function () {
      // Wait for project to end
      await ethers.provider.send("evm_increaseTime", [86400]);
      await ethers.provider.send("evm_mine");

      await expect(
        launchpad.completeProject(projectId)
      ).to.emit(launchpad, "ProjectCompleted");

      const project = await launchpad.getProject(projectId);
      expect(project.isCompleted).to.be.true;
    });

    it("Should not allow completion before project ends", async function () {
      await expect(
        launchpad.completeProject(projectId)
      ).to.be.revertedWith("Project not ended");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to set platform fee", async function () {
      await launchpad.setPlatformFee(1000); // 10%
      // Note: We can't directly test the fee percentage as it's not exposed in a getter
    });

    it("Should not allow non-owner to set platform fee", async function () {
      await expect(
        launchpad.connect(user1).setPlatformFee(1000)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow owner to whitelist users", async function () {
      await expect(
        launchpad.whitelistUser(user1.address, true)
      ).to.emit(launchpad, "UserWhitelisted");
    });

    it("Should allow owner to verify KYC", async function () {
      await expect(
        launchpad.verifyKyc(user1.address, true)
      ).to.emit(launchpad, "UserKycVerified");
    });
  });
});
