const { ethers } = require("hardhat");

async function main() {
  console.log("Starting deployment...");

  // Get the contract factories
  const PlatformToken = await ethers.getContractFactory("PlatformToken");
  const Launchpad = await ethers.getContractFactory("Launchpad");
  const Governance = await ethers.getContractFactory("Governance");

  // Deploy PlatformToken first
  console.log("Deploying PlatformToken...");
  const platformToken = await PlatformToken.deploy();
  await platformToken.deployed();
  console.log("PlatformToken deployed to:", platformToken.address);

  // Deploy Launchpad contract
  console.log("Deploying Launchpad...");
  const launchpad = await Launchpad.deploy(platformToken.address);
  await launchpad.deployed();
  console.log("Launchpad deployed to:", launchpad.address);

  // Deploy Governance contract
  console.log("Deploying Governance...");
  const governance = await Governance.deploy(platformToken.address);
  await governance.deployed();
  console.log("Governance deployed to:", governance.address);

  // Configure contracts
  console.log("Configuring contracts...");
  
  // Set up governance parameters
  await governance.setVotingDelay(3600); // 1 hour
  await governance.setVotingPeriod(259200); // 3 days
  await governance.setQuorumPercentage(1000); // 10%
  await governance.setMinProposalThreshold(ethers.utils.parseEther("10000")); // 10,000 tokens

  // Set up launchpad parameters
  await launchpad.setPlatformFee(500); // 5%
  await launchpad.setMinStakeAmount(ethers.utils.parseEther("1000")); // 1000 tokens

  // Set up platform token parameters
  await platformToken.setStakingRewardRate(1000); // 10% APY
  await platformToken.setMinStakingPeriod(30 * 24 * 3600); // 30 days
  await platformToken.setMaxStakingPeriod(365 * 24 * 3600); // 365 days

  console.log("Configuration completed!");

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    contracts: {
      PlatformToken: {
        address: platformToken.address,
        constructorArgs: []
      },
      Launchpad: {
        address: launchpad.address,
        constructorArgs: [platformToken.address]
      },
      Governance: {
        address: governance.address,
        constructorArgs: [platformToken.address]
      }
    }
  };

  console.log("\n=== Deployment Summary ===");
  console.log("Network:", deploymentInfo.network);
  console.log("PlatformToken:", platformToken.address);
  console.log("Launchpad:", launchpad.address);
  console.log("Governance:", governance.address);
  console.log("========================\n");

  // Verify contracts on Etherscan (if not on local network)
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("Waiting for block confirmations...");
    await platformToken.deployTransaction.wait(6);
    await launchpad.deployTransaction.wait(6);
    await governance.deployTransaction.wait(6);

    console.log("Verifying contracts on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: platformToken.address,
        constructorArguments: [],
      });
      console.log("PlatformToken verified");
    } catch (error) {
      console.log("PlatformToken verification failed:", error.message);
    }

    try {
      await hre.run("verify:verify", {
        address: launchpad.address,
        constructorArguments: [platformToken.address],
      });
      console.log("Launchpad verified");
    } catch (error) {
      console.log("Launchpad verification failed:", error.message);
    }

    try {
      await hre.run("verify:verify", {
        address: governance.address,
        constructorArguments: [platformToken.address],
      });
      console.log("Governance verified");
    } catch (error) {
      console.log("Governance verification failed:", error.message);
    }
  }

  console.log("Deployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
