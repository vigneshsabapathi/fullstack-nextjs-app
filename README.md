# Full-Stack Compliance Management System

A comprehensive compliance tracking and management system built with Next.js 15, Express, and PostgreSQL. This application helps organizations manage various compliance requirements including GST, Income Tax, ESI, PF, Professional Tax, and more.

## 🚀 Features

### Core Capabilities
- **Multi-Module Compliance Tracking**: GST, Income Tax, TDS, ESI, PF, Professional Tax, MCA
- **Smart Dashboard**: Real-time compliance status, upcoming deadlines, and health metrics
- **Client Management**: Multi-client support with role-based access control
- **Document Management**: Secure file uploads and attachment handling
- **Advanced Analytics**: Compliance health scores, trends, and recommendations
- **Configurable Settings**: Customize compliance forms by region and entity type

### Technical Highlights
- **Type-Safe**: Full TypeScript implementation across frontend and backend
- **Modern Stack**: Next.js 15 App Router, Express, Prisma ORM
- **Authentication**: JWT-based authentication with secure token management
- **Real-time Updates**: Optimistic UI updates with proper error handling
- **Responsive Design**: shadcn/ui components with Tailwind CSS
- **API Documentation**: RESTful API with comprehensive endpoints

## 🏗️ Architecture

### System Design

```
┌─────────────────────────────────────────────────────────┐
│                    Client (Browser)                      │
│              Next.js 15 + React + TypeScript             │
└─────────────────────┬───────────────────────────────────┘
                      │
                      │ HTTP/REST API
                      │
┌─────────────────────▼───────────────────────────────────┐
│                  Express Backend API                     │
│              Node.js + TypeScript                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Auth Routes  │  │   API Routes  │  │  Middleware  │  │
│  │   (JWT)      │  │  (Compliance) │  │   (Logger)   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────┬───────────────────────────────────┘
                      │
                      │ Prisma ORM
                      │
┌─────────────────────▼───────────────────────────────────┐
│                PostgreSQL Database                       │
│        Users | Clients | Compliance Filings              │
└─────────────────────────────────────────────────────────┘
```

### Tech Stack

**Frontend:**
- Framework: Next.js 15.1.2 with App Router
- Language: TypeScript
- Styling: Tailwind CSS + shadcn/ui
- State Management: React Context API
- HTTP Client: Axios
- Date Handling: date-fns

**Backend:**
- Framework: Express.js
- Language: TypeScript
- ORM: Prisma
- Database: PostgreSQL
- Authentication: JWT
- Security: Helmet, CORS, Rate Limiting

## 📦 Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher

## 🔧 Installation

### 1. Clone and Install

```bash
git clone <repository-url>
cd fullstack-nextjs-app

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb compliance_db

# Or using psql
psql -U postgres -c "CREATE DATABASE compliance_db;"
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/compliance_db"
BACKEND_PORT=4000
JWT_SECRET="your-secret-key"
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
```

### 4. Run Migrations

```bash
npx prisma generate
npx prisma migrate dev --name init
```

## 🚀 Running the Application

### Development Mode

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

### Access Points

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health Check: http://localhost:4000/health

## 📁 Project Structure

```
fullstack-nextjs-app/
├── backend/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth, logging, errors
│   │   └── server.ts       # Express server
│   └── package.json
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/                # Next.js App Router
│   ├── components/         # React components
│   ├── contexts/           # State management
│   ├── lib/                # Utilities
│   └── views/              # Page views
├── .env                    # Environment variables
└── README.md
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/validate` - Validate token

### Clients
- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create client
- `PUT /api/clients/:id` - Update client

### Compliance
- `GET /api/compliances` - Get filings
- `POST /api/compliances` - Create filing
- `PUT /api/compliances` - Update filing
- `DELETE /api/compliances` - Delete filing

### Statistics
- `GET /api/complianceStats` - Get statistics
- `GET /api/complianceStats?action=upcomingFilings` - Upcoming filings

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 🚢 Deployment

### Build for Production

```bash
# Frontend
npm run build

# Backend
cd backend
npm run build
```

### Environment Variables

Set production environment variables:
```env
NODE_ENV=production
DATABASE_URL=<production-db-url>
JWT_SECRET=<strong-secret>
```

## 🛡️ Security

- JWT authentication
- Password hashing (bcrypt)
- CORS configuration
- Rate limiting
- Helmet security headers
- Input validation (Zod)

## 📈 Features Roadmap

### Version 1.0 (Current)
- ✅ Core compliance modules
- ✅ Authentication
- ✅ Client management

### Version 2.0 (Planned)
- ⏳ Email notifications
- ⏳ Advanced analytics
- ⏳ Export functionality
- ⏳ Mobile app

## 📄 License

MIT License

## 👥 Support

For support:
- Create an issue
- Email: support@example.com

---

**Built with Next.js 15, Express, and PostgreSQL**
