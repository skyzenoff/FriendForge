// No default data - all friends and groups will come from the database
const friendsData = [];
const groupsData = [];

// Export data for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { friendsData, groupsData };
}
