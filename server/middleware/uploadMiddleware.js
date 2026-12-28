import "dotenv/config";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.yokoko,
  api_key: process.env.CLOUDINARY_URL=cloudinary://<your_api_key>:<your_api_secret>@d2dau0jf,
  api_secret: process.env.AyiWOKv4s_Z3-HGyPa6wEq49rP8,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "pinkfolio",
    allowed_formats: ["png", "jpg", "jpeg", "webp"],
    resource_type: "image",
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PNG, JPG, and WEBP images are allowed."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

export default upload;
