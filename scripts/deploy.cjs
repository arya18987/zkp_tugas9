const hre = require("hardhat");

async function main() {
  const Verifier = await hre.ethers.getContractFactory("Groth16Verifier");
  const verifier = await Verifier.deploy();
  await verifier.waitForDeployment();

  const verifierAddress = await verifier.getAddress();
  console.log("Verifier deployed to:", verifierAddress);

  const ZKLogin = await hre.ethers.getContractFactory("ZKLogin");
  const zkLogin = await ZKLogin.deploy();
  await zkLogin.waitForDeployment();

  const zkLoginAddress = await zkLogin.getAddress();
  console.log("ZKLogin deployed to:", zkLoginAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});