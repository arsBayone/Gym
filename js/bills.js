/**
 * ============================================
 * File: bills.js
 * Location: js/bills.js
 * Purpose: Bills Management & PDF Generation
 * ============================================
 */

let filteredBills = [];

/**
 * Initialize bills page
 */
function initializeBillsPage() {
  populateMonthFilter();
  populateYearDropdown();
  loadActiveMembersDropdown();
}

/**
 * Populate month filter dropdown
 */
function populateMonthFilter() {
  const monthFilter = document.getElementById("monthFilter");
  if (!monthFilter) return;

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  months.forEach((month, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = month;
    monthFilter.appendChild(option);
  });
}

/**
 * Populate year dropdown for bill creation
 */
function populateYearDropdown() {
  const yearSelect = document.getElementById("billYear");
  if (!yearSelect) return;

  const currentYear = new Date().getFullYear();

  for (let i = currentYear - 1; i <= currentYear + 1; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    if (i === currentYear) option.selected = true;
    yearSelect.appendChild(option);
  }
}

/**
 * Load active members into dropdown
 */
function loadActiveMembersDropdown() {
  const memberSelect = document.getElementById("billMember");
  if (!memberSelect) return;

  // Clear existing options except first
  memberSelect.innerHTML = '<option value="">Choose a member...</option>';

  // Get active members only
  const activeMembers = allMembers.filter((m) => m.status === "active");

  activeMembers.forEach((member) => {
    const option = document.createElement("option");
    option.value = member.id;
    option.textContent = `${member.name} (${member.email})`;
    option.dataset.package = member.packageName || "";
    option.dataset.amount = member.packageAmount || 0;
    memberSelect.appendChild(option);
  });
}

/**
 * Update bill amount when member is selected
 */
function updateBillAmount() {
  const memberSelect = document.getElementById("billMember");
  const selectedOption = memberSelect.options[memberSelect.selectedIndex];

  if (selectedOption.value) {
    document.getElementById("billPackage").value = selectedOption.dataset.package || "N/A";
    document.getElementById("billAmount").value = selectedOption.dataset.amount || 0;
  } else {
    document.getElementById("billPackage").value = "";
    document.getElementById("billAmount").value = "";
  }
}

/**
 * Load and display all bills
 */
