# 🎓 STUNNET – Campus Operating System

> **The entire campus. In your pocket.**
>
> STUNNET is a centralized, authenticated full-stack campus networking platform built to eliminate chaotic messaging groups. It empowers students and administrators to seamlessly share verified academic notes, recover lost essentials, discover placements, and build a digital engineering legacy.

🔗 **Live Deployment:** [stunnet.vercel.app](https://stunnet.vercel.app/)

![STUNNET Demo](/frontend/public/stunnet.png)

---

## ✨ Key Features

* **🔐 Institutional Authentication:** Strict Roll Number-based access. Includes an interactive request system for account creation and password resets, managed entirely by admins.
* **📚 Resource Vault:** A peer-reviewed hub to upload, upvote, and directly read study notes, previous year question papers, and lab manuals natively in the browser.
* **💼 Placements Cell:** An admin-curated board for verified internships, hackathons, and full-time roles to protect students from unverified listings.
* **🔍 Lost & Found Hub:** Image-supported tracking threads to quickly recover misplaced items on campus.
* **📢 Announcements & Student Blogs:** A dynamic, centralized feed for official administrative updates and peer knowledge sharing, complete with likes and nested comments.
* **🤝 Campus Network (Directory):** Discover batchmates, view their tech stacks, explore their GitHub portfolios, and build connections via the Follow/Unfollow system.
* **🛡️ Admin Command Center:** A powerful, protected dashboard for administrators to approve/reject onboarding requests, manually register users, and override passwords.
* **🌗 Modern UI/UX:** A fully responsive, glassmorphic design featuring strict geometric layouts and seamless Dark/Light mode toggling.

---

## 🛠️ Tech Stack

### **Frontend (Client)**

* **Framework:** React.js (Vite)
* **Styling:** Tailwind CSS (with native Dark Mode support)
* **Routing:** React Router DOM
* **Icons:** Lucide React
* **HTTP Client:** Axios

### **Backend (Server)**

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB & Mongoose
* **Authentication:** JSON Web Tokens (JWT) & Bcrypt.js
* **Storage:** Cloudinary (Images & RAW PDF Document delivery) & Multer

---

## 🚀 Getting Started (Local Development)

To get a local copy up and running, follow these simple steps.

### 1. Prerequisites

* [Node.js](https://nodejs.org/en/) installed on your machine
* A [MongoDB](https://www.mongodb.com/) URI (Local or Atlas)
* A [Cloudinary](https://cloudinary.com/) account for media/document storage

### 2. Clone the Repository

```bash
git clone https://github.com/ramanbhatia3/stunnet.git
cd stunnet
```

### 3. Backend Setup

```bash
# Navigate to the server directory
cd backend

# Install server dependencies
npm install

# Create a .env file and add the required variables (see below)
touch .env

# Start the development server
npm run server
```

### 4. Frontend Setup

```bash
# Open a new terminal and navigate to the client directory
cd frontend

# Install client dependencies
npm install

# Create a .env file and add the Vite API URL (see below)
touch .env

# Start the Vite development server
npm run dev
```

---

## 🔐 Environment Variables

You will need to create `.env` files in both your backend and frontend directories.

### `backend/.env`

```env
PORT=port
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key

# Cloudinary Setup for Assets & PDF Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Note:** To allow inline PDF viewing in the Resource Vault, ensure **"Restrict PDF and ZIP delivery"** is unchecked in your Cloudinary Security settings.

### `frontend/.env`

```env
VITE_API_URL=http://localhost:port
```

---

## 🕹️ Demo Access

To quickly explore the platform without waiting for admin approval, use the following demo credentials:

### Student Account

**Roll No:** `000001`

**Password:** `stunnet123`

### Admin Account

To set up the initial admin, make a single POST request via Postman to:

```http
/api/auth/setup-admin
```

with a `rollNo`, `name`, and `password`.

> This route automatically locks after the first use.

---

## 📁 Project Structure (High-Level)

```text
stunnet/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route logic (Auth, Users, Posts, Hub, Admin)
│   ├── middlewares/     # JWT protection, Admin role verification, Multer upload
│   ├── models/          # Mongoose schemas (User, Post, Job, Resource, Request)
│   ├── routes/          # Express API routes
│   └── server.js        # Main server entry point
│
└── frontend/
    ├── public/          # Static assets (stunnet.png)
    ├── src/
    │   ├── components/  # Reusable UI (Navbar, Cards, Loaders, Sidebar)
    │   ├── pages/       # Route views (Feed, Vault, Network, Admin Dashboard, Login)
    │   ├── App.jsx      # Router & Global Layout Wrapper
    │   └── main.jsx     # React DOM render
    └── tailwind.config  # Custom Tailwind theme rules
```

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are greatly appreciated.

1. Fork the Project
2. Create your Feature Branch

```bash
git checkout -b feature/AmazingFeature
```

3. Commit your Changes

```bash
git commit -m 'Add some AmazingFeature'
```

4. Push to the Branch

```bash
git push origin feature/AmazingFeature
```

5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Built with ❤️ for students, by students.