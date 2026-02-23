const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

let selectedBookingId = null;

/* ================= LOAD HISTORY ================= */

async function loadHistory() {
    try {
        const response = await fetch("/api/history", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            },
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Failed to load history");
        }

        const data = await response.json();

        const tbody = document.querySelector("#historyTable tbody");
        tbody.innerHTML = "";

        let totalSpent = 0;
        let activeRentals = 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        data.forEach(item => {

            const startDate = new Date(item.start_date);
            const endDate = new Date(item.end_date);

            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);

            let displayStatus = "";
            let cancelBtn = "";

            if (item.status === "Cancelled") {

                displayStatus = `<span class="badge cancelled">🔴 Cancelled</span>`;
                cancelBtn = `<span style="color:gray;">Not Allowed</span>`;

            } else if (item.status === "Completed") {

                displayStatus = `<span class="badge completed">⚪ Completed</span>`;
                cancelBtn = `<span style="color:gray;">Not Allowed</span>`;

            } else if (item.status === "Active") {

                if (startDate > today) {

                    displayStatus = `<span class="badge upcoming">🟡 Upcoming</span>`;
                    cancelBtn = `<button class="cancel-btn" data-id="${item.id}">Cancel</button>`;

                } else if (endDate >= today) {

                    displayStatus = `<span class="badge active">🟢 Ongoing</span>`;
                    cancelBtn = `<span style="color:gray;">Not Allowed</span>`;
                    activeRentals++;

                } else {

                    displayStatus = `<span class="badge completed">⚪ Completed</span>`;
                    cancelBtn = `<span style="color:gray;">Not Allowed</span>`;
                }
            }

            if (item.status !== "Cancelled") {
                totalSpent += Number(item.total_price);
            }

            tbody.innerHTML += `
                <tr>
                    <td>${item.id}</td>

                    <!-- UPDATED CAR COLUMN -->
                    <td>
                        <div class="car-name">${item.car_name}</div>
                        <div class="car-location">
                        <span style="font-size: 12px;">📍</span>
                        ${item.city} - ${item.branch_name || ""}
                        </div>
                    </td>

                    <td>${startDate.toLocaleDateString()}</td>
                    <td>${endDate.toLocaleDateString()}</td>
                    <td>₹${item.total_price}</td>
                    <td>${displayStatus}</td>
                    <td>${cancelBtn}</td>
                </tr>
            `;
        });

        document.getElementById("totalBookings").innerText = data.length;
        document.getElementById("totalSpent").innerText = "₹" + totalSpent;
        document.getElementById("activeRentals").innerText = activeRentals;

    } catch (error) {
        console.error(error);
        showToast("Failed to load history", "error");
    }
}

/* ================= MAIN INIT ================= */

document.addEventListener("DOMContentLoaded", function () {

    loadHistory();

    const cancelModal = document.getElementById("cancelModal");
    const confirmBtn = document.getElementById("confirmCancelBtn");
    const closeBtn = document.getElementById("closeModalBtn");

    // OPEN MODAL
    document.addEventListener("click", function (e) {
        if (e.target.classList.contains("cancel-btn")) {
            selectedBookingId = e.target.getAttribute("data-id");
            cancelModal.classList.add("active");
        }
    });

    // CONFIRM CANCEL
    confirmBtn.addEventListener("click", async function () {

        if (!selectedBookingId) return;

        try {
            const response = await fetch(`/api/history/cancel/${selectedBookingId}`, {
                method: "PUT",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (!response.ok) throw new Error("Cancel failed");

            await response.json();

            showToast("Booking Cancelled Successfully", "success");

            cancelModal.classList.remove("active");
            selectedBookingId = null;

            loadHistory();

        } catch (error) {
            console.error(error);
            showToast("Cancel failed", "error");
        }
    });

    // CLOSE MODAL
    closeBtn.addEventListener("click", function () {
        cancelModal.classList.remove("active");
        selectedBookingId = null;
    });

});

/* ================= LOGOUT ================= */

function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}