// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaConfig, CoprocessorConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// Single ring of synthetic invoices. No money moves.
contract LoopCurrency {
    // Fixed at construction. Precision is an invoice convention, not ERC-20 metadata.
    string public currency;
    uint8 public decimals;
    address[] public party;
    uint8 public size;
    uint8 public submitted;
    uint8 public approved;
    bool public closed;
    bool public cancelled;
    uint64 public revision;
    uint256 public clearedAt;
    mapping(uint8 => euint64) public due;
    mapping(uint8 => euint64) public original;
    event Disputed(uint8 indexed invoice, uint64 revision);
    event Submitted(uint8 indexed invoice, uint64 revision);
    event Cleared(bytes32 indexed commitment);

    constructor(address[] memory p, string memory unit) {
        bytes32 key=keccak256(bytes(unit));
        if(key==keccak256("USDT") || key==keccak256("USDC")) decimals=6;
        else {
            require(key==keccak256("NGN") || key==keccak256("USD") ||
                key==keccak256("EUR") || key==keccak256("GBP") ||
                key==keccak256("GHS") || key==keccak256("KES") ||
                key==keccak256("INR") || key==keccak256("BRL"),"unit");
            decimals=2;
        }
        currency=unit;
        require(p.length>=3 && p.length<=6,"size");
        size=uint8(p.length);
        for(uint i; i<p.length; ++i) {
            require(p[i]!=address(0),"empty");
            for(uint j; j<i; ++j) require(p[j]!=p[i],"duplicate");
        }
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
        require(i<size && party[i]==msg.sender,"wrong party");
        _;
    }
    function save(uint8 i,euint64 amount) private {
        FHE.allowThis(amount);
        FHE.allow(amount,party[i]);
        FHE.allow(amount,party[(i+1)%size]);
        due[i]=amount;
    }
    function submit(uint8 i,externalEuint64 input,bytes calldata proof) external active(i) {
        uint8 flag=uint8(1)<<i;
        require(submitted & flag==0,"locked");
        submitted |= flag;
        save(i,FHE.fromExternal(input,proof));
        original[i]=due[i];
        emit Submitted(i,revision);
    }
    function cancel(uint8 i) external active(i) { cancelled=true; }
    function ready(uint64 expected) private view returns(uint8 mask) {
        require(expected==revision,"stale");
        mask=(uint8(1)<<size)-1;
        require(submitted==mask,"incomplete");
    }
    /// Only the creditor can reopen its incoming invoice. Reset everyone's consent.
    function dispute(uint8 i,uint64 expected) external active(i) {
        ready(expected);
        uint8 j=(i+size-1)%size;
        submitted &= ~(uint8(1)<<j);
        approved=0;
        due[j]=euint64.wrap(bytes32(0));
        original[j]=euint64.wrap(bytes32(0));
        emit Disputed(j,++revision);
    }
    function commitment() public view returns(bytes32 h) {
        require(closed,"open");
        h=keccak256(abi.encode(block.chainid,address(this),revision,party,currency,decimals));
        for(uint8 j; j<size; ++j)
            h=keccak256(abi.encode(h,original[j],due[j]));
    }
    function approve(uint8 i,uint64 expected) external active(i) {
        uint8 mask=ready(expected);
        uint8 flag=uint8(1)<<i;
        require(approved & flag==0,"already approved");
        approved |= flag;
        if(approved!=mask) return;
        closed=true;
        clearedAt=block.number;
        euint64 offset=due[0];
        for(uint8 j=1;j<size;++j) offset=FHE.min(offset,due[j]);
        for(uint8 j;j<size;++j) save(j,FHE.sub(due[j],offset));
        emit Cleared(commitment());
    }
}
