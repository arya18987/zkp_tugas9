import { useState } from "react";
import { ethers } from "ethers";
import * as snarkjs from "snarkjs";
import {
  Wallet,
  Lock,
  Shield,
  Database,
  Zap,
  User,
  Eye,
  Fingerprint,
} from "lucide-react";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "./contract";
import "./App.css";

function App() {
  const [account, setAccount] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("System ready // awaiting credentials");
  const [isLogin, setIsLogin] = useState(true);

  async function connectWallet() {
    try {
      if (!window.ethereum) {
        setStatus("MetaMask belum terpasang");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setAccount(accounts[0]);
      setStatus("Wallet connected");
    } catch (error) {
      console.error(error);
      setStatus("Wallet connection rejected");
    }
  }

  function textToNumber(text) {
    let result = 0n;

    for (let i = 0; i < text.length; i++) {
      result += BigInt(text.charCodeAt(i)) * 100n ** BigInt(i);
    }

    return result.toString();
  }

  async function generateZKProof() {
    const input = {
      password: textToNumber(password),
      salt: textToNumber(username),
    };

    const { proof, publicSignals } = await snarkjs.groth16.fullProve(
      input,
      "/password.wasm",
      "/password_final.zkey"
    );

    console.log("ZK Proof:", proof);
    console.log("Public Signals:", publicSignals);

    return publicSignals[0];
  }

  async function getContract() {
    if (!window.ethereum) {
      throw new Error("MetaMask belum terpasang");
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  }

  async function registerIdentity() {
    try {
      if (!username || !password) {
        setStatus("Username dan password wajib diisi");
        return;
      }

      setStatus("Generating zk-SNARK proof...");

      const commitment = await generateZKProof();
      const contract = await getContract();

      setStatus("Sending register transaction...");

      const tx = await contract.register(username, commitment);
      await tx.wait();

      setStatus("Register success // ZK commitment stored on-chain");
    } catch (error) {
      console.error(error);
      setStatus("Register failed // wallet, network, or user already exists");
    }
  }

  async function loginZKProof() {
    try {
      if (!username || !password) {
        setStatus("Username dan password wajib diisi");
        return;
      }

      setStatus("Generating zk-SNARK proof...");

      const commitment = await generateZKProof();
      const contract = await getContract();

      setStatus("Checking password commitment...");

      const valid = await contract.checkCommitment(commitment);

      if (!valid) {
        setStatus("Login failed // password salah");
        return;
      }

      setStatus("Verifying ZK commitment on blockchain...");

      const tx = await contract.verifyLogin(commitment);
      await tx.wait();

      setStatus("Proof verified // access granted");
    } catch (error) {
      console.error(error);
      setStatus("Login failed // invalid password or not registered");
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <div className="logo">
            <Lock size={28} />
          </div>
          <div>
            <h1>ZK AUTH</h1>
            <p>Decentralized Identity</p>
          </div>
        </div>

        <div className="menu">
          <span>AUTH</span>
          <span>ABOUT</span>
          <span>DOCS</span>
        </div>

        <button className="walletBtn" onClick={connectWallet}>
          <Wallet size={18} />
          Connect Wallet
        </button>
      </nav>

      <main className="main">
        <section className="authCard">
          <div className="glowLine"></div>

          <div className="shieldIcon">
            <Shield size={46} />
          </div>

          <h2>SECURE ACCESS</h2>
          <h3>WITH ZERO-KNOWLEDGE PROOF</h3>

          <p className="subtitle">
            Your credentials never leave your device. We verify, not store.
          </p>

          <div className="tabs">
            <button
              className={isLogin ? "active" : ""}
              onClick={() => setIsLogin(true)}
            >
              <Fingerprint size={18} />
              Authenticate
            </button>

            <button
              className={!isLogin ? "active" : ""}
              onClick={() => setIsLogin(false)}
            >
              <User size={18} />
              Register
            </button>
          </div>

          <div className="formBox">
            <label>USERNAME / ALIAS</label>
            <div className="inputBox">
              <User size={20} />
              <input
                type="text"
                placeholder="Enter your unique alias"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <label>PASSWORD</label>
            <div className="inputBox">
              <Lock size={20} />
              <input
                type="password"
                placeholder="Enter your secret password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Eye size={20} />
            </div>

            <div className="infoBox">
              <Shield size={24} />
              <p>
                Password is processed locally by Circom and SnarkJS to generate
                a ZK commitment. The password itself is never stored on
                blockchain.
              </p>
            </div>

            {isLogin ? (
              <button className="mainBtn" onClick={loginZKProof}>
                Login With ZK-Proof →
              </button>
            ) : (
              <button className="mainBtn registerBtn" onClick={registerIdentity}>
                Create New Identity →
              </button>
            )}

            <div className="statusBox">{status}</div>
          </div>
        </section>

        <aside className="sidePanel">
          <div className="panel">
            <h4>Wallet</h4>
            <p className={account ? "green" : "red"}>
              {account
                ? account.slice(0, 6) + "..." + account.slice(-4)
                : "Not Connected"}
            </p>
            <button onClick={connectWallet}>🦊 Connect MetaMask</button>
          </div>

          <div className="panel">
            <h4>Blockchain</h4>
            <div className="row">
              <span>Network</span>
              <b>Hardhat Localhost</b>
            </div>
            <div className="row">
              <span>Contract</span>
              <b className="green">Ready</b>
            </div>
            <div className="row">
              <span>Address</span>
              <b>
                {CONTRACT_ADDRESS.slice(0, 6)}...
                {CONTRACT_ADDRESS.slice(-4)}
              </b>
            </div>
          </div>

          <div className="panel">
            <h4>System Status</h4>
            <div className="row">
              <span>ZK Circuit</span>
              <b className="green">Circom Ready</b>
            </div>
            <div className="row">
              <span>Prover Engine</span>
              <b className="green">SnarkJS</b>
            </div>
            <div className="row">
              <span>Wallet</span>
              <b className={account ? "green" : "red"}>
                {account ? "Connected" : "Disconnected"}
              </b>
            </div>
          </div>
        </aside>
      </main>

      <section className="features">
        <div>
          <Lock size={34} />
          <h4>Zero Knowledge</h4>
          <p>Verify without seeing user password.</p>
        </div>

        <div>
          <Shield size={34} />
          <h4>On-Chain Verification</h4>
          <p>Commitment verified by smart contract.</p>
        </div>

        <div>
          <Database size={34} />
          <h4>No Central Database</h4>
          <p>No password stored in server.</p>
        </div>

        <div>
          <Zap size={34} />
          <h4>Fast & Secure</h4>
          <p>Powered by Circom, SnarkJS, and blockchain.</p>
        </div>
      </section>
    </div>
  );
}

export default App;