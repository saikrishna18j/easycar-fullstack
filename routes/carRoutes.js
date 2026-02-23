const express = require("express");
const db = require("../config/db");

const router = express.Router();

/* ================= GET ALL AVAILABLE CARS ================= */

router.get("/", (req, res) => {

  const { city } = req.query;

  let query = `
    SELECT c.*, l.city, l.branch_name
    FROM cars c
    JOIN locations l ON c.location_id = l.id
    WHERE c.availability = TRUE
  `;

  const values = [];

  // Optional city filter
  if (city) {
    query += " AND l.city = ?";
    values.push(city);
  }

  db.query(query, values, (err, result) => {

    if (err) {
      console.log(err);
      return res.status(500).json({ msg: "Server error" });
    }

    res.json(result);
  });
});


/* ================= ADD NEW CAR ================= */

router.post("/", (req, res) => {

  const {
    name,
    model,
    price_per_day,
    price_per_hour,
    seats,
    fuel_type,
    transmission,
    image_url,
    location_id
  } = req.body;

  // Basic validation
  if (!name || !model || !price_per_day || !price_per_hour || !location_id) {
    return res.status(400).json({ msg: "Required fields missing" });
  }

  const query = `
    INSERT INTO cars 
    (name, model, price_per_day, price_per_hour, seats, fuel_type, transmission, image_url, availability, location_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?)
  `;

  db.query(
    query,
    [
      name,
      model,
      price_per_day,
      price_per_hour,
      seats || 5,
      fuel_type || "Petrol",
      transmission || "Manual",
      image_url || "/images/cars/default.jpg",
      location_id
    ],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({ msg: "Car add failed" });
      }

      res.status(201).json({
        msg: "Car added successfully",
        car_id: result.insertId
      });
    }
  );
});

module.exports = router;