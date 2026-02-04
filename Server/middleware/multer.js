const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`
    );
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = /doc|docx|pdf|jpg|jpeg|png|xls|xlsx|csv/;
  const extname = path.extname(file.originalname).toLowerCase().replace(".", "");

  if (allowedExtensions.test(extname)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only .doc, .docx, .pdf, .jpg, .jpeg, .png, .xls, .xlsx, .csv files are allowed"
      )
    );
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter,
});

module.exports = upload;
