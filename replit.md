# Enhanced 3DS Friends List - Homebrew

## Overview

This is a web-based simulation of an enhanced Nintendo 3DS Friends List interface built with vanilla HTML, CSS, and JavaScript. The application recreates the dual-screen layout of the Nintendo 3DS, providing an interactive friends management system with features like friend profiles, messaging, activity tracking, and group management. It serves as a nostalgic recreation of the 3DS social features with modern web technologies.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single Page Application (SPA)**: Built entirely with vanilla web technologies (HTML5, CSS3, JavaScript ES6+)
- **Dual Screen Layout**: Mimics the Nintendo 3DS hardware with top and bottom screen sections
- **Component-Based Structure**: Uses a class-based JavaScript architecture with the main `Enhanced3DSFriends` class managing the entire application state
- **Responsive Design**: CSS flexbox and grid layouts ensure proper rendering across different screen sizes
- **Event-Driven Programming**: Implements event listeners for user interactions and periodic updates

### Data Management
- **In-Memory Data Storage**: Friend and group data stored in JavaScript objects within `friends-data.js`
- **State Management**: Application state managed through the main class with properties for selected friend, current view, and active tabs
- **Real-Time Simulation**: Periodic updates simulate friend activity and status changes using `setInterval`

### UI/UX Design Patterns
- **Nostalgic Nintendo 3DS Theme**: Dark color scheme with gradients matching the original 3DS interface
- **Tab Navigation**: Multi-tab interface for different content sections (activity, games, messages)
- **Modal Dialogs**: Overlay system for adding friends and other interactions
- **Search Functionality**: Real-time friend search with filtering capabilities
- **Status Indicators**: Visual indicators for online/offline status and connection state

### Feature Architecture
- **Friend Management**: Add, remove, and organize friends with detailed profiles
- **Group System**: Create and manage friend groups for better organization
- **Messaging System**: Simulated messaging interface with message history
- **Activity Tracking**: Timeline of friend activities and game progress
- **Game Library**: Display of friends' game collections with play time tracking

## External Dependencies

### CSS Framework
- **Font Awesome 6.0.0**: Icon library loaded via CDN for UI icons and symbols

### No Backend Dependencies
- **Pure Frontend Application**: No server-side components, databases, or external APIs required
- **Static Hosting Compatible**: Can be deployed on any static web hosting service
- **No Authentication System**: Runs entirely in the browser without user accounts or data persistence

### Browser Requirements
- **Modern Web Browser**: Requires ES6+ JavaScript support
- **Local Storage**: Uses browser's local storage for any persistent data (if implemented)
- **CSS3 Support**: Requires modern CSS features like flexbox, grid, and CSS variables