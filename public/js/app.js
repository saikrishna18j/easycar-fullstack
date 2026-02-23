let selectedCarId = null;
let selectedCarPricePerDay = 0;
let selectedCarPricePerHour = 0;

/* ================= INIT ================= */

document.addEventListener("DOMContentLoaded", () => {

    updateNavbar();

    // Load cars if container exists
    if (document.getElementById("carsContainer")) {
        fetchCars();
    }

    //  City Filter Dropdown Listener
    const cityFilter = document.getElementById("cityFilter");
    if (cityFilter) {
        cityFilter.addEventListener("change", fetchCars);
    }

    // Booking date inputs
    const startInput = document.getElementById("startDate");
    const endInput = document.getElementById("endDate");

    if (startInput && endInput) {
        startInput.addEventListener("change", updatePricePreview);
        endInput.addEventListener("change", updatePricePreview);
    }
});

/* ================= NAVBAR CONTROL ================= */

function updateNavbar() {

    const token = localStorage.getItem("token");

    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const dashboardBtn = document.getElementById("dashboardBtn");

    if (loginBtn) loginBtn.style.display = token ? "none" : "inline-block";
    if (logoutBtn) logoutBtn.style.display = token ? "inline-block" : "none";
    if (dashboardBtn) dashboardBtn.style.display = token ? "inline-block" : "none";
}

/* ================= FETCH CARS ================= */

function fetchCars() {

    const container = document.getElementById("carsContainer");
    if (!container) return;

    const city = document.getElementById("cityFilter")?.value;
    let url = "/api/cars";
    if (city) {
        url += "?city=" + city;
    }
    fetch(url)

        .then(res => res.json())
        .then(data => {

            container.innerHTML = ""; // Clear before rendering

            data.forEach(car => {

                const card = document.createElement("div");
                card.className = "car-card";

                card.innerHTML = `
                    <!-- Car Image -->
                    <div class="car-image-wrapper">
                        <img src="${car.image_url || '/images/cars/default.jpg'}"
                             alt="${car.name}"
                             class="car-image"
                             onerror="this.src='/images/cars/default.jpg'">
                    </div>

                    <h3>${car.name}</h3>

                    <div class="location-badge">
                         <i class="fa-solid fa-location-dot"></i>
                         ${car.city} - ${car.branch_name}
                    </div>

                    <div style="margin-bottom:8px;">
                        <span class="badge">${car.model || ''}</span>
                    </div>

                    <div class="car-specs">
                        <div class="spec-badge seat-info">
                            <i class="fa-solid fa-user"></i>
                            ${car.seats}
                            <span class="tooltip">
                                ${car.seats} Seater
                            </span>
                        </div>

                        <div class="spec-badge">
                            <i class="fa-solid fa-gas-pump"></i>
                            ${car.fuel_type}
                        </div>

                        <div class="spec-badge">
                            <i class="fa-solid fa-gear"></i>
                            ${car.transmission}
                        </div>
                    </div>

                    <p class="price">
                        ₹${car.price_per_day} <span>/day</span><br>
                        <span style="font-size:14px; color:#666;">
                            + ₹${car.price_per_hour} per hour
                        </span>
                    </p>

                    <button class="btn-book">Book Now</button>
                `;

                // Safe click event (better than inline JSON)
                card.querySelector(".btn-book")
                    .addEventListener("click", () => openModal(car));

                container.appendChild(card);
            });

        })
        .catch(() => showToast("Error loading cars", "error"));
}

/* ================= MODAL ================= */

function openModal(car) {

    const token = localStorage.getItem("token");

    if (!token) {
        showToast("Please login first", "info");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);
        return;
    }

    selectedCarId = car.id;
    selectedCarPricePerDay = car.price_per_day;
    selectedCarPricePerHour = car.price_per_hour;

    const modalTitle = document.getElementById("modalTitle");
    if (modalTitle) {
        modalTitle.innerText = "Book " + car.name;
    }

    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";

    // Hide booking summary initially
    document.getElementById("bookingSummary").style.display = "none";

    document.getElementById("bookingModal").style.display = "flex";
}

function closeModal() {

    const modal = document.getElementById("bookingModal");
    if (modal) {
        modal.style.display = "none";
    }

    const modalTitle = document.getElementById("modalTitle");
    if (modalTitle) {
        modalTitle.innerText = "Book Car";
    }
}

/* ================= BOOKING SUMMARY ================= */

