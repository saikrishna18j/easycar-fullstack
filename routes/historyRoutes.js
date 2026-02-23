const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/* ================= GET BOOKING HISTORY ================= */

router.get("/", auth, (req, res) => {

    const user_id = req.user.id;

    const query = `
        SELECT 
            b.id,
            c.name AS car_name,
            l.city,
            l.branch_name,
            b.start_date,
            b.end_date,
            b.total_price,
            b.status
        FROM bookings b
        JOIN cars c ON b.car_id = c.id
        JOIN locations l ON c.location_id = l.id
        WHERE b.user_id = ?
        ORDER BY b.id DESC
    `;

    db.query(query, [user_id], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({ msg: "Server error" });
        }

        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");

        res.json(result);
    });
});


/* ================= CANCEL BOOKING ================= */

router.put("/cancel/:id", auth, (req, res) => {

    const bookingId = req.params.id;
    const user_id = req.user.id;

    db.query(
        `UPDATE bookings 
         SET status = 'Cancelled' 
         WHERE id = ? 
         AND user_id = ? 
         AND status != 'Cancelled'`,
        [bookingId, user_id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ msg: "Cancel failed" });
            }

            if (result.affectedRows === 0) {
                return res.status(400).json({
                    msg: "Booking cannot be cancelled"
                });
            }

            res.json({
                msg: "Booking cancelled successfully"
            });
        }
    );
});

module.exports = router;