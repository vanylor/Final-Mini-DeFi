// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MiniLending {
    struct Loan {
        address lender;
        address borrower;
        uint256 amount;
        uint256 durationDays;  // Duration in days
        uint256 startTime;     // When the loan was funded
        bool repaid;
    }

    Loan[] public loans;

    // Fixed interest rate (percent)
    uint256 public constant INTEREST_RATE_PERCENT = 12;

    event LoanCreated(uint256 indexed loanId, address indexed borrower, uint256 amount, uint256 durationDays);
    event LoanFulfilled(uint256 indexed loanId, address indexed lender, uint256 startTime);
    event LoanRepaid(uint256 indexed loanId);

    // Borrower requests a loan with duration
    function requestLoan(uint256 amount, uint256 durationDays) external {
        require(amount > 0, "Amount must be greater than 0");
        require(durationDays > 0, "Duration must be greater than 0");
        
        loans.push(Loan({
            lender: address(0),
            borrower: msg.sender,
            amount: amount,
            durationDays: durationDays,
            startTime: 0,
            repaid: false
        }));
        emit LoanCreated(loans.length - 1, msg.sender, amount, durationDays);
    }

    // Lender fulfills a loan request
    function fulfillLoan(uint256 _loanId) external payable {
        Loan storage loan = loans[_loanId];
        require(loan.lender == address(0), "Already funded");
        require(msg.value == loan.amount, "Send exact amount");

        loan.lender = msg.sender;
        loan.startTime = block.timestamp;
        payable(loan.borrower).transfer(msg.value);
        emit LoanFulfilled(_loanId, msg.sender, block.timestamp);
    }

    // Repay a loan
    function repay(uint256 _loanId) external payable {
        Loan storage loan = loans[_loanId];
        require(msg.sender == loan.borrower, "Only borrower can repay");
        uint256 owed = computeOwedAmount(loan.amount);
        require(msg.value == owed, "Repay full amount with interest");
        require(loan.lender != address(0), "Loan not funded yet");
        
        loan.repaid = true;
        payable(loan.lender).transfer(msg.value);
        emit LoanRepaid(_loanId);
    }

    // Calculate owed amount including fixed interest
    function computeOwedAmount(uint256 principal) public pure returns (uint256) {
        return principal + (principal * INTEREST_RATE_PERCENT) / 100;
    }

    // Get all loans
    function getAllLoans() external view returns (Loan[] memory) {
        return loans;
    }

    // Get pending loan requests with their IDs
    function getPendingRequestsWithIds() external view returns (
        uint256[] memory ids,
        Loan[] memory requests
    ) {
        uint256 count = 0;
        for (uint i = 0; i < loans.length; i++) {
            if (loans[i].lender == address(0)) {
                count++;
            }
        }

        ids = new uint256[](count);
        requests = new Loan[](count);
        uint256 index = 0;
        for (uint i = 0; i < loans.length; i++) {
            if (loans[i].lender == address(0)) {
                ids[index] = i;
                requests[index] = loans[i];
                index++;
            }
        }
    }

    // Get active loans for a borrower (funded but not repaid)
    function getActiveLoansByBorrower(address borrower) external view returns (
        uint256[] memory ids,
        Loan[] memory activeLoan
    ) {
        uint256 count = 0;
        for (uint i = 0; i < loans.length; i++) {
            if (loans[i].borrower == borrower && loans[i].lender != address(0) && !loans[i].repaid) {
                count++;
            }
        }

        ids = new uint256[](count);
        activeLoan = new Loan[](count);
        uint256 index = 0;
        for (uint i = 0; i < loans.length; i++) {
            if (loans[i].borrower == borrower && loans[i].lender != address(0) && !loans[i].repaid) {
                ids[index] = i;
                activeLoan[index] = loans[i];
                index++;
            }
        }
    }

    // Get totals for a user
    function getUserTotals(address user) external view returns (
        uint256 walletBalance,
        uint256 totalLoaned,
        uint256 totalOwed
    ) {
        uint256 loaned = 0;
        uint256 owed = 0;

        for (uint i = 0; i < loans.length; i++) {
            Loan memory l = loans[i];
            if (l.lender == user && !l.repaid) {
                loaned += l.amount;
            }
            if (l.borrower == user && !l.repaid && l.lender != address(0)) {
                // Only count owed if the loan has been funded (lender set)
                owed += computeOwedAmount(l.amount);
            }
        }

        return (user.balance, loaned, owed);
    }
}

