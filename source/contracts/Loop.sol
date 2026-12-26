// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaConfig, CoprocessorConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// One fixed cycle. Index i owes (i+1)%3. Test invoices only.
contract Loop {
    address[3] public party;
    euint64[3] public due;
    uint8 public submitted;
    uint8 public approved;
    bool public closed;
    bool public cancelled;
    event Cleared();

    constructor(address[3] memory p) {
        require(p[0]!=p[1] && p[1]!=p[2] && p[2]!=p[0],"duplicate");
        for(uint i; i<3; i++) require(p[i]!=address(0),"empty");
        party=p;
        if(block.chainid==31337) FHE.setCoprocessor(ZamaConfig.getEthereumCoprocessorConfig());
        else {
            require(block.chainid==97,"test only");
            FHE.setCoprocessor(CoprocessorConfig({
                ACLAddress:0x9Adac873Ae2f737AF011f0778305Cff0B220ac36,
                CoprocessorAddress:0x24f6bBCd97E2FE90E43cb9C32B89A9828d8Ece08,
                KMSVerifierAddress:0x1F7CAD0c05fDED5F988683AdfDB4F242b310cdcB
            }));
        }
    }
    modifier active(uint8 i) {
        require(!closed && !cancelled,"finished");
        require(i<3 && party[i]==msg.sender,"wrong party");
        _;
    }
    function save(uint8 i,euint64 amount) private {
        FHE.allowThis(amount);
        FHE.allow(amount,party[i]);
        FHE.allow(amount,party[(i+1)%3]);
        due[i]=amount;
    }
    function submit(uint8 i,externalEuint64 input,bytes calldata proof) external active(i) {
        uint8 flag=uint8(1)<<i;
        require(submitted & flag==0,"locked");
        submitted |= flag;
        save(i,FHE.fromExternal(input,proof));
    }
    function cancel(uint8 i) external active(i) { cancelled=true; }

    /// Each participant reviews both adjacent invoices before consenting.
    function approve(uint8 i) external active(i) {
        require(submitted==7,"incomplete");
        uint8 flag=uint8(1)<<i;
        require(approved & flag==0,"already approved");
        approved |= flag;
        if(approved!=7) return;
        closed=true;
        euint64 offset=FHE.min(due[0],FHE.min(due[1],due[2]));
        for(uint8 j; j<3; j++) save(j,FHE.sub(due[j],offset));
        emit Cleared();
    }
}
