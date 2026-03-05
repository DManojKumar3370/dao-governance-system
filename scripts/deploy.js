const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // 1. Deploy GOVToken
  console.log("\n1. Deploying GOVToken...");
  const GOVToken = await hre.ethers.getContractFactory("GOVToken");
  const govToken = await GOVToken.deploy(
    "Governance Token",
    "GOV",
    hre.ethers.parseEther("1000000") // 1 million tokens
  );
  await govToken.waitForDeployment();
  const tokenAddress = await govToken.getAddress();
  console.log("GOVToken deployed to:", tokenAddress);

  // 2. Delegate voting power to deployer
  console.log("\n2. Delegating voting power to deployer...");
  const delegateTx = await govToken.delegate(deployer.address);
  await delegateTx.wait();
  console.log("Voting power delegated");

  // 3. Deploy DAOTimelock
  console.log("\n3. Deploying DAOTimelock...");
  const minDelay = 1; // 1 second for testing
  const proposers = [];
  const executors = [];
  const admin = deployer.address;

  const DAOTimelock = await hre.ethers.getContractFactory("DAOTimelock");
  const timelock = await DAOTimelock.deploy(
    minDelay,
    proposers,
    executors,
    admin
  );
  await timelock.waitForDeployment();
  const timelockAddress = await timelock.getAddress();
  console.log("DAOTimelock deployed to:", timelockAddress);

  // 4. Deploy DAOGovernor
  console.log("\n4. Deploying DAOGovernor...");
  const DAOGovernor = await hre.ethers.getContractFactory("DAOGovernor");
  const governor = await DAOGovernor.deploy(
    "DAO Governor",
    govToken,
    timelock
  );
  await governor.waitForDeployment();
  const governorAddress = await governor.getAddress();
  console.log("DAOGovernor deployed to:", governorAddress);

  // 5. Grant roles to Governor
  console.log("\n5. Setting up roles...");
  const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
  const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();

  const proposerTx = await timelock.grantRole(PROPOSER_ROLE, governorAddress);
  await proposerTx.wait();
  console.log("Granted PROPOSER_ROLE to Governor");

  const executorTx = await timelock.grantRole(EXECUTOR_ROLE, governorAddress);
  await executorTx.wait();
  console.log("Granted EXECUTOR_ROLE to Governor");

  // 6. Deploy Treasury
  console.log("\n6. Deploying Treasury...");
  const Treasury = await hre.ethers.getContractFactory("Treasury");
  const treasury = await Treasury.deploy();
  await treasury.waitForDeployment();
  const treasuryAddress = await treasury.getAddress();
  console.log("Treasury deployed to:", treasuryAddress);

  // 7. Transfer Treasury ownership to Timelock
  console.log("\n7. Transferring Treasury ownership to Timelock...");
  const transferOwnershipTx = await treasury.transferOwnership(timelockAddress);
  await transferOwnershipTx.wait();
  console.log("Treasury ownership transferred to Timelock");

  // 8. Log addresses
  console.log("\n=== Deployment Summary ===");
  console.log("GOVToken:", tokenAddress);
  console.log("DAOTimelock:", timelockAddress);
  console.log("DAOGovernor:", governorAddress);
  console.log("Treasury:", treasuryAddress);

  // Save addresses to file
  const addresses = {
    GOVToken: tokenAddress,
    DAOTimelock: timelockAddress,
    DAOGovernor: governorAddress,
    Treasury: treasuryAddress,
  };

  const fs = require("fs");
  fs.writeFileSync(
    "deployed-addresses.json",
    JSON.stringify(addresses, null, 2)
  );
  console.log("\nAddresses saved to deployed-addresses.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
