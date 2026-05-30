const express = require("express");
const cors = require("cors");
const upload = require("./upload");

const app = express();

app.use(cors());
app.use(express.json());

// Store orders in memory
let orders = [];

/*
==================================
HOME ROUTE
==================================
*/

app.get("/", (req, res) => {
  res.send("Online Xerox Backend Running");
});

/*
==================================
UPLOAD PDF
==================================
*/

app.post(
  "/upload",
  upload.single("pdf"),
  (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    res.json({
      success: true,
      filename: req.file.filename,
      originalname: req.file.originalname
    });

  }
);

/*
==================================
CREATE ORDER
==================================
*/

app.post("/order", (req, res) => {

  const {
    name,
    phone,
    printType,
    copies,
    amount
  } = req.body;

  const order = {

    orderId: "PX" + Date.now(),

    customer: name,

    phone: phone,

    printType: printType || "B&W",

    copies: copies || 1,

    amount: amount || 0,

    status: "received",

    createdAt: new Date()

  };

  orders.push(order);

  res.json({
    success: true,
    order
  });

});

/*
==================================
GET ALL ORDERS
==================================
*/

app.get("/orders", (req, res) => {

  res.json({
    totalOrders: orders.length,
    orders
  });

});

/*
==================================
TRACK ORDER
==================================
*/

app.get("/track/:id", (req, res) => {

  const order = orders.find(
    o => o.orderId === req.params.id
  );

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found"
    });
  }

  res.json(order);

});

/*
==================================
UPDATE ORDER STATUS
==================================
*/

app.put("/status/:id", (req, res) => {

  const order = orders.find(
    o => o.orderId === req.params.id
  );

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found"
    });
  }

  order.status = req.body.status;

  res.json({
    success: true,
    order
  });

});

/*
==================================
DELETE ORDER
==================================
*/

app.delete("/order/:id", (req, res) => {

  const index = orders.findIndex(
    o => o.orderId === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Order not found"
    });
  }

  orders.splice(index, 1);

  res.json({
    success: true,
    message: "Order deleted"
  });

});

/*
==================================
SERVER
==================================
*/

const PORT = 5000;

app.listen(PORT, "0.0.0.0", () => {

  console.log(
    `Server running on http://localhost:${PORT}`
  );

});