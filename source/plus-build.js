const {abi,bytecode,deployedBytecode}=require('./artifacts/contracts/LoopPlus.sol/LoopPlus.json');
require('fs').writeFileSync('../public/plus.json',JSON.stringify({abi,bytecode,deployedBytecode}));
