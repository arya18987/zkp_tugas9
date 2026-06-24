pragma circom 2.1.6;

template PasswordCircuit() {
    signal input password;
    signal input salt;
    signal output commitment;

    commitment <== password + salt;
}

component main = PasswordCircuit();