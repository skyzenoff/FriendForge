import express from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { storage } from "./storage-simple.js";

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || "fallback-secret-key",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app) {
  app.use(getSession());
  
  // Registration endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { firstName, lastName, email, password } = req.body;
      
      // Validation
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: "Tous les champs sont requis" });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Un compte avec cette adresse e-mail existe déjà" });
      }
      
      // Create user
      const userData = {
        email,
        firstName,
        lastName,
        password, // In a real app, this should be hashed
        profileImageUrl: null,
        friendCode: "",
      };
      
      const user = await storage.createUser(userData);
      
      res.json({ 
        message: "Compte créé avec succès",
        friendCode: user.friendCode
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Erreur lors de la création du compte" });
    }
  });
  
  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "E-mail et mot de passe requis" });
      }
      
      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "E-mail ou mot de passe incorrect" });
      }
      
      // In a real app, you'd verify the hashed password
      if (user.password !== password) {
        return res.status(401).json({ message: "E-mail ou mot de passe incorrect" });
      }
      
      // Update user online status
      await storage.updateUserStatus(user.id, true);
      
      // Create session
      req.session.userId = user.id;
      req.session.user = user;
      
      res.json({ message: "Connexion réussie", user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Erreur de connexion" });
    }
  });

  app.get("/api/logout", (req, res) => {
    const userId = req.session.userId;
    
    // Update user offline status
    if (userId) {
      storage.updateUserStatus(userId, false).catch(console.error);
    }
    
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      res.redirect("/");
    });
  });
}

export const isAuthenticated = async (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  // Attach user to request
  req.user = {
    claims: {
      sub: req.session.userId
    }
  };
  
  next();
};