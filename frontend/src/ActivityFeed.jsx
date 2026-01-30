import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import abiData from "./MiniLending.json";

const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // replace with Hardhat deploy output
const ABI = abiData.abi;

function ActivityFeed() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    async function setupListeners() {
      if (!window.ethereum) return;

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(contractAddress, ABI, provider);

      async function enrichEvent(base, event) {
        const block = await provider.getBlock(event.blockNumber);
        return {
          ...base,
          txHash: event.transactionHash,
          timestamp: new Date(block.timestamp * 1000).toLocaleString(),
          sender: event.args?.borrower || event.args?.lender || "N/A"
        };
      }

      // LoanCreated
      contract.on("LoanCreated", async (loanId, borrower, amount, durationDays, event) => {
        const enriched = await enrichEvent(
          {
            type: "LoanCreated",
            loanId: loanId.toString(),
            borrower,
            amount: ethers.utils.formatEther(amount),
            durationDays: durationDays.toString()
          },
          event
        );
        setEvents((prev) => [enriched, ...prev]);
      });

      // LoanFulfilled
      contract.on("LoanFulfilled", async (loanId, lender, startTime, event) => {
        const enriched = await enrichEvent(
          {
            type: "LoanFulfilled",
            loanId: loanId.toString(),
            lender,
            amount: "N/A" // amount not emitted, can fetch from contract if needed
          },
          event
        );
        setEvents((prev) => [enriched, ...prev]);
      });

      // LoanRepaid
      contract.on("LoanRepaid", async (loanId, event) => {
        const enriched = await enrichEvent(
          {
            type: "LoanRepaid",
            loanId: loanId.toString()
          },
          event
        );
        setEvents((prev) => [enriched, ...prev]);
      });
    }

    setupListeners();
  }, []);

  return (
    <section style={{ marginTop: "2rem", padding: "1rem", border: "1px solid #000000", borderRadius: "8px", backgroundColor: "#000000" }}>
      <h2>Activity Feed</h2>
      {events.length === 0 ? (
        <p style={{ color: "#000000" }}>No activity yet</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
          <thead>
            <tr style={{ backgroundColor: "#b93434" }}>
              <th style={{ border: "1px solid #000000", padding: "8px" }}>Type</th>
              <th style={{ border: "1px solid #000000", padding: "8px" }}>Loan ID</th>
              <th style={{ border: "1px solid #000", padding: "8px" }}>Requester</th>
              <th style={{ border: "1px solid #000", padding: "8px" }}>Sender</th>
              <th style={{ border: "1px solid #000", padding: "8px" }}>Amount</th>
              <th style={{ border: "1px solid #000", padding: "8px" }}>Tx Hash</th>
              <th style={{ border: "1px solid #000", padding: "8px" }}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e, idx) => (
              <tr key={idx}>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.type}</td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.loanId}</td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.borrower || "—"}</td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.lender || e.sender || "—"}</td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.amount || "—"}</td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>
                  <code>{e.txHash.substring(0, 10)}...</code>
                </td>
                <td style={{ border: "1px solid #000000", padding: "8px" }}>{e.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default ActivityFeed;
