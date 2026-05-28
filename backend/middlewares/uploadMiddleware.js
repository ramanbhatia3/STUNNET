const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const dotenv = require('dotenv');

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        
        // 1. THE PDF CHEAT CODE: Treat as image, force PDF format, NO transformations
        if (file.mimetype === 'application/pdf') {
            return {
                folder: 'stunnet_assets',
                resource_type: 'image', // Cloudinary requires 'image' to view PDFs inline in the browser
                format: 'pdf'           // Locks it as a PDF so it doesn't corrupt
            };
        }
        
        // 2. Word Documents (Browsers can't open these inline anyway, so keep as raw)
        if (file.originalname.match(/\.(doc|docx)$/i)) {
            return {
                folder: 'stunnet_assets',
                resource_type: 'raw'
            };
        }
        
        // 3. Standard Images (Safe to resize and compress)
        return {
            folder: 'stunnet_assets',
            allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
            resource_type: 'image',
            transformation: [{ width: 1000, crop: 'limit' }]
        };
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10000000 } // 10MB limit for PDFs
});

module.exports = upload;