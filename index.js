import express from "express";
import { userRouter } from "./routes/userRoutes.js";
import { connectDB } from "./utils/connectDB.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

app.use("/", userRouter);

app.listen(3000, () => {
  console.log("Server is Running in PORT 3000");
});
