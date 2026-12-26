import {ZamaSDK,MemoryStorage} from '@zama-fhe/sdk';
import {web} from '@zama-fhe/sdk/web';
import {createConfig} from '@zama-fhe/sdk/ethers';
import {bscTestnet} from '@zama-fhe/sdk/chains';
export function make(ethereum){
 return new ZamaSDK(createConfig({ethereum,chains:[{...bscTestnet,network:'https://data-seed-prebsc-1-s1.bnbchain.org:8545'}],relayers:{97:web({offloadEncrypt:false})},storage:new MemoryStorage(),permitStorage:new MemoryStorage(),permitTTL:1,telemetry:false}));
}
