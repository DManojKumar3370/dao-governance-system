const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAO Governance System", function () {
    let govToken;
    let timelock;
    let governor;
    let treasury;
    let deployer;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [deployer, addr1, addr2] = await ethers.getSigners();

        // Deploy GOVToken
        const GOVToken = await ethers.getContractFactory("GOVToken");
        govToken = await GOVToken.deploy("Governance Token", "GOV", ethers.parseEther("1000000"));
        await govToken.waitForDeployment();

        // Transfer tokens
        await govToken.transfer(addr1.address, ethers.parseEther("100000"));
        await govToken.transfer(addr2.address, ethers.parseEther("50000"));

        // Deploy DAOTimelock
        const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
        timelock = await DAOTimelock.deploy(1);
        await timelock.waitForDeployment();

        // Deploy DAOGovernor
        const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
        governor = await DAOGovernor.deploy();
        await governor.waitForDeployment();

        // Deploy Treasury
        const Treasury = await ethers.getContractFactory("Treasury");
        treasury = await Treasury.deploy();
        await treasury.waitForDeployment();
    });

    describe("GOVToken", function () {
        it("Should have correct supply", async function () {
            const totalSupply = await govToken.totalSupply();
            expect(totalSupply).to.equal(ethers.parseEther("1000000"));
        });

        it("Should have correct name and symbol", async function () {
            expect(await govToken.name()).to.equal("Governance Token");
            expect(await govToken.symbol()).to.equal("GOV");
        });

        it("Should allow transfers", async function () {
            const amount = ethers.parseEther("100");
            await govToken.transfer(addr1.address, amount);
            const balance = await govToken.balanceOf(addr1.address);
            expect(balance).to.equal(ethers.parseEther("100100"));
        });

        it("Should allow approval", async function () {
            const amount = ethers.parseEther("100");
            await govToken.approve(addr1.address, amount);
            const allowance = await govToken.allowance(deployer.address, addr1.address);
            expect(allowance).to.equal(amount);
        });
    });

    describe("DAOTimelock", function () {
        it("Should have correct minimum delay", async function () {
            expect(await timelock.minDelay()).to.equal(1);
        });
    });

    describe("DAOGovernor", function () {
        it("Should emit off-chain vote result event", async function () {
            const tx = await governor.submitOffchainVoteResult(123, true);
            await expect(tx).to.emit(governor, "OffchainVoteResultSubmitted");
        });
    });

    describe("Treasury", function () {
        it("Should accept deposits", async function () {
            await deployer.sendTransaction({
                to: await treasury.getAddress(),
                value: ethers.parseEther("1")
            });
            const balance = await treasury.getBalance();
            expect(balance).to.equal(ethers.parseEther("1"));
        });

        it("Should allow owner to withdraw", async function () {
            await deployer.sendTransaction({
                to: await treasury.getAddress(),
                value: ethers.parseEther("1")
            });
            const initialBalance = await ethers.provider.getBalance(addr1.address);
            await treasury.withdrawFunds(addr1.address, ethers.parseEther("1"));
            const finalBalance = await ethers.provider.getBalance(addr1.address);
            expect(finalBalance).to.be.gt(initialBalance);
        });

        it("Should prevent non-owner from withdrawing", async function () {
            await deployer.sendTransaction({
                to: await treasury.getAddress(),
                value: ethers.parseEther("1")
            });
            await expect(
                treasury.connect(addr1).withdrawFunds(addr1.address, ethers.parseEther("1"))
            ).to.be.reverted;
        });
    });
});
