# Streamoid Backend Project

##  Overview
This project implements the backend service for the Streamoid take-home exercise. It allows sellers to upload their product catalog (CSV), validate it, store valid products in a database, and access them via RESTful APIs for listing and searching.

---

##  Requirements

### Functional Requirements
1. **CSV Upload & Storage**
   - **Endpoint:** `POST /upload`
   - Accept a CSV file as multipart form data.
   - Parse and validate each row based on the following rules:
     - `price <= mrp`
     - `quantity >= 0`
     - Required fields: `sku`, `name`, `brand`, `mrp`, `price`
   - Store valid rows in a database (SQLite or PostgreSQL).
   - Return the number of stored and failed rows.

2. **List Products**
   - **Endpoint:** `GET /products`
   - Return all stored products.
   - Support pagination using query parameters `page` and `limit`.

3. **Search Products**
   - **Endpoint:** `GET /products/search`
   - Support filters via query parameters:
     - Filter by brand → `/products/search?brand=StreamThreads`
     - Filter by color → `/products/search?color=Red`
     - Filter by price range → `/products/search?minPrice=500&maxPrice=2000`

### Validation Rules
| Field | Validation Rule | Required |
|--------|------------------|-----------|
| sku | Must be unique  |
| name | Cannot be empty  |
| brand | Cannot be empty  |
| mrp | Must be numeric  |
| price | Must be numeric and ≤ mrp  |
| quantity | Must be integer and ≥ 0  |
| color, size | Optional  |

---

##  Tech Stack
- **Language:** Node.js
- **Database:** MongoAtlas
- **Framework:** Express

---

##  API Documentation

### 1️⃣ Upload Products
**Endpoint:** `POST /upload`

**Request:**
```bash
curl -X POST -F "file=@test_products.csv" http://localhost:3000/upload
```

**Response:**
```json
{
  "stored": 18,
  "failed": [
    "JEANS-BLK-030",
    "TSHIRT-NO-BRAND",
    "INVALID-MRP",
    "NEG-QUANTITY",
    "MISSING-FIELDS",
    "BAD-DATA"
  ]
}
```

### 2️⃣ List Products
**Endpoint:** `GET /products`

**Query Parameters:**
- `page`: page number (default = 1)
- `limit`: items per page (default = 10)

**Example:**
```bash
GET /products?page=1&limit=5
```

**Response:**
```json
[
  {
    "sku": "TSHIRT-RED-001",
    "name": "Classic Cotton T-Shirt",
    "brand": "StreamThreads",
    "color": "Red",
    "size": "M",
    "mrp": 799,
    "price": 499,
    "quantity": 20
  },
  {
    "sku": "JEANS-BLU-032",
    "name": "Slim Fit Jeans",
    "brand": "DenimWorks",
    "color": "Blue",
    "size": "32",
    "mrp": 1999,
    "price": 1599,
    "quantity": 15
  }
]
```

### 3️⃣ Search Products
**Endpoint:** `GET /products/search`

**Example 1: Search by Brand**
```bash
GET /products/search?brand=BloomWear
```

**Example 2: Search by Price Range**
```bash
GET /products/search?minPrice=500&maxPrice=2500
```

**Response:**
```json
[
  {
    "sku": "DRESS-PNK-S",
    "name": "Floral Summer Dress",
    "brand": "BloomWear",
    "color": "Pink",
    "size": "S",
    "mrp": 2499,
    "price": 2199,
    "quantity": 10
  }
]
```

---

##  Database Schema Example
| Column | Type | Description |
|---------|------|-------------|
| id | Integer (Auto Increment) | Primary Key |
| sku | String | Unique Product Code |
| name | String | Product Title |
| brand | String | Brand Name |
| color | String | Product Color |
| size | String | Product Size |
| mrp | Float | Maximum Retail Price |
| price | Float | Selling Price |
| quantity | Integer | Available Quantity |

---

##  Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/Shakestein/streamoid-backend-task.git
cd streamoid-backend-task
```

### 2. Install Dependencies

**Node.js Example:**
```bash
npm install
```

### 3. Run the Server
```bash
node index.js
```

Server will start at:
```
http://localhost:3000
```

### 4. Test Using Provided CSV
Upload the provided [`test_products.csv`](./test_products.csv) using the `/upload` endpoint.

---
"# StreamoidBackendAssignment" 
