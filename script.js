
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyDo-xdqOnksE1cb7_g2xvsw9UC5RpSmxRU",
    authDomain: "busgo-reservation.firebaseapp.com",
    projectId: "busgo-reservation",
    storageBucket: "busgo-reservation.firebasestorage.app",
    messagingSenderId: "248840423702",
    appId: "1:248840423702:web:f75356cf063cb407302837"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// BUS DETAILS
const buses = [
    {
        name: "Express Travels",
        from: "Madurai",
        to: "Chennai",
        time: "08:00 AM",
        price: 650,
        seats: 30
    },
    {
        name: "Royal Travels",
        from: "Madurai",
        to: "Chennai",
        time: "10:30 PM",
        price: 850,
        seats: 25
    },
    {
        name: "Green Line Travels",
        from: "Chennai",
        to: "Coimbatore",
        time: "09:00 AM",
        price: 550,
        seats: 20
    }
];

let bookings = [];

// LOAD BOOKINGS FROM FIREBASE
async function loadBookings() {
    try {
        const snapshot = await getDocs(collection(db, "bookings"));

        bookings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        displayBookings();

        console.log("Bookings loaded from Firebase!");
    } catch (error) {
        console.error("Firebase loading error:", error);
        alert("Unable to load bookings. Check Firebase Rules.");
    }
}

// SEARCH BUSES
function searchBuses() {
    const from = document.getElementById("from").value.trim();
    const to = document.getElementById("to").value.trim();
    const date = document.getElementById("date").value;

    const busList = document.getElementById("bus-list");
    const seatBox = document.getElementById("seat-selection");

    if (!from || !to || !date) {
        alert("Please enter From, To and Date!");
        return;
    }

    seatBox.innerHTML = "";
    busList.innerHTML = "";

    const results = buses.filter(bus =>
        bus.from.toLowerCase() === from.toLowerCase() &&
        bus.to.toLowerCase() === to.toLowerCase()
    );

    if (results.length === 0) {
        busList.innerHTML = "<p>No buses available for this route.</p>";
        return;
    }

    results.forEach(bus => {
        const busIndex = buses.indexOf(bus);

        const bookedCount = bookings.filter(b =>
            b.bus === bus.name && b.date === date
        ).length;

        const availableSeats = bus.seats - bookedCount;

        busList.innerHTML += `
            <div class="bus-card">
                <h3>${bus.name}</h3>
                <p>Route: ${bus.from} → ${bus.to}</p>
                <p>Departure: ${bus.time}</p>
                <p>Ticket Price: ₹${bus.price}</p>
                <p>Available Seats: ${availableSeats}</p>

                <button onclick="showSeats(${busIndex}, '${date}')">
                    Select Seats
                </button>
            </div>
        `;
    });
}

// SHOW SEATS
function showSeats(busIndex, date) {
    const bus = buses[busIndex];
    const seatBox = document.getElementById("seat-selection");

    seatBox.innerHTML = `
        <h2>Select Your Seat - ${bus.name}</h2>

        <div class="seat-grid">
            ${Array.from({ length: bus.seats }, (_, i) => {
                const seat = i + 1;

                const booked = bookings.some(b =>
                    b.bus === bus.name &&
                    b.date === date &&
                    Number(b.seat) === seat
                );

                return `
                    <button
                        class="seat ${booked ? 'booked' : ''}"
                        ${booked ? 'disabled' : ''}
                        onclick="bookTicket(${busIndex}, '${date}', ${seat})">
                        ${seat}
                    </button>
                `;
            }).join("")}
        </div>

        <p>🟢 Available Seats | 🔴 Booked Seats</p>
    `;
}

// BOOK TICKET
async function bookTicket(busIndex, date, seat) {
    const bus = buses[busIndex];

    const alreadyBooked = bookings.some(b =>
        b.bus === bus.name &&
        b.date === date &&
        Number(b.seat) === seat
    );

    if (alreadyBooked) {
        alert("This seat is already booked!");
        return;
    }

    const name = prompt("Enter passenger name:");

    if (!name || !name.trim()) {
        alert("Please enter passenger name!");
        return;
    }

    const booking = {
        name: name.trim(),
        bus: bus.name,
        route: bus.from + " to " + bus.to,
        date: date,
        seat: seat,
        price: bus.price,
        status: "confirmed"
    };

    try {
        const docRef = await addDoc(
            collection(db, "bookings"),
            booking
        );

        bookings.push({
            id: docRef.id,
            ...booking
        });

        alert("Ticket booked successfully!");

        displayBookings();
        searchBuses();
        showSeats(busIndex, date);

    } catch (error) {
        console.error("Booking error:", error);
        alert("Booking failed! Please check Firebase Rules.");
    }
}

// DISPLAY BOOKINGS
function displayBookings() {
    const bookingList = document.getElementById("booking-list");

    if (!bookingList) return;

    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML = "<p>No bookings yet.</p>";
        return;
    }

    bookings.forEach((booking, index) => {
        bookingList.innerHTML += `
            <div class="bus-card">
                <h3>Booking ${index + 1}</h3>
                <p>Passenger: ${booking.name}</p>
                <p>Bus: ${booking.bus}</p>
                <p>Route: ${booking.route}</p>
                <p>Date: ${booking.date}</p>
                <p>Seat Number: ${booking.seat}</p>
                <p>Price: ₹${booking.price}</p>
                <p>Status: ${booking.status}</p>
            </div>
        `;
    });
}

// MAKE FUNCTIONS AVAILABLE TO HTML
window.searchBuses = searchBuses;
window.showSeats = showSeats;
window.bookTicket = bookTicket;

// LOAD SAVED BOOKINGS
loadBookings();
