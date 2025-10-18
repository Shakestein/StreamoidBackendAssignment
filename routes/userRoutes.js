import express from "express";
import {
  checkUpload,
  uploadProducts,
  getAllProducts,
  getProductsbySearch,
} from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.post("/upload", checkUpload, uploadProducts);
userRouter.get("/products", getAllProducts);
userRouter.get("/products/search", getProductsbySearch);

export { userRouter };
