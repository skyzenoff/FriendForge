import {
  users,
  friendships,
  groups,
  groupMembers,
  messages,
  activities,
  games,
  userGames,
  type User,
  type UpsertUser,
  type Friendship,
  type Group,
  type Message,
  type Activity,
  type Game,
  type UserGame,
} from "../shared/schema.js";
import { db } from "./db.js";
import { eq, and, or, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByFriendCode(friendCode: string): Promise<User | undefined>;
  updateUserStatus(userId: string, isOnline: boolean, statusMessage?: string): Promise<void>;
  
  // Friend operations
  sendFriendRequest(userId: string, friendCode: string): Promise<{ success: boolean; message: string }>;
  acceptFriendRequest(userId: string, friendId: string): Promise<void>;
  getUserFriends(userId: string): Promise<User[]>;
  getFriendshipStatus(userId: string, friendId: string): Promise<string | null>;
  removeFriend(userId: string, friendId: string): Promise<void>;
  
  // Group operations
  createGroup(name: string, description: string, ownerId: string): Promise<Group>;
  getUserGroups(userId: string): Promise<Group[]>;
  addUserToGroup(groupId: string, userId: string): Promise<void>;
  
  // Message operations
  sendMessage(senderId: string, receiverId: string, content: string): Promise<Message>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  
  // Activity operations
  addActivity(userId: string, action: string): Promise<void>;
  getUserActivities(userId: string, limit?: number): Promise<Activity[]>;
  
  // Game operations
  getUserGames(userId: string): Promise<UserGame[]>;
  addGameToUser(userId: string, gameName: string, icon: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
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

  async getUserByFriendCode(friendCode: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.friendCode, friendCode));
    return user;
  }

  async updateUserStatus(userId: string, isOnline: boolean, statusMessage?: string): Promise<void> {
    const updateData: any = { isOnline, updatedAt: new Date() };
    if (statusMessage) {
      updateData.statusMessage = statusMessage;
    }
    
    await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId));
  }

  // Friend operations
  async sendFriendRequest(userId: string, friendCode: string): Promise<{ success: boolean; message: string }> {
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

  async acceptFriendRequest(userId: string, friendId: string): Promise<void> {
    await db.update(friendships)
      .set({ status: "accepted" })
      .where(and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)));
  }

  async getUserFriends(userId: string): Promise<User[]> {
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

  async getFriendshipStatus(userId: string, friendId: string): Promise<string | null> {
    const [friendship] = await db
      .select({ status: friendships.status })
      .from(friendships)
      .where(and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)));
    
    return friendship?.status || null;
  }

  async removeFriend(userId: string, friendId: string): Promise<void> {
    // Remove both directions of friendship
    await db.delete(friendships)
      .where(or(
        and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
        and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
      ));
  }

  // Group operations
  async createGroup(name: string, description: string, ownerId: string): Promise<Group> {
    const [group] = await db.insert(groups)
      .values({ name, description, ownerId })
      .returning();
    
    // Add owner to group
    await db.insert(groupMembers)
      .values({ groupId: group.id, userId: ownerId });
    
    return group;
  }

  async getUserGroups(userId: string): Promise<Group[]> {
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

  async addUserToGroup(groupId: string, userId: string): Promise<void> {
    await db.insert(groupMembers)
      .values({ groupId, userId });
  }

  // Message operations
  async sendMessage(senderId: string, receiverId: string, content: string): Promise<Message> {
    const [message] = await db.insert(messages)
      .values({ senderId, receiverId, content })
      .returning();
    
    return message;
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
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
  async addActivity(userId: string, action: string): Promise<void> {
    await db.insert(activities)
      .values({ userId, action });
  }

  async getUserActivities(userId: string, limit: number = 10): Promise<Activity[]> {
    const userActivities = await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
    
    return userActivities;
  }

  // Game operations
  async getUserGames(userId: string): Promise<UserGame[]> {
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

  async addGameToUser(userId: string, gameName: string, icon: string): Promise<void> {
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
  private generateFriendCode(): string {
    return Math.random().toString().slice(2, 14).padStart(12, '0');
  }

  private async getUserName(userId: string): Promise<string> {
    const user = await this.getUser(userId);
    return user?.firstName || "Unknown User";
  }
}

export const storage = new DatabaseStorage();