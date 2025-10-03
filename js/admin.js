/**
 * ============================================
 * File: admin.js
 * Location: js/admin.js
 * Purpose: Admin Dashboard Functionality
 * ============================================
 */

// Global variables
let currentUser = null;
let allMembers = [];
let allBills = [];

/**
 * Initialize admin dashboard
 */
async function initializeAdmin() {
  // Check authentication
  window.auth.onAuthStateChanged(async (user) => {
    if (!user) {
      // Not logged in, redirect to login
      window.location.href = "../index.html";
      return;
    }

    try {
      // Get user data from Firestore
      const userDoc = await window.collections.users.doc(user.uid).get();

      if (!userDoc.exists) {
        console.error("User document not found");
        await window.auth.signOut();
        window.location.href = "../index.html";
        return;
      }

      const userData = userDoc.data();

      // Check if user is admin
      if (userData.role !== "admin") {
        console.error("Unauthorized access - not an admin");
        await window.auth.signOut();
        window.location.href = "../index.html";
        return;
      }

      // Store current user
      currentUser = {
        uid: user.uid,
        email: user.email,
        ...userData,
      };

      // Update UI with user info
      updateUserProfile();

      // Load dashboard data
      await loadDashboardData();
    } catch (error) {
      console.error("Error initializing admin:", error);
      showAlert("Error loading dashboard. Please refresh the page.", "danger");
    }
  });
}

/**
 * Update user profile in sidebar
 */
function updateUserProfile() {
  const userName = document.getElementById("userName");
  const userEmail = document.getElementById("userEmail");
  const userAvatar = document.getElementById("userAvatar");

  if (userName) userName.textContent = currentUser.name || "Admin User";
  if (userEmail) userEmail.textContent = currentUser.email;
  if (userAvatar) {
    userAvatar.textContent = (currentUser.name || "A").charAt(0).toUpperCase();
  }
}

/**
 * Load dashboard statistics
 */
