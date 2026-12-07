\# InsureCore - Digital Insurance Platform



A comprehensive insurance platform with policyholder portal, agent workflows, and claims management system.



\## Tech Stack

\- \*\*Frontend:\*\* Next.js, React, TypeScript, Tailwind CSS

\- \*\*Backend:\*\* Node.js, Express.js, TypeScript, JWT Authentication

\- \*\*Python Service:\*\* FastAPI, Pydantic (Premium Calculation Engine)

\- \*\*Database:\*\* PostgreSQL 15

\- \*\*Cache/Queue:\*\* Redis 7

\- \*\*Containerization:\*\* Docker \& Docker Compose



\## Features Implemented

\- \[x] User Registration \& Authentication (JWT)

\- \[x] Role-Based Access Control (Policyholder, Claims Officer, Underwriter, Finance Officer)

\- \[x] Policy Creation \& Management

\- \[x] Claims Submission with Duplicate Detection

\- \[x] Claims Approval \& Settlement Workflow

\- \[x] Premium Calculation via Python FastAPI Microservice

\- \[x] Responsive Frontend Dashboard



\## Prerequisites

\- Node.js (v18+)

\- Python (3.10+)

\- Docker Desktop

\- Git



\## Setup Instructions



\### 1. Clone the Repository

git clone https://github.com/458458atul/insurecore.git

cd insurecore



\### 2. Start Database (Docker)

docker compose up -d



\### 3. Setup Backend

cd api

npm install

cp .env.example .env

\# Update .env with your database credentials

npx nodemon src/index.ts



\### 4. Setup Python Service

cd premium-engine

python -m venv venv

venv\\Scripts\\activate

pip install fastapi uvicorn pydantic

uvicorn main:app --reload --port 8000



\### 5. Setup Frontend

cd web

npm install

npm run dev



\## API Documentation

\- Backend API: http://localhost:5000/api/health

\- Python Service: http://localhost:8000/docs (Swagger UI)



\## Known Limitations

\- Payment integration is mocked.

\- Document upload feature is not yet implemented.

\- Email/SMS notifications are not implemented.

