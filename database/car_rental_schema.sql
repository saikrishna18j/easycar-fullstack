CREATE DATABASE car_rental;
USE car_rental;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    role ENUM('user','admin') DEFAULT 'user'
);
CREATE TABLE cars (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    model VARCHAR(100),
    price_per_day DECIMAL(10,2),
    availability BOOLEAN DEFAULT TRUE
);
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    car_id INT,
    start_date DATETIME,
    end_date DATETIME,
    total_price DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'Active',

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (car_id) REFERENCES cars(id)
);
INSERT INTO cars
(name, model, price_per_day, availability, price_per_hour, seats, fuel_type, transmission, image_url)
VALUES

('Maruti Swift', 'Hatchback', 2000.00, 1, 200.00, 5, 'Petrol', 'Manual', '/images/cars/swift.jpg'),

('Hyundai i20', 'Hatchback', 2200.00, 1, 220.00, 5, 'Petrol', 'Manual', '/images/cars/i20.jpg'),

('Tata Nexon', 'Compact SUV', 2500.00, 1, 250.00, 5, 'Petrol', 'Manual', '/images/cars/nexon.jpg'),

('Honda City', 'Sedan', 3000.00, 1, 300.00, 5, 'Petrol', 'Automatic', '/images/cars/city.jpg'),

('Hyundai Creta', 'SUV', 3500.00, 1, 350.00, 5, 'Petrol', 'Automatic', '/images/cars/creta.jpg'),

('Kia Seltos', 'SUV', 4000.00, 1, 400.00, 5, 'Petrol', 'Automatic', '/images/cars/seltos.jpg'),

('Mahindra Thar', 'Offroad SUV', 5500.00, 1, 600.00, 4, 'Diesel', 'Manual', '/images/cars/thar.jpg'),

('Toyota Fortuner', 'Premium SUV', 7500.00, 1, 800.00, 7, 'Diesel', 'Automatic', '/images/cars/fortuner.jpg'),

('BMW 3 Series', 'Luxury Sedan', 10000.00, 1, 1000.00, 4, 'Petrol', 'Automatic', '/images/cars/bmw.jpg'),

('Mercedes C-Class', 'Luxury Sedan', 12000.00, 1, 1200.00, 4, 'Petrol', 'Automatic', '/images/cars/mercedes.jpg');
SELECT * FROM cars;
CREATE TABLE locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    city VARCHAR(100),
    branch_name VARCHAR(100),
    address TEXT
);
ALTER TABLE cars
ADD COLUMN location_id INT;

ALTER TABLE cars
ADD CONSTRAINT fk_location
FOREIGN KEY (location_id) REFERENCES locations(id);

INSERT INTO locations (city, branch_name, address)
VALUES 
('Hyderabad', 'Madhapur Branch', 'Hitech City Road'),
('Bangalore', 'Indiranagar Branch', '100 Feet Road'),
('Chennai', 'T Nagar Branch', 'Anna Salai');
UPDATE cars SET location_id = 1 WHERE id IN (1,5,9);
UPDATE cars SET location_id = 2 WHERE id IN (4,8,10);
UPDATE cars SET location_id = 3 WHERE id IN (2,3,6,7);
SELECT id, name, location_id FROM cars ORDER BY location_id;
SELECT c.id, c.name, l.city, l.branch_name
FROM cars c
JOIN locations l ON c.location_id = l.id
ORDER BY l.city;