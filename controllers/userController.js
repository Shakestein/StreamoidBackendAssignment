import Product from "../models/productModel.js";
import multer from "multer";
import csv from "csv-parser";
import { Readable } from "stream";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

export const checkUpload = upload.single("csvfile");

export const uploadProducts = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded." });
  }

  const csvInvalidRows = [];
  const validRows = [];
  let rowCounter = 0;

  const bufferStream = new Readable();
  bufferStream.push(req.file.buffer);
  bufferStream.push(null);

  bufferStream
    .pipe(csv())
    .on("data", (row) => {
      rowCounter++;
      const errors = [];
      const requiredFields = ["sku", "name", "brand", "mrp", "price", "color", "size"];

      for (const field of requiredFields) {
        if (!row[field]) {
          errors.push(`Missing required field: '${field}'`);
        }
      }
      const mrp = parseFloat(row.mrp);
      const price = parseFloat(row.price);
      const quantity = parseInt(row.quantity, 10);

      if (isNaN(mrp)) errors.push("MRP must be a valid number.");
      if (isNaN(price)) errors.push("Price must be a valid number.");
      if (row.quantity && isNaN(quantity)) {
        errors.push("Quantity must be a valid integer.");
      }
      if (!isNaN(price) && !isNaN(mrp) && price > mrp) {
        errors.push(`Price (${price}) cannot be greater than MRP (${mrp}).`);
      }
      if (row.quantity && !isNaN(quantity) && quantity < 0) {
        errors.push(`Quantity (${quantity}) must be non-negative.`);
      }

      if (errors.length > 0) {
        csvInvalidRows.push({ row: rowCounter, data: row, errors: errors });
      } else {
        validRows.push({
          sku: row.sku,
          name: row.name,
          description: row.description || "",
          brand: row.brand,
          color: row.color,
          size: row.size,
          mrp,
          price,
          quantity: row.quantity ? quantity : 0,
        });
      }
    })
    .on("end", async () => {
      let savedCount = 0;
      let dbErrorRows = [];

      if (validRows.length > 0) {
        try {
          await Product.insertMany(validRows, { ordered: false });
          console.log("All valid rows inserted successfully.");
          savedCount = validRows.length;
        } catch (dbError) {
          savedCount = dbError.result.nInserted || 0;

          if (dbError.writeErrors) {
            dbError.writeErrors.forEach((err) => {
              dbErrorRows.push({
                data: err.err.op,
                errors: [err.err.errmsg],
              });
            });
          }
        }
      }

      res.status(207).json({
        message: "CSV processing complete. Some rows may have been skipped.",
        summary: {
          totalRows: rowCounter,
          successfullySaved: savedCount,
          csvValidationErrors: csvInvalidRows.length,
          databaseValidationErrors: dbErrorRows.length,
        },
        csvInvalidData: csvInvalidRows,
        dbInvalidData: dbErrorRows,
      });
    })
    .on("error", (error) => {
      res.status(500).json({
        error: "Error parsing CSV file.",
        details: error.message,
      });
    });
};

export const getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;
    const allProducts = await Product.find({}).skip(skip).limit(limit);
    return res.json(allProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
    return res.status(500).json({ error: "Failed to fetch products." });
  }
};

export const getProductsbySearch = async (req, res) => {
  try {
    const { color, brand, size, minPrice, maxPrice } = req.query;

    const filterUsed = {};
    if (color) filterUsed.color = color;
    if (brand) filterUsed.brand = brand;
    if (size) filterUsed.size = size;
    if (minPrice !== undefined || maxPrice !== undefined) {
      filterUsed.price = {};
      if (minPrice !== undefined) filterUsed.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filterUsed.price.$lte = Number(maxPrice);
    }
    const products = await Product.find(filterUsed);
    return res.json(products);
  } catch (error) {
    console.error("Error searching products:", error);
    return res.status(500).json({ error: "Failed to search products." });
  }
};
