const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/* ================= CREATE BOOKING ================= */
router.post("/", auth, (req, res) => {

    const { car_id, start_date, end_date } = req.body;
    const user_id = req.user.id;

    if (!car_id || !start_date || !end_date) {
        return res.status(400).json({ msg: "All fields required" });
    }

    const start = new Date(start_date);
    const end = new Date(end_date);

    if (end <= start) {
        return res.status(400).json({ msg: "End date must be after start date" });
    }

    // Fetch pricing
    db.query(
        "SELECT price_per_day, price_per_hour FROM cars WHERE id = ?",
        [car_id],
        (err, carResult) => {

            if (err) return res.status(500).json({ msg: "Server error" });
            if (carResult.length === 0)
                return res.status(404).json({ msg: "Car not found" });

            const pricePerDay = carResult[0].price_per_day;
            const pricePerHour = carResult[0].price_per_hour;

            const diffMs = end - start;
            if (diffMs <= 0) {
                return res.status(400).json({ msg: "Invalid time range" });
            }

            const totalMinutes = diffMs / (1000 * 60);
            const totalHours = totalMinutes / 60;

            if (totalHours < 4) {
                return res.status(400).json({ msg: "Minimum booking is 4 hours" });
            }

            const graceMinutes = 30;
            let total;

            if (totalHours <= 24) {
                total = Math.ceil(totalHours) * pricePerHour;
            } else {
                const fullDays = Math.floor(totalHours / 24);
                let remainingMinutes = totalMinutes - (fullDays * 24 * 60);

                if (remainingMinutes <= graceMinutes) {
                    remainingMinutes = 0;
                }

                const extraHours = Math.ceil(remainingMinutes / 60);
                total = (fullDays * pricePerDay) + (extraHours * pricePerHour);
            }

            /* ================= OVERLAP CHECK ================= */

            const overlapQuery = `
                SELECT id FROM bookings
                WHERE car_id = ?
                AND status != 'Cancelled'
                AND (start_date < ? AND end_date > ?)
            `;

            db.query(
                overlapQuery,
                [car_id, end_date, start_date],
                (err, overlapResult) => {

                    if (err) return res.status(500).json({ msg: "Server error" });

                    if (overlapResult.length > 0) {
                        return res.status(400).json({
                            msg: "Car already booked for selected time"
                        });
                    }

                    /* ================= INSERT BOOKING ================= */

                    const insertQuery = `
                        INSERT INTO bookings 
                        (user_id, car_id, start_date, end_date, total_price, status)
                        VALUES (?, ?, ?, ?, ?, 'Active')
                    `;

                    db.query(
                        insertQuery,
                        [user_id, car_id, start_date, end_date, total],
                        (err2) => {

                            if (err2) {
                                return res.status(500).json({
                                    msg: "Booking failed"
                                });
                            }

                            res.json({
                                msg: "Booking successful",
                                total
                            });
                        }
                    );
                }
            );
        }
        
    );
});

module.exports = router;