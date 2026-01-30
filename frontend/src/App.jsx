import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";
import ActivityFeed from "./ActivityFeed";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const RPC_URL = "http://127.0.0.1:8545";

// Import ABI
import abiData from "./MiniLending.json";
const ABI = abiData.abi;

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [privateKey, setPrivateKey] = useState("");
  const [signer, setSigner] = useState(null);
  const [userAddress, setUserAddress] = useState("");
  
  const [balance, setBalance] = useState("0");
  const [loaned, setLoaned] = useState("0");
  const [owed, setOwed] = useState("0");
  const [loanAmount, setLoanAmount] = useState("");
  const [loanDuration, setLoanDuration] = useState("");
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeLoansByBorrower, setActiveLoansByBorrower] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!privateKey.trim()) {
      alert("Please enter a private key");
      return;
    }

    try {
      // Create signer from private key
      const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
      const newSigner = new ethers.Wallet(privateKey, provider);
      
      setSigner(newSigner);
      setUserAddress(newSigner.address);
      setIsLoggedIn(true);
      setPrivateKey(""); // Clear input for security
    } catch (err) {
      alert("Invalid private key: " + err.message);
    }
  }

  async function loadDashboard() {
    if (!signer) return;
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      const [walletBalance, totalLoaned, totalOwed] = await contract.getUserTotals(userAddress);

      setBalance(Number(ethers.utils.formatEther(walletBalance)).toFixed(2));
      setLoaned(Number(ethers.utils.formatEther(totalLoaned)).toFixed(2));
      setOwed(Number(ethers.utils.formatEther(totalOwed)).toFixed(2));
    } catch (err) {
      console.error("Dashboard error:", err);
    }
  }

  async function loadPendingRequests() {
    if (!signer) return;
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      const { ids, requests } = await contract.getPendingRequestsWithIds();
      const combined = requests.map((loan, idx) => ({
        id: ids[idx].toNumber(),
        borrower: loan.borrower,
        lender: loan.lender,
        amount: loan.amount,
        durationDays: loan.durationDays.toNumber(),
        startTime: loan.startTime.toNumber(),
        repaid: loan.repaid
      }));
      setPendingRequests(combined);
      
      // Also load active loans for this user
      const { ids: activeLoanIds, activeLoan } = await contract.getActiveLoansByBorrower(userAddress);
      const activeLoans = activeLoan.map((loan, idx) => ({
        id: activeLoanIds[idx].toNumber(),
        borrower: loan.borrower,
        lender: loan.lender,
        amount: loan.amount,
        durationDays: loan.durationDays.toNumber(),
        startTime: loan.startTime.toNumber(),
        repaid: loan.repaid
      }));
      setActiveLoansByBorrower(activeLoans);
    } catch (err) {
      console.error("Error loading requests:", err);
    }
  }

  // Load data when signer changes
  useEffect(() => {
    if (isLoggedIn && signer) {
      loadDashboard();
      loadPendingRequests();
      const interval = setInterval(loadPendingRequests, 5000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, signer]);

  async function handleRequestLoan() {
    if (!loanAmount || loanAmount <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    if (!loanDuration || loanDuration <= 0) {
      alert("Please enter a valid duration");
      return;
    }

    setLoading(true);
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      const tx = await contract.requestLoan(
        ethers.utils.parseEther(loanAmount),
        parseInt(loanDuration)
      );
      await tx.wait();
      alert("Loan request submitted!");
      setLoanAmount("");
      setLoanDuration("");
      loadDashboard();
      loadPendingRequests();
    } catch (err) {
      console.error("Request error:", err);
      alert("Request failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleFulfillLoan(loanId, amount) {
    setLoading(true);
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      const tx = await contract.fulfillLoan(loanId, {
        value: ethers.utils.parseEther(amount.toString()),
      });
      await tx.wait();
      alert("Loan fulfilled!");
      loadDashboard();
      loadPendingRequests();
    } catch (err) {
      console.error("Fulfill error:", err);
      alert("Fulfill failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRepayLoan(loan) {
    setLoading(true);
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      // Compute owed = principal + INTEREST (12%) => principal * 112 / 100
      const owed = loan.amount.mul(112).div(100);
      const tx = await contract.repay(loan.id, {
        value: owed
      });
      await tx.wait();
      alert("Loan repaid successfully!");
      loadDashboard();
      loadPendingRequests();
    } catch (err) {
      console.error("Repay error:", err);
      alert("Repay failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "100vh", 
        backgroundColor: "#f5f5f5",
        fontFamily: "Arial, sans-serif"
      }}>
        <div style={{
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "8px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "400px"
        }}>
          <h1 style={{ textAlign: "center", marginBottom: "2rem", color: "#333" }}> MiniLending</h1>
          <p style={{ color: "#666", marginBottom: "1rem", textAlign: "center" }}>
            Enter your private key to access your account
          </p>
          <textarea
            placeholder="Paste your private key here (0x...)"
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            style={{
              width: "100%",
              height: "100px",
              padding: "0.5rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              fontFamily: "monospace",
              fontSize: "0.9rem",
              marginBottom: "1rem",
              boxSizing: "border-box"
            }}
          />
          <button
            onClick={handleLogin}
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "#2196F3",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "1rem",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#1976D2"}
            onMouseOut={(e) => e.target.style.backgroundColor = "#2196F3"}
          >
            Login
          </button>
          
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1> MiniLending DeFi</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.9rem", color: "#666" }}>
            Account: <code style={{ backgroundColor: "#f0f0f0", padding: "0.2rem 0.5rem", borderRadius: "3px" }}>
              {userAddress.substring(0, 6)}...{userAddress.substring(38)}
            </code>
          </span>
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setSigner(null);
              setUserAddress("");
            }}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#f44336",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Dashboard */}
      <section style={{ border: "1px solid #ddd", padding: "1.5rem", marginBottom: "2rem", borderRadius: "8px", backgroundColor: "#fff" }}>
        <h2>Your Dashboard</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
          <div style={{ padding: "1rem", backgroundColor: "#e3f2fd", borderRadius: "4px", border: "1px solid #90caf9" }}>
            <p style={{ margin: "0 0 0.5rem 0", color: "#1565c0", fontSize: "0.9rem", fontWeight: "600" }}>Wallet Balance</p>
            <p style={{ margin: "0", fontSize: "1.5rem", fontWeight: "bold", color: "#0d47a1" }}>{balance} ETH</p>
          </div>
          <div style={{ padding: "1rem", backgroundColor: "#f3e5f5", borderRadius: "4px", border: "1px solid #ce93d8" }}>
            <p style={{ margin: "0 0 0.5rem 0", color: "#6a1b9a", fontSize: "0.9rem", fontWeight: "600" }}>Total Loaned Out</p>
            <p style={{ margin: "0", fontSize: "1.5rem", fontWeight: "bold", color: "#4a148c" }}>{loaned} ETH</p>
          </div>
          <div style={{ padding: "1rem", backgroundColor: "#fff3e0", borderRadius: "4px", border: "1px solid #ffb74d" }}>
            <p style={{ margin: "0 0 0.5rem 0", color: "#e65100", fontSize: "0.9rem", fontWeight: "600" }}>Total Owed</p>
            <p style={{ margin: "0", fontSize: "1.5rem", fontWeight: "bold", color: "#bf360c" }}>{owed} ETH</p>
          </div>
        </div>
        <button onClick={loadDashboard} style={{ padding: "0.5rem 1rem", cursor: "pointer", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "4px" }}>
          Refresh Dashboard
        </button>
      </section>

      {/* Request Loan */}
      <section style={{ border: "1px solid #ddd", padding: "1.5rem", marginBottom: "2rem", borderRadius: "8px", backgroundColor: "#fff" }}>
        <h2>Request a Loan</h2>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.9rem", color: "#666" }}>Amount (ETH)</label>
            <input
              type="number"
              step="0.1"
              placeholder="1.5"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              style={{ padding: "0.5rem", width: "150px", border: "1px solid #ddd", borderRadius: "4px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.9rem", color: "#666" }}>Duration (days)</label>
            <input
              type="number"
              placeholder="30"
              value={loanDuration}
              onChange={(e) => setLoanDuration(e.target.value)}
              style={{ padding: "0.5rem", width: "150px", border: "1px solid #ddd", borderRadius: "4px" }}
            />
          </div>
          <button onClick={handleRequestLoan} disabled={loading} style={{ padding: "0.5rem 1rem", cursor: loading ? "not-allowed" : "pointer", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "4px", opacity: loading ? 0.6 : 1 }}>
            {loading ? "⏳ Processing..." : "Request Loan"}
          </button>
        </div>
      </section>

      {/* Pending Loan Requests */}
      <section style={{ border: "1px solid #ddd", padding: "1.5rem", borderRadius: "8px", backgroundColor: "#fff" }}>
        <h2>Available Loan Requests ({pendingRequests.length})</h2>
        {pendingRequests.length === 0 ? (
          <p style={{ color: "#999" }}>No pending loan requests at the moment</p>
        ) : (
          <div style={{ display: "grid", gap: "1rem" }}>
            {pendingRequests.map((loan) => (
              <div key={loan.id} style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "4px", backgroundColor: "#fafafa" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <p style={{ margin: "0", fontSize: "0.85rem", color: "#666" }}>
                    <strong>ID:</strong> #{loan.id} | <strong>Duration:</strong> {loan.durationDays} days
                  </p>
                </div>
                <p style={{ margin: "0 0 1rem 0", fontSize: "1.25rem", fontWeight: "bold", color: "#2196F3" }}>
                  💰 {Number(ethers.utils.formatEther(loan.amount)).toFixed(2)} ETH
                </p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {loan.borrower.toLowerCase() === userAddress?.toLowerCase() ? (
                    <p style={{ color: "#999", fontStyle: "italic", margin: "0" }}>ℹ️ This is your loan request</p>
                  ) : (
                    <button
                      onClick={() => handleFulfillLoan(loan.id, ethers.utils.formatEther(loan.amount))}
                      disabled={loading}
                      style={{
                        padding: "0.5rem 1rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        opacity: loading ? 0.6 : 1
                      }}
                    >
                      {loading ? "⏳ Processing..." : "✅ Fulfill Loan"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Loans (for borrowers to repay) */}
      <section style={{ border: "1px solid #ddd", padding: "1.5rem", marginTop: "2rem", borderRadius: "8px", backgroundColor: "#fff" }}>
        <h2>My Active Loans ({activeLoansByBorrower.length})</h2>
        {activeLoansByBorrower.length === 0 ? (
          <p style={{ color: "#999" }}>You have no active loans</p>
        ) : (
          <div style={{ display: "grid", gap: "1rem" }}>
            {activeLoansByBorrower.map((loan) => {
              const daysElapsed = Math.floor((Date.now() - loan.startTime * 1000) / (1000 * 60 * 60 * 24));
              const daysRemaining = Math.max(0, loan.durationDays - daysElapsed);
              const isOverdue = daysRemaining === 0;
              
              return (
                <div key={loan.id} style={{ 
                  border: isOverdue ? "2px solid #f44336" : "1px solid #ccc", 
                  padding: "1rem", 
                  borderRadius: "4px", 
                  backgroundColor: isOverdue ? "#ffebee" : "#fafafa" 
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                    <p style={{ margin: "0", fontSize: "0.85rem", color: "#666" }}>
                      <strong>Lender:</strong> {loan.lender.substring(0, 6)}...{loan.lender.substring(38)} | <strong>Duration:</strong> {loan.durationDays} days
                    </p>
                  </div>
                  {(() => {
                    const owedWei = loan.amount.mul(112).div(100);
                    const owedDisplay = Number(ethers.utils.formatEther(owedWei)).toFixed(2);
                    return (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                        <p style={{ margin: "0", fontSize: "1.1rem", fontWeight: "bold", color: "#2196F3" }}>
                          💰 {owedDisplay} ETH
                        </p>
                        <p style={{ margin: "0", color: isOverdue ? "#f44336" : "#4CAF50", fontWeight: "bold", fontSize: "0.9rem" }}>
                          {isOverdue ? "⚠️ OVERDUE" : `${daysRemaining} days left`}
                        </p>
                      </div>
                    );
                  })()}
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <button
                      onClick={() => handleRepayLoan(loan)}
                      disabled={loading}
                      style={{
                        padding: "0.5rem 1rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        backgroundColor: isOverdue ? "#f44336" : "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        opacity: loading ? 0.6 : 1
                      }}
                    >
                      {loading ? "⏳ Processing..." : "Repay Loan"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <ActivityFeed />
    </div>
    
  );
}

export default App;
