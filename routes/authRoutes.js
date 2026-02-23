const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

/* ================= REGISTER ================= */

router.post("/register", async (req, res) => {

    try {
        let { name, email, password, confirmPassword } = req.body;

        // Trim inputs
        name = name?.trim();
        email = email?.trim().toLowerCase();
        password = password?.trim();
        confirmPassword = confirmPassword?.trim();

        if (!name || !email || !password || !confirmPassword) {
            return res.status(400).json({ msg: "All fields are required" });
        }

        /* ===== Email Format Validation ===== */
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({ msg: "Invalid email format" });
        }

        /* ===== Password Length Validation ===== */
        if (password.length < 6) {
            return res.status(400).json({
                msg: "Password must be at least 6 characters"
            });
        }

        /* ===== Confirm Password Validation ===== */
        if (password !== confirmPassword) {
            return res.status(400).json({
                msg: "Passwords do not match"
            });
        }

        // Check if email already exists
        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email],
            async (err, existingUser) => {

                if (err) {
                    console.log(err);
                    return res.status(500).json({ msg: "Server error" });
                }

                if (existingUser.length > 0) {
                    return res.status(400).json({
                        msg: "Email already registered"
                    });
                }

                // Hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Insert user
                db.query(
                    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                    [name, email, hashedPassword],
                    (err2, result) => {

                        if (err2) {
                            console.log(err2);
                            return res.status(500).json({
                                msg: "Registration failed"
                            });
                        }

                        res.status(201).json({
                            msg: "Registered Successfully"
                        });
                    }
                );
            }
        );

    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Server error" });
    }
});

/* ================= LOGIN ================= */

router.post("/login", (req, res) => {

    let { email, password } = req.body;

    email = email?.trim().toLowerCase();
    password = password?.trim();

    if (!email || !password) {
        return res.status(400).json({ msg: "All fields required" });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ msg: "Server error" });
            }

            if (result.length === 0) {
                return res.status(400).json({ msg: "User not found" });
            }

            const user = result[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({ msg: "Wrong password" });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email,
                    role: user.role
                },
                "secretkey", // ⚠ Move to .env in production
                { expiresIn: "1h" }
            );

            res.json({
                msg: "Login successful",
                token
            });
        }
    );
});

module.exports = router;