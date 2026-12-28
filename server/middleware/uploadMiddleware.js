import "dotenv/config";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
console.log("Cloudinary environment check:", {
  cloudName: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
  apiKey: Boolean(process.env.CLOUDINARY_API_KEY),
  apiSecret: Boolean(process.env.CLOUDINARY_API_SECRET),
});
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
cloudinary.api
  .ping()
  .then((result) => console.log("CLOUDINARY PING:", result))
  .catch((error) => console.error("CLOUDINARY PING ERROR:", error));
console.log(
  "Cloudinary config check:",
  cloudinary.config().api_key ? "API KEY LOADED" : "API KEY MISSING",
);

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "pinkfolio",
    public_id: `${Date.now()}-${file.originalname}`,
    resource_type: "image",
  }),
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
