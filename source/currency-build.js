const {abi,bytecode,deployedBytecode}=require('./artifacts/contracts/LoopCurrency.sol/LoopCurrency.json');
require('fs').writeFileSync('../public/currency.json',JSON.stringify({abi,bytecode,deployedBytecode}));
