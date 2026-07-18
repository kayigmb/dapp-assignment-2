const crypto = require("crypto");
const fs = require("fs");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const logoBytes = fs.readFileSync("alu-logo.png");
  const logoHash = "0x" + crypto.createHash("sha256").update(logoBytes).digest("hex");
  console.log("ALU logo SHA-256:", logoHash);

  const Registry = await hre.ethers.getContractFactory("ALUAssetRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  console.log("ALUAssetRegistry:", await registry.getAddress());

  const tx = await registry.registerAsset("ALU Official Logo", "image/png", logoHash);
  const receipt = await tx.wait();
  console.log("Logo registered in tx:", receipt.hash);

  const Token = await hre.ethers.getContractFactory("ALULogoToken");
  const token = await Token.deploy(deployer.address);
  await token.waitForDeployment();
  console.log("ALULogoToken:", await token.getAddress());
  console.log(
    "Initial ALUT supply:",
    hre.ethers.formatUnits(await token.totalSupply(), 18)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
