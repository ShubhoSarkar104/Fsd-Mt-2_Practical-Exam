
const express = require("express");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB")
.then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err.message);
});

// Product Schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    }
});

// Product Model
const Product = mongoose.model("Product", productSchema);


// 1. CREATE - Add a new product
app.post("/products", async (req, res) => {
    try {
        const product = new Product(req.body);

        const savedProduct = await product.save();

        res.status(201).json(savedProduct);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// 2. READ - Get all products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json(products);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// 3. UPDATE - Update product using ID
app.put("/products/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product Not Found"
            });
        }

        res.status(200).json(updatedProduct);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// 4. DELETE - Delete product using ID
app.delete("/products/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product Not Found"
            });
        }

        res.status(200).json({
            message: "Product Deleted Successfully",
            product: deletedProduct
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
