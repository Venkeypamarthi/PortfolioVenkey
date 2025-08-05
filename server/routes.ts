import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Example test route
  app.get("/api/hello", (_req, res) => {
    res.json({ message: "Hello from Express!" });
  });

  return httpServer;
}
