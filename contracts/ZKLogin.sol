// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ZKLogin {
    struct User {
        string username;
        uint256 commitment;
        bool exists;
    }

    mapping(address => User) public users;

    event Registered(
        address indexed wallet,
        string username,
        uint256 commitment
    );

    event LoginVerified(
        address indexed wallet
    );

    function register(
        string memory _username,
        uint256 _commitment
    ) public {
        require(!users[msg.sender].exists, "User already registered");

        users[msg.sender] = User({
            username: _username,
            commitment: _commitment,
            exists: true
        });

        emit Registered(msg.sender, _username, _commitment);
    }

    function checkCommitment(
        uint256 _commitment
    ) public view returns (bool) {
        if (!users[msg.sender].exists) {
            return false;
        }

        return users[msg.sender].commitment == _commitment;
    }

    function verifyLogin(
        uint256 _commitment
    ) public returns (bool) {
        require(users[msg.sender].exists, "User not registered");
        require(
            users[msg.sender].commitment == _commitment,
            "Invalid password or proof"
        );

        emit LoginVerified(msg.sender);

        return true;
    }

    function getUser()
        public
        view
        returns (
            string memory,
            uint256,
            bool
        )
    {
        User memory user = users[msg.sender];

        return (
            user.username,
            user.commitment,
            user.exists
        );
    }
}