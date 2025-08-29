# CleanConnect - Smart Waste Management Platform

A comprehensive backend for a Smart Waste Management Web Platform that connects citizens, sanitation officers, and workers.

## Features

- **Citizens**: Report bin issues, earn points, view nearby bins, claim rewards
- **Officers**: Monitor bins, assign tasks, manage rewards, view analytics
- **Workers**: Complete assigned tasks, upload proof, earn points
- **Chatbot**: AI-powered support for citizens and officers

## Technology Stack

- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- Multer for file uploads
- Role-based access control

## Project Structure

```
├── config/            # Configuration files
├── controllers/       # Route controllers
├── data/              # Sample data and seeding scripts
├── middleware/        # Custom middleware
├── models/            # Mongoose models
├── routes/            # API routes
├── uploads/           # Uploaded files storage
├── utils/             # Utility functions
├── .env               # Environment variables
├── .gitignore         # Gitignore file
├── package.json       # Project dependencies
├── README.md          # Project documentation
└── server.js          # Entry point
```

## Getting Started

### Prerequisites

- Node.js (v14+)
- MongoDB

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd CleanConnect
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env` file in the root directory and add the following:
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/clean-connect
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```

4. Seed the database with sample data
```bash
npm run seed
```

5. Start the server
```bash
npm run dev
```

The server will be running at `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/logout` - Logout user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Bins
- `GET /api/bins` - Get all bins (Officers)
- `GET /api/bins/:id` - Get a specific bin
- `POST /api/bins` - Create a new bin (Officers)
- `PUT /api/bins/:id` - Update a bin (Officers)
- `DELETE /api/bins/:id` - Delete a bin (Officers)
- `GET /api/bins/nearby` - Get nearby bins (with lat, lng query params)

### Reports
- `GET /api/reports` - Get all reports (Officers)
- `GET /api/reports/:id` - Get a specific report
- `POST /api/reports` - Create a new report (Citizens)
- `PUT /api/reports/:id` - Update a report (Officers)
- `DELETE /api/reports/:id` - Delete a report (Officers)
- `GET /api/reports/me` - Get reports created by current user
- `GET /api/bins/:binId/reports` - Get reports for a specific bin

### Tasks
- `GET /api/tasks` - Get all tasks (Officers) or assigned tasks (Workers)
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/tasks` - Create a new task (Officers)
- `PUT /api/tasks/:id` - Update a task (Officers/Workers)
- `PUT /api/tasks/:id/complete` - Mark task as complete with proof (Workers)
- `DELETE /api/tasks/:id` - Delete a task (Officers)
- `GET /api/bins/:binId/tasks` - Get tasks for a specific bin

### Rewards
- `GET /api/rewards` - Get all rewards
- `GET /api/rewards/:id` - Get a specific reward
- `POST /api/rewards` - Create a new reward (Officers)
- `PUT /api/rewards/:id` - Update a reward (Officers)
- `DELETE /api/rewards/:id` - Delete a reward (Officers)
- `POST /api/rewards/:id/claim` - Claim a reward (Citizens/Workers)
- `GET /api/rewards/me` - Get rewards claimed by current user

### Users
- `GET /api/users` - Get all users (Officers)
- `GET /api/users/:id` - Get a specific user (Officers)
- `POST /api/users` - Create a new user (Officers)
- `PUT /api/users/:id` - Update a user (Officers)
- `DELETE /api/users/:id` - Delete a user (Officers)
- `GET /api/users/history` - Get user history (reports, tasks)
- `GET /api/users/leaderboard` - Get user leaderboard by points

### Analytics
- `GET /api/analytics` - Get waste management analytics (Officers)

### Chatbot
- `POST /api/chatbot/message` - Process a chatbot message

## Sample Users

The seed script creates the following sample users:

| Email | Password | Role |
|-------|----------|------|
| officer@example.com | password123 | Officer |
| worker1@example.com | password123 | Worker |
| worker2@example.com | password123 | Worker |
| citizen1@example.com | password123 | Citizen |
| citizen2@example.com | password123 | Citizen |

## License

This project is licensed under the MIT License.
