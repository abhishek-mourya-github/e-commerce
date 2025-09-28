const cloudinary = require("cloudinary").v2;
const fs = require("fs");

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});
const uploadImages = async (files) => {
  const uploadedImages = [];

  for (const file of files) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: "products",
    });

    uploadedImages.push({
      public_id: result.public_id,
      url: result.secure_url,
    });

    fs.unlinkSync(file.path); // delete temp file
  }

  return uploadedImages;
};

module.exports = uploadImages;