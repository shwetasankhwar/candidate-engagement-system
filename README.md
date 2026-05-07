# ENGAGE.AI - Candidate Engagement & Pipeline Agent

ENGAGE.AI is a production-grade, event-driven Candidate Engagement and Reactivation Platform designed to automate recruitment workflows, track candidate responses, and provide actionable insights through an intelligent dashboard.

## 🚀 Key Features

- **Automated Response Tracking**: Uses IMAP polling to capture and synchronize candidate responses from email.
- **Intelligent Scoring Engine**: Ranks candidates based on engagement levels and response quality.
- **Operational Oversight Dashboard**: Real-time visualization of the candidate pipeline and recruiter activities.
- **Proactive AI Nudges**: Automates initial outreach and follow-ups based on candidate lifecycle stages.
- **Secure Architecture**: Implements JWT-based authentication and recruiter-level data isolation.

## 🛠 Tech Stack

- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **Email**: ImapFlow, MailParser, Nodemailer
- **Frontend**: React, Socket.io (Real-time updates)
- **Security**: AES-256 encryption for SMTP credentials

## 🚦 Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (Running locally or on Atlas)
- SMTP/IMAP credentials for email integration

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd candidate-agent
   ```

2. Install dependencies:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory and add the following:
   ```env
   MONGODB_URI=mongodb://localhost:27017/candidate_agent
   PORT=3000
   AES_ENCRYPTION_KEY=your_secret_key
   JWT_SECRET=your_jwt_secret
   ```

### Running the Application

1. Build the frontend:
   ```bash
   cd frontend && npm run build && cd ..
   ```

2. Start the server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`.

## 📂 Project Structure

- `src/`: Core backend logic (controllers, models, services, repositories).
- `src/workers/`: Background processes for email monitoring and scoring.
- `frontend/`: React-based dashboard source code.
- `scripts/`: Utility scripts for data migration and verification.

---
Built with ❤️ for better recruitment experiences.
