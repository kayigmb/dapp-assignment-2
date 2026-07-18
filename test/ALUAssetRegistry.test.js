const { expect } = require("chai");
const { ethers } = require("hardhat");

const LOGO_HASH = ethers.keccak256(ethers.toUtf8Bytes("alu-logo.png"));
const WRONG_HASH = ethers.keccak256(ethers.toUtf8Bytes("tampered.png"));

describe("ALUAssetRegistry", function () {
  let registry, owner, other;

  beforeEach(async function () {
    [owner, other] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("ALUAssetRegistry");
    registry = await Registry.deploy();
    await registry.waitForDeployment();
  });

  it("registers an asset and mints an NFT to the registrant", async function () {
    await expect(registry.registerAsset("ALU Logo", "image/png", LOGO_HASH))
      .to.emit(registry, "AssetRegistered");

    expect(await registry.ownerOf(1)).to.equal(owner.address);
    expect(await registry.hashRegistered(LOGO_HASH)).to.equal(true);
  });

  it("rejects duplicate hash registrations", async function () {
    await registry.registerAsset("ALU Logo", "image/png", LOGO_HASH);
    await expect(
      registry.registerAsset("Copy", "image/png", LOGO_HASH)
    ).to.be.revertedWith("Asset already registered");
  });

  it("stores metadata correctly", async function () {
    await registry.connect(other).registerAsset("ALU Logo", "image/png", LOGO_HASH);
    const asset = await registry.getAsset(1);

    expect(asset.name).to.equal("ALU Logo");
    expect(asset.fileType).to.equal("image/png");
    expect(asset.contentHash).to.equal(LOGO_HASH);
    expect(asset.registrant).to.equal(other.address);
    expect(asset.timestamp).to.be.greaterThan(0);
  });

  it("verifies a correct hash as authentic", async function () {
    await registry.registerAsset("ALU Logo", "image/png", LOGO_HASH);
    const [ok, message] = await registry.verifyLogoIntegrity(1, LOGO_HASH);
    expect(ok).to.equal(true);
    expect(message).to.equal("Logo is authentic.");
  });

  it("flags an incorrect hash as not matching", async function () {
    await registry.registerAsset("ALU Logo", "image/png", LOGO_HASH);
    const [ok, message] = await registry.verifyLogoIntegrity(1, WRONG_HASH);
    expect(ok).to.equal(false);
    expect(message).to.equal("Warning: logo does not match.");
  });
});

describe("ALULogoToken", function () {
  let token, owner, alice;
  const SUPPLY = ethers.parseUnits("1000000", 18);

  beforeEach(async function () {
    [owner, alice] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("ALULogoToken");
    token = await Token.deploy(owner.address);
    await token.waitForDeployment();
  });

  it("mints the full 1,000,000 supply to the owner", async function () {
    expect(await token.totalSupply()).to.equal(SUPPLY);
    expect(await token.balanceOf(owner.address)).to.equal(SUPPLY);
  });

  it("distributes shares from the owner", async function () {
    const amount = ethers.parseUnits("100000", 18);
    await token.distributeShares(alice.address, amount);
    expect(await token.balanceOf(alice.address)).to.equal(amount);
  });

  it("rejects zero-amount distribution", async function () {
    await expect(
      token.distributeShares(alice.address, 0)
    ).to.be.revertedWith("Amount must be greater than zero");
  });

  it("rejects distribution from non-owner", async function () {
    await expect(
      token.connect(alice).distributeShares(alice.address, 1)
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("computes ownership percentage (500,000 => 50)", async function () {
    await token.distributeShares(alice.address, ethers.parseUnits("500000", 18));
    expect(await token.ownershipPercentage(alice.address)).to.equal(50);
    expect(await token.ownershipPercentage(owner.address)).to.equal(50);
  });
});
