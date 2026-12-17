
const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "../frontend")
));

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "rootpassword",
    database: process.env.DB_NAME || "employee_db",
    waitForConnections: true,
    connectionLimit: 10
});

// Check API health
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Employee API is running"
    });
});

// Get all employees
app.get("/api/employees", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM employees ORDER BY id DESC"
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch employees" });
    }
});

// Add employee
app.post("/api/employees", async (req, res) => {
    try {
        const { name, email, department, position, salary } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof department !== "string" || !department.trim() ||
            typeof position !== "string" || !position.trim() ||
            salary === undefined || salary === null ||
            salary === "" || !Number.isFinite(Number(salary)) ||
            Number(salary) < 0
        ) {
            return res.status(400).json({
                error: "Please provide valid employee details"
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO employees
            (name, email, department, position, salary)
            VALUES (?, ?, ?, ?, ?)`,
            [
                name.trim(),
                email.trim(),
                department.trim(),
                position.trim(),
                Number(salary)
            ]
        );

        res.status(201).json({
            message: "Employee created successfully",
            id: result.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "This email is already registered"
            });
        }

        console.error(error);
        res.status(500).json({ error: "Failed to create employee" });
    }
});

// Update employee
app.put("/api/employees/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, email, department, position, salary } = req.body;

        if (
            !Number.isInteger(id) || id <= 0 ||
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof department !== "string" || !department.trim() ||
            typeof position !== "string" || !position.trim() ||
            salary === undefined || salary === null ||
            salary === "" || !Number.isFinite(Number(salary)) ||
            Number(salary) < 0
        ) {
            return res.status(400).json({
                error: "Please provide valid employee details"
            });
        }

        const [result] = await pool.execute(
            `UPDATE employees
            SET name=?, email=?, department=?, position=?, salary=?
            WHERE id=?`,
            [
                name.trim(),
                email.trim(),
                department.trim(),
                position.trim(),
                Number(salary),
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Employee not found"
            });
        }

        res.json({ message: "Employee updated successfully" });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "This email is already registered"
            });
        }

        console.error(error);
        res.status(500).json({ error: "Failed to update employee" });
    }
});

// Delete employee
app.delete("/api/employees/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid employee ID" });
        }

        const [result] = await pool.execute(
            "DELETE FROM employees WHERE id=?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Employee not found" });
        }

        res.json({ message: "Employee deleted successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete employee" });
    }
});

// Start server after checking database connection
async function startServer() {
    try {
        await pool.query("SELECT 1");
        console.log("MySQL connected successfully");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
