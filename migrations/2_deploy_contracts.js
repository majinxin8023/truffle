const InfoContract = artifacts.require("InfoContract");
// 部署合约
module.exports = function (deployer) {
  deployer.deploy(InfoContract);
};