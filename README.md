<<<<<<< HEAD
# Cloud-Based Secure Document Sharing System

A robust, full-stack application built with React, Node.js, Express, and MongoDB. This system allows users to securely upload documents with AES-256 end-to-end encryption, generate UUID-based shareable links, and control access via PIN and OTP verification.

## Features
- **Secure File Upload**: Files are encrypted with AES-256 before being saved to the local disk.
- **Access Control**: PIN-based access hashed with bcrypt.
- **Two-Factor Authentication**: Email OTP verification before decrypting and downloading the file.
- **File Expiry & Auto-Delete**: Time-based self-destruction and max download limit support.
- **Access Logs**: Immutable, blockchain-like hashing for tracking all file access attempts.
- **Suspicious Activity Monitoring**: Basic AI/heuristic logic to rate-limit and block repeated failed PIN attempts.
- **Clean UI**: Built with React, Tailwind CSS, and Framer Motion.

## Prerequisites
- Node.js (v18+)
- MongoDB (Local instance or Atlas cluster)

## Step-by-Step Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure the `.env` file is present in the `backend` folder. It contains default values, but you can update `MONGODB_URI` if your database is hosted elsewhere:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/secure_docs
   JWT_SECRET=supersecretjwtkey12345
   ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
   EMAIL_USER=your_ethereal_email@ethereal.email
   EMAIL_PASS=your_ethereal_password
   FRONTEND_URL=http://localhost:5173
   ```
   *(Note: The `ENCRYPTION_KEY` must be exactly 32 bytes for AES-256-CBC. Ethereal Email credentials can be used for testing OTPs without a real SMTP server).*
4. Start the backend server:
   ```bash
   npm run dev
   # or
   node server.js
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

### 3. Usage & Testing
- Go to `http://localhost:5173`.
- Upload any file (PDF, image, text), set a strong PIN, and optionally set max downloads or expiry.
- Copy the generated shareable link.
- Open the link in an incognito window or another browser.
- Enter the PIN. You will then see an OTP step.
- Check the backend console output for the **Ethereal Email Preview URL** to get your OTP (or your real inbox if configured).
- Enter the OTP to securely decrypt and download the file.
- Check the **Dashboard** at `http://localhost:5173/dashboard` to view the immutable access logs and tracking stats.

## Module Explanations

### Backend
- `controllers/fileController.js`: Manages the core logic of file uploading (encryption), PIN verification (rate limiting), OTP generation, and secure file serving (decryption).
- `models/AccessLog.js`: Schema implementing a blockchain-like hashing mechanism (`previousHash` + `currentHash`) ensuring logs cannot be tampered with undetected.
- `utils/encryption.js`: Implements Node's native `crypto` library to perform `aes-256-cbc` encryption and decryption of file buffers.

### Frontend
- `pages/Upload.jsx`: Uses `FormData` to handle file selection and UI states for upload. Shows a sleek UI upon success with a copy-to-clipboard function.
- `pages/ViewFile.jsx`: A multistep form (PIN -> OTP -> Download) handling the secure retrieval process.
- `pages/Dashboard.jsx`: Polls the analytics endpoint to show real-time stats and the blockchain ledger simulation.
=======
# clouddocument
>>>>>>> e76a6d89605269c6927e6f8c9a2f6f0d7b827f09
