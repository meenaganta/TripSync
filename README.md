# TripSync – Travel Planning App

TripSync is a collaborative travel-planning web application that helps users plan trips together, invite members, manage itineraries, track shared expenses, maintain packing lists, and receive notifications.

## Features

- User Registration and Login
- Create and Manage Trips
- Explore Public Trips
- Invite Members
- Manage Itineraries
- Track Shared Expenses
- Manage Packing Lists
- Real-Time Notifications
- Profile and Settings

## Tech Stack

**Frontend:** React, Vite, React Router, CSS, Lucide React, Socket.IO Client

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Socket.IO

## Installation

### 1. Clone the Repository

    git clone <YOUR_GITHUB_REPOSITORY_URL>
    cd TripSync

### 2. Backend Setup

    cd backend
    npm install

Create a `.env` file inside the backend folder:

    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    FRONTEND_URL=http://localhost:5173

Start the backend:

    npm run dev

### 3. Frontend Setup

Open another terminal:

    cd frontend
    npm install

Create a `.env` file inside the frontend folder:

    VITE_API_URL=http://localhost:5000/api

Start the frontend:

    npm run dev

Open http://localhost:5173 in your browser.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Add the required environment variables in your deployment platform.

## Security

Never upload `.env` files, MongoDB credentials, or JWT secrets to GitHub. Use your own credentials when running the project.

## License

No license specified.