function updatePricePreview() {

    const startValue = document.getElementById("startDate").value;
    const endValue = document.getElementById("endDate").value;

    const summaryBox = document.getElementById("bookingSummary");
    const summaryDetails = document.getElementById("summaryDetails");

    if (!startValue || !endValue) {
        if (summaryBox) summaryBox.style.display = "none";
        return;
    }

    const start = new Date(startValue);
    const end = new Date(endValue);

    if (end <= start) {
        if (summaryBox) summaryBox.style.display = "none";
        return;
    }

    const diffMs = end - start;
    const totalMinutes = diffMs / (1000 * 60);
    const totalHoursRaw = totalMinutes / 60;

    const minimumHours = 4;
    const graceMinutes = 30;

    if (totalHoursRaw < minimumHours) {
        if (summaryBox) summaryBox.style.display = "none";
        return;
    }

    const dailyRate = selectedCarPricePerDay;
    const hourlyRate = selectedCarPricePerHour;

    let fullDays = Math.floor(totalHoursRaw / 24);
    let remainingMinutes = totalMinutes - (fullDays * 24 * 60);

    // Apply 30-minute grace
    if (remainingMinutes <= graceMinutes) {
        remainingMinutes = 0;
    }

    const remainingHours = Math.ceil(remainingMinutes / 60);

    let total;

    if (totalHoursRaw < 24) {
        // Under 24h → hourly pricing
        total = Math.ceil(totalHoursRaw) * hourlyRate;
    } else {
        // 24h or more → daily + extra hours
        total = (fullDays * dailyRate) +
                (remainingHours * hourlyRate);
    }

    /* ===== Duration Text ===== */

    const daysText = fullDays > 0
        ? fullDays + (fullDays > 1 ? " Days " : " Day ")
        : "";

    const hoursText = remainingHours > 0
        ? remainingHours + (remainingHours > 1 ? " Hours" : " Hour")
        : "";

    const durationText =
        daysText + hoursText || Math.ceil(totalHoursRaw) + " Hours";

    const carName =
        document.getElementById("modalTitle").innerText.replace("Book ", "");

    summaryDetails.innerHTML = `
        <div style="margin-bottom:6px;">
            <strong>Car:</strong> ${carName}
        </div>
        <div style="margin-bottom:6px;">
            <strong>From:</strong> ${start.toLocaleString()}
        </div>
        <div style="margin-bottom:6px;">
            <strong>To:</strong> ${end.toLocaleString()}
        </div>
        <div style="margin-bottom:6px;">
            <strong>Duration:</strong> ${durationText.trim()}
        </div>
        <div style="margin-top:12px; font-size:19px; font-weight:700;">
            Total: ₹${total}
        </div>
    `;

    summaryBox.style.display = "block";
}

/* ================= CONFIRM BOOKING ================= */

function confirmBooking() {

    const startDate = document.getElementById("startDate")?.value;
    const endDate = document.getElementById("endDate")?.value;

    if (!startDate || !endDate) {
        showToast("Please select start and end time", "error");
        return;
    }

    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < now) {
        showToast("Start time cannot be in the past", "error");
        return;
    }

    if (end <= start) {
        showToast("End time must be after start time", "error");
        return;
    }

    if ((end - start) / (1000 * 60 * 60) < 4) {
        showToast("Minimum booking duration is 4 hours", "error");
        return;
    }

    fetch("/api/bookings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify({
            car_id: selectedCarId,
            start_date: startDate,
            end_date: endDate
        })
    })
    .then(res => res.json())
    .then(data => {

        if (data.total) {
            closeModal();
            showToast("Booking Successful! Total: ₹" + data.total, "success");
        } else {
            showToast(data.msg || "Booking failed", "error");
        }

    })
    .catch(() => showToast("Booking failed", "error"));
}

/* ================= LOGOUT ================= */

function logout() {

    localStorage.removeItem("token");
    updateNavbar();
    showToast("Logged out successfully", "success");

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);
}

/* ================= TOAST ================= */

function showToast(message, type = "info") {

    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.innerText = message;
    toast.className = "toast";

    if (type === "success") {
        toast.classList.add("toast-success");
    } else if (type === "error") {
        toast.classList.add("toast-error");
    } else {
        toast.classList.add("toast-info");
    }

    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

/* ================= OUTSIDE CLICK CLOSE ================= */

window.addEventListener("click", function (event) {

    const modal = document.getElementById("bookingModal");

    if (!modal) return;

    if (event.target === modal) {
        closeModal();
    }
});