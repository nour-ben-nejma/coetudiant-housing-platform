import express from "express";
import cors from "cors";
import LoginController from "./Controllers/LoginController.js";
import Registration from "./Controllers/RegistrationController.js";
import Home from "./Controllers/AddHome.js";
import fac from "./Controllers/authRoutes.js";
import home from "./Controllers/Home.js";
import search from "./Controllers/SearchController.js";
import profileRoutes from "./Controllers/ProfileController.js";
import favorites from "./Controllers/FavoritesController.js";
import visitRoutes from "./Controllers/VisitController.js";
import notificationRoutes from "./Controllers/NotificationRoutes.js";
import { getPendingUsers, updateUserStatus } from "./Controllers/AdminController.js";
import auth from "./Middleware/auth.js";
import isAdmin from "./Middleware/admin.js";
import dotenv from "dotenv";

import mongoose from "mongoose";

dotenv.config();
const app = express();

// ✅ Body parser
app.use(express.json());

// ✅ CORS autorise ton front
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

const PORT = process.env.PORT || 3500;
const DB = process.env.DB;

mongoose
  .connect(DB, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// ✅ Routes
app.use("/auth", LoginController);
app.use("/auth", Registration);
app.use("/home", Home);
app.use("/api/auth", fac);
app.use("/home", home);
app.use("/api/search", search);
app.use("/api/profile", profileRoutes);
app.use("/api/favorites", favorites);
app.use("/api/visits", visitRoutes);
app.use("/api/notifications", notificationRoutes);

// ✅ Admin Routes
const adminRouter = express.Router();
adminRouter.get('/pending-users', auth, isAdmin, getPendingUsers);
adminRouter.put('/user-status/:userId', auth, isAdmin, updateUserStatus);
app.use("/api/admin", adminRouter);

// ✅ Lancement serveur
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
