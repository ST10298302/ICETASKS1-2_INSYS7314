import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ExpressBrute from "express-brute";

const router = express.Router();

var store = new ExpressBrute.MemoryStore();
var bruteforce = new ExpressBrute(store);

//sign up
router.post("/signup", async (req, res) => {
  const { name, user, password } = req.body;
  const username = name || user; // Accept both 'name' and 'user' fields
  const passwordHash = await bcrypt.hash(password, 10);
  let newDocument = {
    name: username,
    password: passwordHash
  };
  let collection = await db.collection("users");
  let result = await collection.insertOne(newDocument);
  console.log(password);
  res.send(result).status(204);
});

//login
router.post("/login", bruteforce.prevent, async (req, res) => {
  const { name, user, password } = req.body;
  const username = name || user; // Accept both 'name' and 'user' fields
  console.log(username + "+ password");
  try {
    let collection = await db.collection("users");
    let userDoc = await collection.findOne({ name: username });
    console.log("User found:", userDoc ? "YES" : "NO");
    if (!userDoc) {
      console.log("User not found in database");
      return res.status(401).json({ message: "Authentication failed" });
    }
    const passwordMatch = await bcrypt.compare(password, userDoc.password);
    console.log("Password match:", passwordMatch ? "YES" : "NO");
    if (!passwordMatch) {
      console.log("Password does not match");
      return res.status(401).json({ message: "Authentication failed" });
    } else {
      const token = jwt.sign(
        { username: username, password: password },
        "this_secret_should_be_longer_than_it_is",
        { expiresIn: "1h" }
      );
      res.status(200).json({
        message: "Authentication successful",
        token: token,
        name: username
      });
      console.log("your new token is", token);
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
});

export default router;
