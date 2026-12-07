/* =====================================================
   G Corner's Cafe - order + reservation scripts
   ===================================================== */

/* ---------- SETTINGS (edit these) ---------- */
const OWNER_EMAIL = "jgcornerscafe@gmail.com";   // <-- put the cafe's Gmail here
const CAFE_PHONE = "09060397513";
const MAX_PER_TABLE = 6;                    // max guests for one table
const TOTAL_SEATS = 24;                     // total seats the cafe has per time slot

// Seats already taken. YOU update this by hand (format: "YYYY-MM-DD HH:MM": seats)
const BOOKED_SEATS = {
  // "2026-12-10 18:00": 20,
};

const MENU = {
  coffee: { name: "Iced Coffee", price: 90 },
  burger: { name: "Cheeseburger with Fries", price: 120 },
  wings:  { name: "Glazed Chicken Wings", price: 110 }
};

/* -------- SHARED HELPERS --------- */
function peso(n) {
  return "₱" + n;
}

function validName(v) {
  return /^[A-Za-zÀ-ÿ.\-' ]{2,60}$/.test(v.trim());
}

function validPhone(v) {
  const clean = v.replace(/[\s\-()]/g, "");
  return /^(09\d{9}|\+639\d{9})$/.test(clean);
}

function openGmail(subject, body) {
  const url = "https://mail.google.com/mail/?view=cm&fs=1" +
    "&to=" + encodeURIComponent(OWNER_EMAIL) +
    "&su=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body);
  window.open(url, "_blank", "noopener");
}

/* --------- DELIVERY -------- */
const quantities = { coffee: 0, burger: 0, wings: 0 };

function getTotal() {
  let total = 0;
  for (const key in quantities) {
    total += quantities[key] * MENU[key].price;
  }
  return total;
}

function refreshOrder() {
  for (const key in quantities) {
    document.getElementById("qty-" + key).textContent = quantities[key];
  }
  document.getElementById("d-total").textContent = peso(getTotal());
}

document.querySelectorAll(".qty-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const item = btn.dataset.item;
    const change = Number(btn.dataset.change);
    quantities[item] = Math.min(20, Math.max(0, quantities[item] + change));
    refreshOrder();
  });
});

document.getElementById("delivery-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("d-name").value;
  const phone = document.getElementById("d-phone").value;
  const address = document.getElementById("d-address").value;
  const notes = document.getElementById("d-notes").value.trim();
  const errorBox = document.getElementById("d-error");

  const errors = [];
  if (!validName(name)) errors.push("• Enter your full name (letters only).");
  if (!validPhone(phone)) errors.push("• Enter a valid phone number (example: 09060397513).");
  if (address.trim().length < 8) errors.push("• Enter a complete delivery address.");
  if (getTotal() === 0) errors.push("• Select at least one item to order.");

  if (errors.length > 0) {
    errorBox.textContent = errors.join("\n");
    return;
  }
  errorBox.textContent = "";

  let checklist = "";
  for (const key in MENU) {
    if (quantities[key] > 0) {
      checklist += "[x] " + MENU[key].name + " x" + quantities[key] +
        " = " + peso(quantities[key] * MENU[key].price) + "\n";
    } else {
      checklist += "[ ] " + MENU[key].name + "\n";
    }
  }

  const body =
    "NEW DELIVERY ORDER - G Corner's Cafe\n\n" +
    "Name: " + name.trim() + "\n" +
    "Phone: " + phone.trim() + "\n" +
    "Address: " + address.trim() + "\n\n" +
    "ORDER CHECKLIST\n" +
    checklist + "\n" +
    "TOTAL: " + peso(getTotal()) + "\n\n" +
    "Additional Notes: " + notes;

  openGmail("Delivery Order - " + name.trim(), body);
});

/* ---------- RESERVATION -------- */
const dateInput = document.getElementById("r-date");
const timeInput = document.getElementById("r-time");
const guestsInput = document.getElementById("r-guests");
const seatInfo = document.getElementById("r-seats");

function todayString() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

dateInput.min = todayString();

function seatsLeft() {
  if (!dateInput.value || !timeInput.value) return null;
  const booked = BOOKED_SEATS[dateInput.value + " " + timeInput.value] || 0;
  return TOTAL_SEATS - booked;
}

function refreshSeats() {
  const left = seatsLeft();
  if (left === null) {
    seatInfo.textContent = "";
    return;
  }
  const guests = Number(guestsInput.value) || 0;
  if (left <= 0) {
    seatInfo.textContent = "Sorry, this time is fully booked. Please pick another time.";
    seatInfo.className = "seat-info seat-full";
  } else if (guests > left) {
    seatInfo.textContent = "Only " + left + " seat(s) left at this time.";
    seatInfo.className = "seat-info seat-full";
  } else {
    seatInfo.textContent = left + " seat(s) available at this time.";
    seatInfo.className = "seat-info seat-ok";
  }
}

dateInput.addEventListener("change", refreshSeats);
timeInput.addEventListener("change", refreshSeats);
guestsInput.addEventListener("change", refreshSeats);

document.getElementById("reservation-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("r-name").value;
  const phone = document.getElementById("r-phone").value;
  const date = dateInput.value;
  const time = timeInput.value;
  const guests = Number(guestsInput.value);
  const notes = document.getElementById("r-notes").value.trim();
  const errorBox = document.getElementById("r-error");

  const errors = [];
  if (!validName(name)) errors.push("• Enter your full name (letters only).");
  if (!validPhone(phone)) errors.push("• Enter a valid phone number (example: 09060397513).");
  if (!date) {
    errors.push("• Choose a date.");
  } else if (date < todayString()) {
    errors.push("• The date cannot be in the past.");
  }
  if (!time) {
    errors.push("• Choose a time.");
  } else if (time < "10:00" || time > "20:00") {
    errors.push("• We are open 10:00 AM - 8:00 PM only.");
  }
  if (!guests) {
    errors.push("• Select the number of guests.");
  } else if (guests > MAX_PER_TABLE) {
    errors.push("• Maximum is " + MAX_PER_TABLE + " guests per table. Call " + CAFE_PHONE + " for bigger groups.");
  }

  const left = seatsLeft();
  if (left !== null && guests && guests > left) {
    errors.push(left <= 0 ? "• That time is fully booked." : "• Only " + left + " seat(s) left at that time.");
  }

  if (errors.length > 0) {
    errorBox.textContent = errors.join("\n");
    return;
  }
  errorBox.textContent = "";

  const body =
    "NEW TABLE RESERVATION - G Corner's Cafe\n\n" +
    "Name: " + name.trim() + "\n" +
    "Phone: " + phone.trim() + "\n" +
    "Date: " + date + "\n" +
    "Time: " + time + "\n" +
    "Guests: " + guests + "\n\n" +
    "Additional Notes: " + notes;

  openGmail("Table Reservation - " + name.trim(), body);
});