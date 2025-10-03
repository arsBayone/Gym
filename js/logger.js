/**
 * ============================================
 * File: logger.js
 * Location: js/logger.js
 * Purpose: Logging System for Audit Trail
 * ============================================
 * 
 * Logging System
 * Logs all important actions to Firestore for audit trail
 * 
 * Action Types:
 * - CREATE, READ, UPDATE, DELETE (CRUD operations)
 * - LOGIN, LOGOUT (Authentication)
 * - SEND (Notifications)
 * - DOWNLOAD (Files/PDFs)
 */

const Logger = {
  /**
   * Log an action to Firestore
   * @param {string} action - Action type (CREATE, UPDATE, DELETE, etc.)
   * @param {string} module - Module name (MEMBER_MANAGEMENT, BILLING, etc.)
   * @param {object} details - Additional details about the action
   */
  async log(action, module, details = {}) {
    try {
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        console.warn('No user logged in, skipping log');
        return;
      }

      const logData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        action: action,
        module: module,
        details: details,
        timestamp: window.timestamp(),
        createdAt: new Date().toISOString()
      };

      // Save to Firestore
      await window.collections.logs.add(logData);
      
      // Also log to console for development
      console.log(`[LOG] ${action} in ${module}`, details);
      
    } catch (error) {
      console.error('Error logging action:', error);
      // Don't throw error - logging should not break the app
    }
  },

  /**
   * Predefined log methods for common actions
   */
  
  // Authentication logs
  loginSuccess: (email) => {
    return Logger.log('LOGIN', 'AUTHENTICATION', { 
      email: email,
      loginTime: new Date().toISOString()
    });
  },

  logout: (email) => {
    return Logger.log('LOGOUT', 'AUTHENTICATION', { 
      email: email,
      logoutTime: new Date().toISOString()
    });
  },

  // Member management logs
  createMember: (memberData) => {
    return Logger.log('CREATE', 'MEMBER_MANAGEMENT', {
      memberName: memberData.name,
      memberEmail: memberData.email,
      package: memberData.packageName
    });
  },

  updateMember: (memberId, updatedFields) => {
    return Logger.log('UPDATE', 'MEMBER_MANAGEMENT', {
      memberId: memberId,
      updatedFields: Object.keys(updatedFields)
    });
  },

  deleteMember: (memberId, memberName) => {
    return Logger.log('DELETE', 'MEMBER_MANAGEMENT', {
      memberId: memberId,
      memberName: memberName,
      action: 'Soft delete - status changed to inactive'
    });
  },

  // Billing logs
  createBill: (billData) => {
    return Logger.log('CREATE', 'BILLING', {
      memberId: billData.memberId,
      memberName: billData.memberName,
      amount: billData.amount,
      month: billData.month,
      year: billData.year
    });
  },

  markBillPaid: (billId, memberName, amount) => {
    return Logger.log('UPDATE', 'BILLING', {
      billId: billId,
      memberName: memberName,
      amount: amount,
      action: 'Marked as paid'
    });
  },

  downloadReceipt: (billId, memberName) => {
    return Logger.log('DOWNLOAD', 'BILLING', {
      billId: billId,
      memberName: memberName,
      fileType: 'PDF Receipt'
    });
  },

  // Notification logs
  sendNotification: (recipientType, recipientId, message) => {
    return Logger.log('SEND', 'NOTIFICATIONS', {
      recipientType: recipientType, // 'all' or 'single'
      recipientId: recipientId,
      messagePreview: message.substring(0, 50) + '...'
    });
  },

  /**
   * Get logs for admin view
   * @param {number} limit - Number of logs to retrieve
   * @returns {Promise<Array>} Array of log entries
   */
  async getLogs(limit = 50) {
    try {
      const snapshot = await window.collections.logs
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();
      
      const logs = [];
      snapshot.forEach(doc => {
        logs.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return logs;
    } catch (error) {
      console.error('Error fetching logs:', error);
      return [];
    }
  },

  /**
   * Get logs by user
   * @param {string} userId - User ID to filter logs
   * @param {number} limit - Number of logs to retrieve
   * @returns {Promise<Array>} Array of log entries
   */
  async getLogsByUser(userId, limit = 50) {
    try {
      const snapshot = await window.collections.logs
        .where('userId', '==', userId)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();
      
      const logs = [];
      snapshot.forEach(doc => {
        logs.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return logs;
    } catch (error) {
      console.error('Error fetching user logs:', error);
      return [];
    }
  },

  /**
   * Get logs by module
   * @param {string} module - Module name to filter logs
   * @param {number} limit - Number of logs to retrieve
   * @returns {Promise<Array>} Array of log entries
   */
  async getLogsByModule(module, limit = 50) {
    try {
      const snapshot = await window.collections.logs
        .where('module', '==', module)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();
      
      const logs = [];
      snapshot.forEach(doc => {
        logs.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return logs;
    } catch (error) {
      console.error('Error fetching module logs:', error);
      return [];
    }
  }
};

// Make Logger available globally
window.Logger = Logger;

console.log('Logger initialized');