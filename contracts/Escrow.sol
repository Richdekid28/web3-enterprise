pragma solidity ^0.8.0;

contract Escrow {
    address public buyer;
    address public seller;

    constructor(address _seller) payable {
        buyer = msg.sender;
        seller = _seller;
    }

    function release() public {
        require(msg.sender == buyer);
        payable(seller).transfer(address(this).balance);
    }
}
