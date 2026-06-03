# 🌊 WaveTalk

WaveTalk is a real-time chat application built with **Next.js, Socket.IO, Firebase Authentication. It enables users to communicate instantly through public channels with a modern, responsive, and user-friendly interface.

---

## 🚀 Features

### 🔐 Authentication

* Firebase Authentication
* Google Sign-In
* Protected Routes
* Secure User Sessions

### 💬 Real-Time Messaging

* Instant messaging using Socket.IO
* Live message updates
* Multiple chat channels
* Online user tracking

### 📁 Media Sharing

* Image upload support
* PDF document sharing
* Cloudinary integration for media storage
* Secure file access

### 🗑️ Message Management

* Delete messages
* Channel-based conversations
* Real-time synchronization

### 📱 Responsive Design

* Mobile-friendly interface
* Desktop optimized layout
* Collapsible sidebar
* Modern chat experience

### ⚡ Performance

* Fast page navigation with Next.js
* Real-time communication
* Optimized media handling
* Efficient state management

---

## 🛠️ Tech Stack

### Frontend

* Next.js 15
* React
* CSS Modules
* Firebase Authentication
* Socket.IO Client

### Backend

* Node.js
* Express.js
* Socket.IO
  

### Cloud Services

* Firebase
* Cloudinary


---

## 📂 Project Structure

```bash
WaveTalk/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── styles/
│   │
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── socket/
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

NEXT_PUBLIC_SOCKET_URL=
```

### Backend (.env)

```env
PORT=5000
FRONTEND_URL=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## 📦 Installation

### Clone Repository

```bash
git clone https://github.com/pandeymuskan30/wavetalk.git

cd wavetalk
```

### Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Install Backend Dependencies

```bash
cd ../backend
npm install
```

---

## ▶️ Run Locally

### Start Backend

```bash
cd backend
npm start
```

Backend runs on:

```bash
http://localhost:5000
```

### Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on:

```bash
http://localhost:3000
```

## 📸 Screenshots
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ac1e2736-7fb5-4211-a440-b5ded0330665" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/9c8115d1-d337-4030-b4f6-d45e0c904620" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f40244e1-319a-4f02-b684-09164fb07403" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/8aea81d5-8296-4da0-a02f-3d5789eeafff" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/8a2fee84-401c-421b-9b67-d7e35f228d5a" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/3e072fd1-cddc-4fad-90b2-39d93b9eacad" />




---

## 📄 License

This project is licensed under the MIT License.
