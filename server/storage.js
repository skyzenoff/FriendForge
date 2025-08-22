import {
  users,
  friendships,
  groups,
  groupMembers,
  messages,
  activities,
  games,
  userGames,
} from "../shared/schema.js";
import { db } from "./db.js";
import { eq, and, or, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id);
  upsertUser(user: UpsertUser);
  getUserByFriendCode(friendCode);
  updateUserStatus(userId, isOnline, statusMessage?);
  
  // Friend operations
  sendFriendRequest(userId, friendCode);
  acceptFriendRequest(userId, friendId);
  getUserFriends(userId);
  getFriendshipStatus(userId, friendId);
  removeFriend(userId, friendId);
  
  // Group operations
  createGroup(name, description, ownerId);
  getUserGroups(userId);
  addUserToGroup(groupId, userId);
  
  // Message operations
  sendMessage(senderId, receiverId, content);
  getConversation(userId1, userId2);
  
  // Activity operations
  addActivity(userId, action);
  getUserActivities(userId, limit?);
  
  // Game operations
  getUserGames(userId);
  addGameToUser(userId, gameName, icon);
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser) {
    // Generate unique friend code if not provided
    if (!userData.friendCode) {
      userData.friendCode = this.generateFriendCode();
    }
    
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByFriendCode(friendCode) {
    const [user] = await db.select().from(users).where(eq(users.friendCode, friendCode));
    return user;
  }

  async updateUserStatus(userId, isOnline, statusMessage?) {
    const updateData = { isOnline, updatedAt: new Date() };
    if (statusMessage) {
      updateData.statusMessage = statusMessage;
    }
    
    await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId));
  }

  // Friend operations
  async sendFriendRequest(userId, friendCode) {
    // Find user by friend code
    const friend = await this.getUserByFriendCode(friendCode);
    if (!friend) {
      return { success: false, message: "Friend code not found" };
    }
    
    if (friend.id === userId) {
      return { success: false, message: "You cannot add yourself as a friend" };
    }
    
    // Check if friendship already exists
    const existingFriendship = await this.getFriendshipStatus(userId, friend.id);
    if (existingFriendship) {
      return { success: false, message: "Friendship already exists" };
    }
    
    // Create friendship
    await db.insert(friendships).values({
      userId,
      friendId: friend.id,
      status: "accepted" // Auto-accept for simplicity
    });
    
    // Create reverse friendship
    await db.insert(friendships).values({
      userId: friend.id,
      friendId: userId,
      status: "accepted"
    });
    
    // Add activity
    await this.addActivity(userId, `Added ${friend.firstName || "Friend"} as a friend`);
    await this.addActivity(friend.id, `${await this.getUserName(userId)} added you as a friend`);
    
    return { success: true, message: "Friend added successfully!" };
  }

  async acceptFriendRequest(userId, friendId) {
    await db.update(friendships)
      .set({ status: "accepted" })
      .where(and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)));
  }

  async getUserFriends(userId) {
    const friendsData = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        friendCode: users.friendCode,
        statusMessage: users.statusMessage,
        isOnline: users.isOnline,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(friendships)
      .innerJoin(users, eq(friendships.friendId, users.id))
      .where(and(eq(friendships.userId, userId), eq(friendships.status, "accepted")));
    
    return friendsData;
  }

  async getFriendshipStatus(userId, friendId) {
    const [friendship] = await db
      .select({ status: friendships.status })
      .from(friendships)
      .where(and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)));
    
    return friendship?.status || null;
  }

  async removeFriend(userId, friendId) {
    // Remove both directions of friendship
    await db.delete(friendships)
      .where(or(
        and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
        and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
      ));
  }

  // Group operations
  async createGroup(name, description, ownerId) {
    const [group] = await db.insert(groups)
      .values({ name, description, ownerId })
      .returning();
    
    // Add owner to group
    await db.insert(groupMembers)
      .values({ groupId: group.id, userId: ownerId });
    
    return group;
  }

  async getUserGroups(userId) {
    const userGroups = await db
      .select({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        ownerId: groups.ownerId,
        createdAt: groups.createdAt,
      })
      .from(groupMembers)
      .innerJoin(groups, eq(groupMembers.groupId, groups.id))
      .where(eq(groupMembers.userId, userId));
    
    return userGroups;
  }

  async addUserToGroup(groupId, userId) {
    await db.insert(groupMembers)
      .values({ groupId, userId });
  }

  // Message operations
  async sendMessage(senderId, receiverId, content) {
    const [message] = await db.insert(messages)
      .values({ senderId, receiverId, content })
      .returning();
    
    return message;
  }

  async getConversation(userId1, userId2) {
    const conversation = await db
      .select()
      .from(messages)
      .where(or(
        and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
        and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
      ))
      .orderBy(desc(messages.createdAt))
      .limit(50);
    
    return conversation.reverse();
  }

  // Activity operations
  async addActivity(userId, action) {
    await db.insert(activities)
      .values({ userId, action });
  }

  async getUserActivities(userId, limit = 10) {
    const userActivities = await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
    
    return userActivities;
  }

  // Game operations
  async getUserGames(userId) {
    const userGamesData = await db
      .select({
        id: userGames.id,
        userId: userGames.userId,
        gameId: userGames.gameId,
        playTime: userGames.playTime,
        isCurrentlyPlaying: userGames.isCurrentlyPlaying,
        lastPlayed: userGames.lastPlayed,
        gameName: games.name,
        gameIcon: games.icon,
      })
      .from(userGames)
      .innerJoin(games, eq(userGames.gameId, games.id))
      .where(eq(userGames.userId, userId));
    
    return userGamesData as any;
  }

  async addGameToUser(userId, gameName, icon) {
    // Find or create game
    let [game] = await db.select().from(games).where(eq(games.name, gameName));
    if (!game) {
      [game] = await db.insert(games)
        .values({ name: gameName, icon })
        .returning();
    }
    
    // Add game to user
    await db.insert(userGames)
      .values({
        userId,
        gameId: game.id,
        playTime: "0 hours",
        isCurrentlyPlaying: false,
      });
  }

  // Helper methods
  private generateFriendCode() {
    return Math.random().toString().slice(2, 14).padStart(12, '0');
  }

  private async getUserName(userId) {
    const user = await this.getUser(userId);
    return user?.firstName || "Unknown User";
  }
}

export const storage = new DatabaseStorage();