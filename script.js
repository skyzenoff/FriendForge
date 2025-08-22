class Enhanced3DSFriends {
    constructor() {
        this.friends = [...friendsData];
        this.groups = [...groupsData];
        this.selectedFriend = null;
        this.currentView = 'friends';
        this.currentTab = 'activity';
        this.currentStatusMessage = "Ready to play!";
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateTime();
        this.renderFriendsList();
        this.renderGroups();
        this.updateConnectionStatus();
        
        // Update time every minute
        setInterval(() => this.updateTime(), 60000);
        
        // Simulate friend activity updates
        setInterval(() => this.simulateActivity(), 30000);
    }

    setupEventListeners() {
        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // Tab buttons in friend profile
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Search functionality
        document.getElementById('friendSearch').addEventListener('input', (e) => {
            this.searchFriends(e.target.value);
        });

        // Add friend button
        document.getElementById('addFriendBtn').addEventListener('click', () => {
            this.showModal('addFriendModal');
        });

        // Status setting
        document.getElementById('statusSetting').addEventListener('click', () => {
            this.showModal('statusModal');
        });

        // Modal close buttons
        document.querySelectorAll('[data-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.currentTarget.dataset.modal;
                this.hideModal(modal);
            });
        });

        // Send friend request
        document.getElementById('sendFriendRequest').addEventListener('click', () => {
            this.sendFriendRequest();
        });

        // Save status
        document.getElementById('saveStatus').addEventListener('click', () => {
            this.saveStatus();
        });

        // Status presets
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = e.currentTarget.dataset.status;
                document.getElementById('statusInput').value = status;
            });
        });

        // Message sending
        document.getElementById('sendMessage').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Create group button
        document.getElementById('createGroupBtn').addEventListener('click', () => {
            this.createGroup();
        });

        // Settings toggles
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.updateSetting(e.target.id, e.target.checked);
            });
        });
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
        });
        document.getElementById('currentTime').textContent = timeString;
    }

    updateConnectionStatus() {
        const status = document.getElementById('connectionStatus');
        const isOnline = Math.random() > 0.1; // 90% chance of being online
        
        if (isOnline) {
            status.className = 'connection-status online';
            status.innerHTML = '<i class="fas fa-wifi"></i><span>Online</span>';
        } else {
            status.className = 'connection-status offline';
            status.innerHTML = '<i class="fas fa-wifi"></i><span>Offline</span>';
        }
    }

    switchView(viewName) {
        // Update navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

        // Switch view content
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`${viewName}View`).classList.add('active');

        this.currentView = viewName;

        if (viewName === 'groups' && this.groups.length === 0) {
            this.renderGroups();
        }
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Switch tab content
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');

        this.currentTab = tabName;

        if (this.selectedFriend) {
            if (tabName === 'games') {
                this.renderGames(this.selectedFriend);
            } else if (tabName === 'messages') {
                this.renderMessages(this.selectedFriend);
            } else if (tabName === 'activity') {
                this.renderActivity(this.selectedFriend);
            }
        }
    }

    searchFriends(query) {
        const filteredFriends = this.friends.filter(friend =>
            friend.name.toLowerCase().includes(query.toLowerCase()) ||
            friend.status.toLowerCase().includes(query.toLowerCase())
        );
        this.renderFriendsList(filteredFriends);
    }

    renderFriendsList(friendsToRender = this.friends) {
        const friendsList = document.getElementById('friendsList');
        
        if (friendsToRender.length === 0) {
            friendsList.innerHTML = `
                <div style="text-align: center; color: #a0aec0; padding: 40px 20px;">
                    <i class="fas fa-user-friends" style="font-size: 32px; margin-bottom: 10px; opacity: 0.5;"></i>
                    <p>No friends found</p>
                </div>
            `;
            return;
        }

        friendsList.innerHTML = friendsToRender.map(friend => `
            <div class="friend-item ${this.selectedFriend?.id === friend.id ? 'selected' : ''}" 
                 onclick="app.selectFriend(${friend.id})">
                <div class="friend-avatar">
                    ${friend.avatar}
                    ${friend.online ? '<div class="online-dot"></div>' : ''}
                </div>
                <div class="friend-info">
                    <div class="friend-name">${friend.name}</div>
                    <div class="friend-status">${friend.status}</div>
                </div>
                <div class="friend-actions">
                    <button class="action-btn" onclick="event.stopPropagation(); app.startChat(${friend.id})" title="Send Message">
                        <i class="fas fa-comment"></i>
                    </button>
                    <button class="action-btn" onclick="event.stopPropagation(); app.removeFriend(${friend.id})" title="Remove Friend">
                        <i class="fas fa-user-minus"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    selectFriend(friendId) {
        const friend = this.friends.find(f => f.id === friendId);
        if (!friend) return;

        this.selectedFriend = friend;
        this.renderFriendsList(); // Re-render to update selection
        this.showFriendProfile(friend);
    }

    showFriendProfile(friend) {
        document.querySelector('.no-selection').style.display = 'none';
        document.getElementById('friendProfile').style.display = 'block';

        // Update profile header
        document.getElementById('profileAvatar').innerHTML = friend.avatar;
        document.getElementById('profileName').textContent = friend.name;
        document.getElementById('profileStatus').textContent = friend.status;
        
        const onlineIndicator = document.getElementById('profileOnline');
        if (friend.online) {
            onlineIndicator.className = 'online-indicator online';
            onlineIndicator.innerHTML = '<i class="fas fa-circle"></i><span>Online</span>';
        } else {
            onlineIndicator.className = 'online-indicator offline';
            onlineIndicator.innerHTML = '<i class="fas fa-circle"></i><span>Last seen ' + this.getTimeAgo(friend.lastSeen) + '</span>';
        }

        if (friend.currentGame) {
            document.getElementById('currentGame').textContent = friend.currentGame;
        }

        // Render current tab content
        this.switchTab(this.currentTab);
    }

    renderActivity(friend) {
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = friend.activity.map(activity => `
            <div class="activity-item">
                <i class="fas fa-clock"></i>
                <div>
                    <p>${activity.action}</p>
                    <span class="time-ago">${activity.time}</span>
                </div>
            </div>
        `).join('');
    }

    renderGames(friend) {
        const gamesGrid = document.getElementById('gamesGrid');
        gamesGrid.innerHTML = friend.games.map(game => `
            <div class="game-item" title="${game.name} - ${game.playTime}">
                <div class="game-icon">${game.icon}</div>
                <div class="game-name">${game.name}</div>
            </div>
        `).join('');
    }

    renderMessages(friend) {
        const messageHistory = document.getElementById('messageHistory');
        messageHistory.innerHTML = friend.messages.map(message => `
            <div class="message ${message.sent ? 'sent' : 'received'}">
                ${message.text}
                <div style="font-size: 10px; opacity: 0.7; margin-top: 2px;">${message.time}</div>
            </div>
        `).join('');
        
        // Scroll to bottom
        messageHistory.scrollTop = messageHistory.scrollHeight;
    }

    renderGroups() {
        const groupsList = document.getElementById('groupsList');
        
        if (this.groups.length === 0) {
            groupsList.innerHTML = `
                <div style="text-align: center; color: #a0aec0; padding: 40px 20px;">
                    <i class="fas fa-layer-group" style="font-size: 32px; margin-bottom: 10px; opacity: 0.5;"></i>
                    <p>No groups yet</p>
                    <p style="font-size: 12px;">Create a group to organize your friends</p>
                </div>
            `;
            return;
        }

        groupsList.innerHTML = this.groups.map(group => {
            const members = group.members.map(memberId => 
                this.friends.find(f => f.id === memberId)
            ).filter(Boolean);
            
            return `
                <div class="group-item">
                    <div class="group-header">
                        <div class="group-name">${group.name}</div>
                        <div class="group-count">${members.length} members</div>
                    </div>
                    <div class="group-members">
                        ${members.slice(0, 5).map(member => `
                            <div class="member-avatar" title="${member.name}">${member.avatar}</div>
                        `).join('')}
                        ${members.length > 5 ? `<div class="member-avatar">+${members.length - 5}</div>` : ''}
                    </div>
                    <p style="color: #a0aec0; font-size: 12px; margin-top: 8px;">${group.description}</p>
                </div>
            `;
        }).join('');
    }

    startChat(friendId) {
        this.selectFriend(friendId);
        this.switchTab('messages');
    }

    sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();
        
        if (!message || !this.selectedFriend) return;

        // Add message to friend's conversation
        this.selectedFriend.messages.push({
            text: message,
            sent: true,
            time: 'Just now'
        });

        messageInput.value = '';
        this.renderMessages(this.selectedFriend);

        // Simulate reply after a short delay
        setTimeout(() => {
            const replies = [
                "Nice!", "Sounds good!", "Sure thing!", "Let's do it!", 
                "Awesome!", "I'm in!", "Great idea!", "Count me in!"
            ];
            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            
            this.selectedFriend.messages.push({
                text: randomReply,
                sent: false,
                time: 'Just now'
            });
            
            if (this.currentTab === 'messages') {
                this.renderMessages(this.selectedFriend);
            }
        }, 2000 + Math.random() * 3000);
    }

    removeFriend(friendId) {
        if (confirm('Are you sure you want to remove this friend?')) {
            this.friends = this.friends.filter(f => f.id !== friendId);
            
            if (this.selectedFriend?.id === friendId) {
                this.selectedFriend = null;
                document.querySelector('.no-selection').style.display = 'block';
                document.getElementById('friendProfile').style.display = 'none';
            }
            
            this.renderFriendsList();
        }
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        
        // Clear form inputs
        if (modalId === 'addFriendModal') {
            document.getElementById('friendCodeInput').value = '';
            document.getElementById('friendRequestMessage').value = '';
        } else if (modalId === 'statusModal') {
            document.getElementById('statusInput').value = '';
        }
    }

    sendFriendRequest() {
        const friendCode = document.getElementById('friendCodeInput').value.trim();
        const message = document.getElementById('friendRequestMessage').value.trim();
        
        if (!friendCode) {
            alert('Please enter a friend code');
            return;
        }

        // Simulate adding a new friend
        const newFriend = {
            id: Date.now(),
            name: `Friend_${Math.floor(Math.random() * 1000)}`,
            status: "Just added!",
            online: Math.random() > 0.5,
            avatar: String.fromCharCode(65 + Math.floor(Math.random() * 26)),
            friendCode: friendCode,
            currentGame: null,
            lastSeen: new Date(),
            games: [],
            messages: message ? [{text: message, sent: true, time: 'Just now'}] : [],
            activity: [{action: 'Became friends', time: 'Just now'}]
        };

        this.friends.push(newFriend);
        this.renderFriendsList();
        this.hideModal('addFriendModal');
        
        alert('Friend request sent!');
    }

    saveStatus() {
        const status = document.getElementById('statusInput').value.trim();
        
        if (!status) {
            alert('Please enter a status message');
            return;
        }

        this.currentStatusMessage = status;
        document.getElementById('currentStatusMessage').textContent = status;
        this.hideModal('statusModal');
    }

    createGroup() {
        const groupName = prompt('Enter group name:');
        if (!groupName) return;

        const newGroup = {
            id: Date.now(),
            name: groupName,
            members: [],
            description: 'New group'
        };

        this.groups.push(newGroup);
        this.renderGroups();
    }

    updateSetting(settingId, value) {
        console.log(`Setting ${settingId} updated to ${value}`);
        // Here you would typically save the setting to localStorage or send to server
    }

    simulateActivity() {
        // Randomly update friend statuses and activities
        this.friends.forEach(friend => {
            if (Math.random() < 0.2) { // 20% chance of activity update
                const activities = [
                    'Started a new game',
                    'Completed a level',
                    'Found a rare item',
                    'Joined online match',
                    'Updated profile'
                ];
                
                const newActivity = {
                    action: activities[Math.floor(Math.random() * activities.length)],
                    time: 'Just now'
                };
                
                friend.activity.unshift(newActivity);
                friend.activity = friend.activity.slice(0, 5); // Keep only last 5 activities
            }
            
            // Randomly change online status
            if (Math.random() < 0.1) { // 10% chance of status change
                friend.online = !friend.online;
                friend.lastSeen = friend.online ? new Date() : new Date(Date.now() - Math.random() * 3600000);
            }
        });

        // Update UI if needed
        this.renderFriendsList();
        if (this.selectedFriend && this.currentTab === 'activity') {
            this.renderActivity(this.selectedFriend);
        }
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'just now';
        if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} hours ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays} days ago`;
    }
}

// Initialize the application when the page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new Enhanced3DSFriends();
});

// Handle keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Close any open modals
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

// Handle clicks outside modals to close them
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});
