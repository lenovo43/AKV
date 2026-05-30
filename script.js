// Global variables
let uploadedFile = null;
let totalPrice = 0;

// Upload PDF to backend
async function uploadFile() {
    const fileInput = document.getElementById("pdfFile");
    uploadedFile = fileInput.files[0];

    if (!uploadedFile) {
        alert("Please select a file");
        return;
    }

    const formData = new FormData();
    formData.append("pdf", uploadedFile);

    try {
        const response = await fetch("http://localhost:5000/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();
        document.getElementById("uploadStatus").innerText =
            "Uploaded: " + data.originalname;
        console.log(data);

    } catch (error) {
        console.error(error);
        alert("File upload failed");
    }
}

// Calculate price based on settings
function calculatePrice() {
    if (!uploadedFile) {
        alert("Upload a file first");
        return;
    }

    const printType = document.getElementById("printType").value;
    const copies = parseInt(document.getElementById("copies").value);
    const binding = parseInt(document.getElementById("binding").value);

    // Example: 10 pages per document for demo
    const pages = 10;

    totalPrice = (pages * copies * printType) + binding;

    document.getElementById("price-display").innerText =
        "Total ₹" + totalPrice;
}

// Place order and send to backend
async function placeOrder() {
    if (!uploadedFile) {
        alert("Upload a file first");
        return;
    }

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const printType = document.getElementById("printType").value;
    const copies = parseInt(document.getElementById("copies").value);
    const binding = parseInt(document.getElementById("binding").value);

    if (!name || !phone || !address) {
        alert("Fill in all customer details");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                phone,
                address,
                printType,
                copies,
                binding,
                amount: totalPrice
            })
        });

        const data = await response.json();
        document.getElementById("order-status").innerText =
            "Order ID: " + data.order.orderId;

        alert("Order placed successfully!");
        console.log(data);

    } catch (error) {
        console.error(error);
        alert("Failed to place order");
    }
}

// Track order by ID
async function trackOrder() {
    const orderId = document.getElementById("trackOrderId").value.trim();

    if (!orderId) {
        alert("Enter Order ID to track");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/track/${orderId}`);
        if (!response.ok) {
            throw new Error("Order not found");
        }

        const order = await response.json();

        const trackingDiv = document.getElementById("trackingResult");
        const statuses = ["received", "printing", "binding", "delivery", "delivered"];
        let html = "<h3>Order Status:</h3><ul>";

        statuses.forEach(status => {
            if (status === order.status) {
                html += `<li><strong>${capitalize(status)}</strong></li>`;
            } else if (statuses.indexOf(status) < statuses.indexOf(order.status)) {
                html += `<li>✓ ${capitalize(status)}</li>`;
            } else {
                html += `<li>○ ${capitalize(status)}</li>`;
            }
        });

        html += "</ul>";
        trackingDiv.innerHTML = html;

    } catch (error) {
        console.error(error);
        alert("Failed to track order");
    }
}

// Helper function
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}