async function loadBills() {
  const tableBody = document.getElementById("billsTableBody");

  try {
    // allBills is loaded from admin.js
    filteredBills = [...allBills];

    if (filteredBills.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <div class="empty-state-icon">💰</div>
              <h3>No Bills Yet</h3>
              <p>Create your first bill to get started</p>
              <button class="btn btn-primary mt-3" onclick="openCreateBillModal()">Create Bill</button>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    displayBills(filteredBills);
  } catch (error) {
    console.error("Error loading bills:", error);
    showAlert("Error loading bills. Please refresh the page.", "danger");
  }
}

/**
 * Display bills in table
 */
function displayBills(bills) {
  const tableBody = document.getElementById("billsTableBody");

  if (bills.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h3>No Bills Found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = bills
    .map(
      (bill) => `
    <tr>
      <td>${bill.memberName}</td>
      <td>${formatCurrency(bill.amount)}</td>
      <td>${getMonthName(bill.month)} ${bill.year}</td>
      <td>
        <span class="badge badge-${bill.status === "paid" ? "success" : "warning"}">
          ${bill.status}
        </span>
      </td>
      <td>${formatDate(bill.createdAt)}</td>
      <td>${bill.paidDate ? formatDate(bill.paidDate) : "-"}</td>
      <td>
        <div class="action-buttons">
          ${
            bill.status === "pending"
              ? `
            <button 
              class="btn btn-sm btn-success btn-icon" 
              onclick="markAsPaid('${bill.id}')"
              title="Mark as Paid"
            >
              ✓
            </button>
          `
              : ""
          }
          <button 
            class="btn btn-sm btn-primary btn-icon" 
            onclick="downloadReceipt('${bill.id}')"
            title="Download Receipt"
          >
            📄
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join("");
}

/**
 * Search bills
 */
function searchBills() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase();
  const statusFilter = document.getElementById("statusFilter").value;
  const monthFilter = document.getElementById("monthFilter").value;

  filteredBills = allBills.filter((bill) => {
    const matchesSearch =
      bill.memberName.toLowerCase().includes(searchTerm) || bill.amount.toString().includes(searchTerm);

    const matchesStatus = statusFilter === "all" || bill.status === statusFilter;
    const matchesMonth = monthFilter === "all" || bill.month === parseInt(monthFilter);

    return matchesSearch && matchesStatus && matchesMonth;
  });

  displayBills(filteredBills);
}

/**
 * Filter bills
 */
function filterBills() {
  searchBills();
}

/**
 * Open Create Bill Modal
 */
function openCreateBillModal() {
  // Set current month and year as default
  const currentDate = new Date();
  document.getElementById("billMonth").value = currentDate.getMonth();
  document.getElementById("billYear").value = currentDate.getFullYear();
  document.getElementById("billStatus").value = "pending";

  document.getElementById("billModal").classList.add("active");
}

/**
 * Close Bill Modal
 */
function closeBillModal() {
  document.getElementById("billModal").classList.remove("active");
  document.getElementById("billForm").reset();
}

/**
 * Create Bill Form Submit
 */
document.getElementById("billForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const memberId = document.getElementById("billMember").value;
  const amount = parseFloat(document.getElementById("billAmount").value);
  const month = parseInt(document.getElementById("billMonth").value);
  const year = parseInt(document.getElementById("billYear").value);
  const status = document.getElementById("billStatus").value;

  if (!memberId || !amount || amount <= 0) {
    showAlert("Please fill all required fields correctly", "danger");
    return;
  }

  const member = allMembers.find((m) => m.id === memberId);
  if (!member) {
    showAlert("Selected member not found", "danger");
    return;
  }

  const saveBtn = document.getElementById("saveBillBtn");
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<span class="spinner spinner-sm"></span> Creating...';

  try {
    // Create bill in Firestore
    const billData = {
      memberId: memberId,
      memberName: member.name,
      memberEmail: member.email,
      amount: amount,
      month: month,
      year: year,
      status: status,
      paidDate: status === "paid" ? window.timestamp() : null,
      createdAt: window.timestamp(),
    };

    await window.collections.bills.add(billData);

    // Log the action
    await Logger.createBill(billData);

    showAlert("Bill created successfully!", "success");

    // Reload bills
    await loadDashboardData();
    await loadBills();

    // Close modal
    closeBillModal();
  } catch (error) {
    console.error("Error creating bill:", error);
    showAlert("Error creating bill. Please try again.", "danger");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Create Bill";
  }
});

/**
 * Mark bill as paid
 */
async function markAsPaid(billId) {
  if (!confirm("Mark this bill as paid?")) {
    return;
  }

  try {
    showLoading(true);

    const bill = allBills.find((b) => b.id === billId);
    if (!bill) {
      throw new Error("Bill not found");
    }

    // Update bill status
    await collections.bills.doc(billId).update({
      status: "paid",
      paidDate: timestamp(),
    });

    // Log the action
    await Logger.markBillPaid(billId, bill.memberName, bill.amount);

    showAlert("Bill marked as paid!", "success");

    // Reload bills
    await loadDashboardData();
    await loadBills();
  } catch (error) {
    console.error("Error marking bill as paid:", error);
    showAlert("Error updating bill. Please try again.", "danger");
  } finally {
    showLoading(false);
  }
}

/**
 * Download receipt as PDF
 */
async function downloadReceipt(billId) {
  try {
    showLoading(true);

    const bill = allBills.find((b) => b.id === billId);
    if (!bill) {
      throw new Error("Bill not found");
    }

    // Get jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Add content to PDF
    // Header
    doc.setFontSize(24);
    doc.setTextColor(249, 115, 22);
    doc.text("GYM MANAGEMENT", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Payment Receipt", 105, 30, { align: "center" });

    // Line separator
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // Receipt details
    doc.setFontSize(11);
    let yPos = 50;

    doc.text("Receipt ID:", 20, yPos);
    doc.text(billId.substring(0, 12).toUpperCase(), 70, yPos);
    yPos += 10;

    doc.text("Date:", 20, yPos);
    doc.text(formatDate(bill.createdAt), 70, yPos);
    yPos += 10;

    doc.text("Status:", 20, yPos);
    doc.setTextColor(
      bill.status === "paid" ? 16 : 251,
      bill.status === "paid" ? 185 : 191,
      bill.status === "paid" ? 129 : 36
    );
    doc.text(bill.status.toUpperCase(), 70, yPos);
    doc.setTextColor(0, 0, 0);
    yPos += 20;

    // Member details
    doc.setFontSize(14);
    doc.setFont(undefined, "bold");
    doc.text("Member Details:", 20, yPos);
    yPos += 10;

    doc.setFontSize(11);
    doc.setFont(undefined, "normal");
    doc.text("Name:", 20, yPos);
    doc.text(bill.memberName, 70, yPos);
    yPos += 10;

    doc.text("Email:", 20, yPos);
    doc.text(bill.memberEmail, 70, yPos);
    yPos += 20;

    // Payment details
    doc.setFontSize(14);
    doc.setFont(undefined, "bold");
    doc.text("Payment Details:", 20, yPos);
    yPos += 10;

    doc.setFontSize(11);
    doc.setFont(undefined, "normal");
    doc.text("Month:", 20, yPos);
    doc.text(`${getMonthName(bill.month)} ${bill.year}`, 70, yPos);
    yPos += 10;

    doc.text("Amount Paid:", 20, yPos);
    doc.setFontSize(14);
    doc.setFont(undefined, "bold");
    doc.setTextColor(249, 115, 22);
    doc.text(formatCurrency(bill.amount), 70, yPos);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, "normal");
    doc.setFontSize(11);
    yPos += 10;

    if (bill.paidDate) {
      doc.text("Paid On:", 20, yPos);
      doc.text(formatDate(bill.paidDate), 70, yPos);
      yPos += 10;
    }

    // Footer
    yPos = 270;
    doc.setLineWidth(0.5);
    doc.line(20, yPos, 190, yPos);
    yPos += 10;

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text("Thank you for being a valued member!", 105, yPos, { align: "center" });
    yPos += 5;
    doc.text("For any queries, please contact the gym administration.", 105, yPos, { align: "center" });

    // Save PDF
    const fileName = `Receipt_${bill.memberName.replace(/\s/g, "_")}_${getMonthName(bill.month)}_${bill.year}.pdf`;
    doc.save(fileName);

    // Log the action
    await Logger.downloadReceipt(billId, bill.memberName);

    showAlert("Receipt downloaded successfully!", "success");
  } catch (error) {
    console.error("Error generating receipt:", error);
    showAlert("Error generating receipt. Please try again.", "danger");
  } finally {
    showLoading(false);
  }
}

// Override loadDashboardData to also load bills table
const originalLoadDashboard = window.loadDashboardData;
window.loadDashboardData = async function () {
  await originalLoadDashboard();
  if (document.getElementById("billsTableBody")) {
    await loadBills();
  }
};

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("billsTableBody")) {
    initializeBillsPage();
  }
});

// Make functions globally available
window.openCreateBillModal = openCreateBillModal;
window.closeBillModal = closeBillModal;
window.updateBillAmount = updateBillAmount;
window.searchBills = searchBills;
window.filterBills = filterBills;
window.markAsPaid = markAsPaid;
window.downloadReceipt = downloadReceipt;
