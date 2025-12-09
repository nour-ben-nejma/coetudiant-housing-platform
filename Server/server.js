import express from "express";
import cors from "cors";
import LoginController from "./Controllers/LoginController.js";
import Registration from "./Controllers/RegistrationController.js";
import Home from "./Controllers/AddHome.js";
import fac from "./Controllers/authRoutes.js"; 
import home from "./Controllers/Home.js";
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

// ✅ Connexion MongoDB CORRIGÉE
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
// ✅ Lancement serveur
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
