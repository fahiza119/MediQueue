# MediQueue – Hospital Queue Management System

MediQueue is a MERN stack-based hospital queue management system designed to simplify patient appointments and improve hospital queue management.

The application allows patients to book appointment tokens online, track their queue position, and estimate waiting times. It also provides dedicated dashboards for administrators, receptionists, and doctors to manage daily hospital operations efficiently.

## Features

### Patient
- Patient registration and login
- View available doctors and specializations
- Book appointment tokens
- Track token status and queue position
- View estimated waiting time
- Cancel appointments

### Doctor
- View daily patient queue
- Call the next patient
- Skip, complete, or requeue patients
- Manage patient consultation flow

### Receptionist
- Register walk-in patients
- Generate patient tokens
- View and manage doctor queues
- Mark urgent patients
- Monitor daily booking statistics

### Administrator
- Admin dashboard with hospital statistics
- Manage doctors
- Manage user accounts
- Create staff accounts
- Edit user roles and account details

## Technology Stack

**Frontend**
- React.js
- Vite
- React Router
- CSS

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB Atlas
- Mongoose

**Authentication and Security**
- JSON Web Token (JWT)
- Role-based authorization

**Development Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Queue Management

MediQueue calculates estimated patient waiting time based on the number of patients ahead in the queue and the doctor's average consultation time.

**Estimated Waiting Time = Patients Ahead × Average Consultation Time**

The system supports online appointments and walk-in registrations, with queue priority management for urgent patients.

## Project Structure

```text
MediQueue/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── MediQueue-PRD.pdf
├── DEVELOPMENT_PROGRESS.md
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/fahiza119/MediQueue.git
cd MediQueue
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder and configure the API URL according to your Vite configuration.

For example:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Screenshots

Screenshots of the application will be added here.

![MediQueue Homepage](screenshots/homepage.png)

### Patient Dashboard
![Patient Dashboard](screenshots/patient-dashboard.png)

### Doctor Dashboard
![Doctor Dashboard](screenshots/doctor-dashboard.png)

### Receptionist Dashboard
![Receptionist Dashboard](screenshots/receptionist-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## Future Enhancements

- Real-time queue updates
- SMS and email notifications
- Online payment integration
- Multi-hospital support

## Author

**Ayishathul Fahiza P.**

GitHub: [fahiza119](https://github.com/fahiza119)

## License

This project is developed for educational and portfolio purposes.