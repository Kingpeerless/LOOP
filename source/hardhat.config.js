require("@nomicfoundation/hardhat-ethers");
require("@fhevm/hardhat-plugin");
const {subtask}=require("hardhat/config");
subtask("compile:solidity:solc:get-build").setAction(async({solcVersion})=>({
 compilerPath:require.resolve("solc/soljson.js"), isSolcJs:true, version:solcVersion,longVersion:require("solc").version()
}));
module.exports={solidity:{version:"0.8.28",settings:{evmVersion:"cancun",optimizer:{enabled:true,runs:200}}}};