async function loadDashboardData() {
  try {
    showLoading(true);
    console.log("Loading dashboard data from Firestore...");

    // Fetch all members (without orderBy to avoid index issues)
    const membersSnapshot = await window.collections.members.get();

    allMembers = [];
    membersSnapshot.forEach((doc) => {
      allMembers.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    console.log("Loaded", allMembers.length, "members from Firestore");

    // Sort in JavaScript instead
    allMembers.sort((a, b) => {
      const dateA = a.joiningDate
        ? a.joiningDate.toDate
          ? a.joiningDate.toDate()
          : new Date(a.joiningDate)
        : new Date(0);
      const dateB = b.joiningDate
        ? b.joiningDate.toDate
          ? b.joiningDate.toDate()
          : new Date(b.joiningDate)
        : new Date(0);
      return dateB - dateA; // Descending order
    });

    // Fetch all bills (without orderBy to avoid index issues)
    const billsSnapshot = await window.collections.bills.get();

    allBills = [];
    billsSnapshot.forEach((doc) => {
      allBills.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    console.log("Loaded", allBills.length, "bills from Firestore");

    // Sort in JavaScript instead
    allBills.sort((a, b) => {
      const dateA = a.createdAt ? (a.createdAt.toDate ? a.createdAt.toDate() : new Date(a.createdAt)) : new Date(0);
      const dateB = b.createdAt ? (b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt)) : new Date(0);
      return dateB - dateA; // Descending order
    });

    // Update stats
    updateDashboardStats();

    // Update global references
    window.allMembers = allMembers;
    window.allBills = allBills;

    console.log("Dashboard data loaded successfully");
    console.log("Stats - Members:", allMembers.length, "Bills:", allBills.length);

    showLoading(false);
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    showAlert("Error loading data: " + error.message, "danger");
    showLoading(false);
  }
}

/**
 * Update dashboard statistics cards
 */
function updateDashboardStats() {
  console.log("Updating dashboard stats...");
  console.log("All members array:", allMembers);

  // Total members (active only)
  const activeMembers = allMembers.filter((m) => m.status === "active").length;
  console.log("Active members count:", activeMembers);

  const totalMembersEl = document.getElementById("totalMembers");
  if (totalMembersEl) {
    totalMembersEl.textContent = activeMembers;
    console.log("Updated totalMembers element");
  }

  // Calculate total revenue (paid bills)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyRevenue = allBills
    .filter((b) => b.status === "paid" && b.year === currentYear && b.month === currentMonth)
    .reduce((sum, bill) => sum + (bill.amount || 0), 0);

  console.log("Monthly revenue:", monthlyRevenue);

  const totalRevenueEl = document.getElementById("totalRevenue");
  if (totalRevenueEl) {
    totalRevenueEl.textContent = `₹${monthlyRevenue.toLocaleString()}`;
    console.log("Updated totalRevenue element");
  }

  // Pending payments
  const pendingPayments = allBills.filter((b) => b.status === "pending").length;
  console.log("Pending payments:", pendingPayments);

  const pendingPaymentsEl = document.getElementById("pendingPayments");
  if (pendingPaymentsEl) {
    pendingPaymentsEl.textContent = pendingPayments;
    console.log("Updated pendingPayments element");
  }

  // New members this month
  const newMembers = allMembers.filter((m) => {
    if (!m.joiningDate) return false;
    const joiningDate = m.joiningDate.toDate ? m.joiningDate.toDate() : new Date(m.joiningDate);
    return joiningDate.getMonth() === currentMonth && joiningDate.getFullYear() === currentYear;
  }).length;

  console.log("New members this month:", newMembers);

  const newMembersEl = document.getElementById("newMembers");
  if (newMembersEl) {
    newMembersEl.textContent = newMembers;
    console.log("Updated newMembers element");
  }

  console.log("Dashboard stats updated successfully");
}

/**
 * Show loading overlay
 */
function showLoading(show) {
  const loadingOverlay = document.getElementById("loadingOverlay");
  if (loadingOverlay) {
    if (show) {
      loadingOverlay.classList.add("active");
    } else {
      loadingOverlay.classList.remove("active");
    }
  }
}

/**
 * Show alert message
 */
function showAlert(message, type = "info") {
  const alertContainer = document.getElementById("alertContainer");
  if (!alertContainer) return;

  const alert = document.createElement("div");
  alert.className = `alert alert-${type}`;

  const icon = type === "success" ? "✅" : type === "danger" ? "⚠️" : "ℹ️";

  alert.innerHTML = `
    <span>${icon}</span>
    <span>${message}</span>
  `;

  alertContainer.innerHTML = "";
  alertContainer.appendChild(alert);

  // Auto remove after 5 seconds
  setTimeout(() => {
    alert.remove();
  }, 5000);
}

/**
 * Logout function
 */
async function logout() {
  if (!confirm("Are you sure you want to logout?")) {
    return;
  }

  try {
    // Log the logout
    await Logger.logout(currentUser.email);

    // Sign out
    await window.auth.signOut();

    // Redirect to login
    window.location.href = "../index.html";
  } catch (error) {
    console.error("Error logging out:", error);
    showAlert("Error logging out. Please try again.", "danger");
  }
}

/**
 * Toggle sidebar on mobile
 */
function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".sidebar-overlay");

  if (sidebar) sidebar.classList.toggle("active");
  if (overlay) overlay.classList.toggle("active");
}

/**
 * Close sidebar when clicking overlay
 */
function setupSidebarOverlay() {
  const overlay = document.querySelector(".sidebar-overlay");
  if (overlay) {
    overlay.addEventListener("click", toggleSidebar);
  }
}

/**
 * Set active navigation item
 */
function setActiveNav() {
  const currentPage = window.location.pathname.split("/").pop();
  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach((item) => {
    const href = item.getAttribute("href");
    if (href && href.includes(currentPage)) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
}

/**
 * Format date for display
 */
function formatDate(date) {
  if (!date) return "N/A";

  const d = date.toDate ? date.toDate() : new Date(date);
  const options = { year: "numeric", month: "short", day: "numeric" };
  return d.toLocaleDateString("en-IN", options);
}

/**
 * Format currency
 */
function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/**
 * Get month name from number
 */
function getMonthName(monthNumber) {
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
  return months[monthNumber] || "Unknown";
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number (any digits allowed, minimum 10)
 */
function isValidPhone(phone) {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, "");
  // Check if it has at least 10 digits
  return digitsOnly.length >= 10;
}

/**
 * Generate random password
 */
function generatePassword() {
  const length = 8;
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("Admin dashboard initializing...");

  // Setup sidebar overlay
  setupSidebarOverlay();

  // Set active navigation
  setActiveNav();

  // Setup logout button
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }

  // Setup menu toggle for mobile
  const menuToggle = document.querySelector(".menu-toggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", toggleSidebar);
  }

  // Initialize admin
  initializeAdmin();
});

// Make functions and variables globally available
window.logout = logout;
window.toggleSidebar = toggleSidebar;
window.showAlert = showAlert;
window.showLoading = showLoading;
window.loadDashboardData = loadDashboardData;
window.allMembers = allMembers;
window.allBills = allBills;
window.currentUser = currentUser;
