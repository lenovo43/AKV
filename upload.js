const multer = require("multer");

// Configure storage location and filename
const storage = multer.diskStorage({
  // Save uploaded files to "uploads" folder
  destination: "uploads/",

  // Save with timestamp + original file name
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// Export the configured multer instance
module.exports = multer({
  storage
});