/**
 * ============================================
 * File: members.js
 * Location: js/members.js
 * Purpose: Member Management CRUD Operations
 * ============================================
 */

// Note: currentUser, allMembers, allBills are declared in admin.js
// This file only uses those variables, doesn't redeclare them

let filteredMembers = [];
let currentEditMemberId = null;
let memberToDelete = null;

/**
 * Refresh members list manually
 */
async function refreshMembers() {
  console.log('Manually refreshing members...');
  showLoading(true);
  
  try {
    // Reload dashboard data
    if (window.loadDashboardData) {
      await window.loadDashboardData();
    }
    
    // Reload members table
    await loadMembers();
    
    showAlert('Members list refreshed!', 'success');
  } catch (error) {
    console.error('Error refreshing members:', error);
    showAlert('Error refreshing members. Please try again.', 'danger');
  } finally {
    showLoading(false);
  }
}

/**
 * Load and display all members
 */
async function loadMembers() {
  const tableBody = document.getElementById('membersTableBody');
  
  if (!tableBody) {
    console.log('Members table body not found');
    return;
  }
  
  try {
    console.log('Loading members... allMembers:', window.allMembers);
    
    // Check if allMembers exists
    if (!window.allMembers) {
      console.log('allMembers is not defined yet, waiting...');
      tableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 2rem;">
            <div class="spinner" style="margin: 0 auto;"></div>
            <p style="margin-top: 1rem;">Loading members...</p>
          </td>
        </tr>
      `;
      return;
    }
    
    // allMembers is loaded from admin.js
    filteredMembers = [...window.allMembers];
    console.log('Filtered members count:', filteredMembers.length);
    
    if (filteredMembers.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <div class="empty-state-icon">👥</div>
              <h3>No Members Yet</h3>
              <p>Add your first member to get started</p>
              <button class="btn btn-primary mt-3" onclick="openAddMemberModal()">Add Member</button>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    displayMembers(filteredMembers);
    console.log('Members displayed successfully');
    
  } catch (error) {
    console.error('Error loading members:', error);
    showAlert('Error loading members. Please refresh the page.', 'danger');
  }
}

/**
 * Display members in table
 */
function displayMembers(members) {
  const tableBody = document.getElementById('membersTableBody');
  
  if (members.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h3>No Members Found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  tableBody.innerHTML = members.map(member => `
    <tr>
      <td>${member.name}</td>
      <td>${member.email}</td>
      <td>${member.phone}</td>
      <td>${member.packageName || 'N/A'}</td>
      <td>${formatCurrency(member.packageAmount || 0)}</td>
      <td>${formatDate(member.joiningDate)}</td>
      <td>
        <span class="badge badge-${member.status === 'active' ? 'success' : 'danger'}">
          ${member.status || 'inactive'}
        </span>
      </td>
      <td>
        <div class="action-buttons">
          <button 
            class="btn btn-sm btn-secondary btn-icon" 
            onclick="openEditMemberModal('${member.id}')"
            title="Edit"
          >
            ✏️
          </button>
          <button 
            class="btn btn-sm btn-danger btn-icon" 
            onclick="openDeleteModal('${member.id}')"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * Search members
 */
function searchMembers() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const statusFilter = document.getElementById('statusFilter').value;
  
  filteredMembers = allMembers.filter(member => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchTerm) ||
      member.email.toLowerCase().includes(searchTerm) ||
      member.phone.includes(searchTerm) ||
      (member.packageName && member.packageName.toLowerCase().includes(searchTerm));
    
    const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  displayMembers(filteredMembers);
}

/**
 * Filter members by status
 */
function filterMembers() {
  searchMembers();
}

/**
 * Open Add Member Modal
 */
function openAddMemberModal() {
  currentEditMemberId = null;
  document.getElementById('modalTitle').textContent = 'Add New Member';
  document.getElementById('memberForm').reset();
  document.getElementById('memberId').value = '';
  document.getElementById('memberUserId').value = '';
  document.getElementById('memberStatus').value = 'active';
  document.getElementById('memberModal').classList.add('active');
}

/**
 * Open Edit Member Modal
 */
function openEditMemberModal(memberId) {
  currentEditMemberId = memberId;
  const member = allMembers.find(m => m.id === memberId);
  
  if (!member) {
    showAlert('Member not found', 'danger');
    return;
  }
  
  document.getElementById('modalTitle').textContent = 'Edit Member';
  document.getElementById('memberId').value = member.id;
  document.getElementById('memberUserId').value = member.userId || '';
  document.getElementById('memberName').value = member.name;
  document.getElementById('memberEmail').value = member.email;
  document.getElementById('memberPhone').value = member.phone;
  document.getElementById('memberAddress').value = member.address || '';
  document.getElementById('memberPackage').value = member.packageName || '';
  document.getElementById('memberAmount').value = member.packageAmount || '';
  document.getElementById('memberStatus').value = member.status || 'active';
  
  document.getElementById('memberModal').classList.add('active');
}

/**
 * Close Member Modal
 */
function closeMemberModal() {
  document.getElementById('memberModal').classList.remove('active');
  document.getElementById('memberForm').reset();
  currentEditMemberId = null;
}

/**
 * Save Member (Add or Update)
 */
document.getElementById('memberForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = document.getElementById('memberName').value.trim();
  const email = document.getElementById('memberEmail').value.trim();
  const phone = document.getElementById('memberPhone').value.trim();
  const address = document.getElementById('memberAddress').value.trim();
  const packageName = document.getElementById('memberPackage').value;
  const packageAmount = parseFloat(document.getElementById('memberAmount').value);
  const status = document.getElementById('memberStatus').value;
  
  // Validation
  if (!name || !email || !phone || !packageName || !packageAmount) {
    showAlert('Please fill all required fields', 'danger');
    return;
  }
  
  if (!isValidEmail(email)) {
    showAlert('Please enter a valid email address', 'danger');
    return;
  }
  
  if (!isValidPhone(phone)) {
    showAlert('Please enter a valid phone number (minimum 10 digits)', 'danger');
    return;
  }
  
  if (packageAmount <= 0) {
    showAlert('Package amount must be greater than 0', 'danger');
    return;
  }
  
  const saveBtn = document.getElementById('saveMemberBtn');
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<span class="spinner spinner-sm"></span> Saving...';
  
  try {
    if (currentEditMemberId) {
      // Update existing member
      await updateMember(currentEditMemberId, {
        name,
        email,
        phone,
        address,
        packageName,
        packageAmount,
        status
      });
    } else {
      // Add new member
      await addNewMember({
        name,
        email,
        phone,
        address,
        packageName,
        packageAmount,
        status
      });
    }
    
  } catch (error) {
    console.error('Error saving member:', error);
    showAlert(error.message || 'Error saving member', 'danger');
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Member';
  }
});

/**
 * Add New Member
 * Simple approach: Only save to database with fixed password format
 * Password format: Firstname@123 (First letter capital)
 */
async function addNewMember(memberData) {
  try {
    console.log('Starting to add new member...', memberData);
    
    // Generate password as Name@123 (e.g., John@123)
    const firstName = memberData.name.split(' ')[0]; // Keep original case
    const capitalizedFirstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    const password = `${capitalizedFirstName}@123`;
    console.log('Generated password:', password);
    
    // Add member directly to members collection (NO AUTH CREATION)
    console.log('Adding member to members collection...');
    const memberDoc = await window.collections.members.add({
      userId: null, // Will be set when member registers
      name: memberData.name,
      email: memberData.email,
      phone: memberData.phone,
      address: memberData.address || '',
      packageName: memberData.packageName,
      packageAmount: memberData.packageAmount,
      status: memberData.status,
      tempPassword: password,
      isRegistered: false,
      joiningDate: window.timestamp(),
      createdAt: window.timestamp()
    });
    console.log('Member added with ID:', memberDoc.id);
    
    // Show success message with password
    const credentialsText = `Email: ${memberData.email}\nPassword: ${password}`;
    
    try {
      await navigator.clipboard.writeText(credentialsText);
      alert(`✅ Member added successfully!\n\n${credentialsText}\n\n✅ Credentials copied to clipboard!\n\nNote: Member will create account on first login with these credentials.`);
    } catch (err) {
      alert(`✅ Member added successfully!\n\n${credentialsText}\n\nPlease save these credentials!`);
    }
    
    console.log('Reloading dashboard data...');
    // Reload members
    await window.loadDashboardData();
    await loadMembers();
    
    // Close modal
    closeMemberModal();
    
    console.log('Member added successfully!');
    
  } catch (error) {
    console.error('Error adding member:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    let errorMessage = 'Error adding member. Please try again.';
    if (error.code === 'permission-denied') {
      errorMessage = 'Permission denied. Please check Firestore rules.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
}

/**
 * Update Member
 */
async function updateMember(memberId, memberData) {
  try {
    // Update member in Firestore
    await window.collections.members.doc(memberId).update({
      name: memberData.name,
      email: memberData.email,
      phone: memberData.phone,
      address: memberData.address || '',
      packageName: memberData.packageName,
      packageAmount: memberData.packageAmount,
      status: memberData.status,
      updatedAt: window.timestamp()
    });
    
    // Also update in users collection if userId exists
    const member = allMembers.find(m => m.id === memberId);
    if (member && member.userId) {
      await window.collections.users.doc(member.userId).update({
        name: memberData.name,
        phone: memberData.phone,
        updatedAt: window.timestamp()
      });
    }
    
    // Log the action
    await Logger.updateMember(memberId, memberData);
    
    showAlert('Member updated successfully!', 'success');
    
    // Reload members
    await loadDashboardData();
    await loadMembers();
    
    // Close modal
    closeMemberModal();
    
  } catch (error) {
    console.error('Error updating member:', error);
    throw new Error('Error updating member. Please try again.');
  }
}

/**
 * Open Delete Modal
 */
function openDeleteModal(memberId) {
  memberToDelete = allMembers.find(m => m.id === memberId);
  
  if (!memberToDelete) {
    showAlert('Member not found', 'danger');
    return;
  }
  
  document.getElementById('deleteMemberName').textContent = memberToDelete.name;
  document.getElementById('deleteModal').classList.add('active');
}

/**
 * Close Delete Modal
 */
function closeDeleteModal() {
  document.getElementById('deleteModal').classList.remove('active');
  memberToDelete = null;
}

/**
 * Confirm Delete (Soft Delete)
 */
async function confirmDelete() {
  if (!memberToDelete) return;
  
  try {
    // Soft delete - just change status to inactive
    await window.collections.members.doc(memberToDelete.id).update({
      status: 'inactive',
      deletedAt: window.timestamp()
    });
    
    // Log the action
    await Logger.deleteMember(memberToDelete.id, memberToDelete.name);
    
    showAlert('Member deleted successfully!', 'success');
    
    // Reload members
    await loadDashboardData();
    await loadMembers();
    
    // Close modal
    closeDeleteModal();
    
  } catch (error) {
    console.error('Error deleting member:', error);
    showAlert('Error deleting member. Please try again.', 'danger');
  }
}

// Override loadDashboardData to also load members table
const originalLoadDashboard = window.loadDashboardData;
if (originalLoadDashboard) {
  window.loadDashboardData = async function() {
    await originalLoadDashboard();
    if (document.getElementById('membersTableBody')) {
      await loadMembers();
    }
  };
}

// Initialize members page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('membersTableBody')) {
    console.log('Members page detected, setting up...');
    
    // Wait for allMembers to be populated by admin.js
    const checkInterval = setInterval(() => {
      if (window.allMembers !== undefined) {
        console.log('allMembers is ready with', window.allMembers.length, 'members');
        clearInterval(checkInterval);
        loadMembers();
      }
    }, 100);
    
    // Timeout after 10 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
      if (!window.allMembers) {
        console.error('allMembers not loaded after 10 seconds');
        showAlert('Error loading members. Please refresh the page.', 'danger');
      }
    }, 10000);
  }
});

// Make functions globally available
window.openAddMemberModal = openAddMemberModal;
window.openEditMemberModal = openEditMemberModal;
window.closeMemberModal = closeMemberModal;
window.openDeleteModal = openDeleteModal;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.searchMembers = searchMembers;
window.filterMembers = filterMembers;
window.loadMembers = loadMembers;
window.refreshMembers = refreshMembers;S