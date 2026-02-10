

## Quick Start
  instructions.
```bash
# 1. Clone the repository
git clone <repository-url>
cd task-management-system


# 2. Setup Backend
cd backend
npm install
cp .env
 
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/test
JWT_SECRET=your_super_secret 
npm run dev


# 3. Setup Frontend
cd frontend
npm install
cp .env

NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
npm run dev
```






