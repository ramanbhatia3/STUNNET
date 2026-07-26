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
        // 1. Documents
        if (
            file.mimetype === 'application/pdf' || 
            file.originalname.match(/\.(doc|docx|pdf)$/i)
        ) {
            const cleanFileName = file.originalname.replace(/\s+/g, '_'); 
            
            return {
                folder: 'stunnet_assets',
                resource_type: 'raw',
                public_id: `${Date.now()}-${cleanFileName}` // Keeps .pdf at the end!
            };
        }
        
        // 2. Standard Images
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
    limits: { fileSize: 10000000 } // 10MB limit
});

module.exports = upload;