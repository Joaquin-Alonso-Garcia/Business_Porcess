# Business Process API - Technical Interview Project

A comprehensive solution for managing business processes with blockchain traceability, featuring a Node.js/Express backend, PostgreSQL database, and AngularJS frontend.

## 🏗️ Architecture Overview

This project implements a complete business process management system with:

- **Backend**: Node.js with Express.js REST API
- **Database**: PostgreSQL with schema for processes, steps, and blockchain history
- **Blockchain Simulation**: SHA-256 hash chaining for immutable audit trails  
- **Frontend**: AngularJS SPA with responsive design
- **Features**: CRUD operations, status tracking, and complete transaction history

## 📁 Project Structure

```
business-process-api/
├── backend/                    # Node.js/Express API server
│   ├── src/
│   │   ├── controllers/        # Route handlers
│   │   ├── models/            # Data models and blockchain logic
│   │   ├── routes/            # Express routes
│   │   └── config/            # Database configuration
│   ├── database/              # SQL scripts
│   ├── server.js              # Main server file
│   └── package.json
├── frontend/                   # AngularJS application
│   ├── src/
│   │   ├── components/        # Controllers
│   │   ├── services/          # API services
│   │   └── views/             # HTML templates
│   ├── assets/css/            # Stylesheets
│   └── index.html             # Main HTML file
├── docs/                      # Documentation
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone and Setup

```bash
cd business-process-api
```

### 2. Database Setup

1. **Install PostgreSQL** (if not already installed):
   ```bash
   # macOS with Homebrew
   brew install postgresql
   brew services start postgresql
   
   # Ubuntu/Debian
   sudo apt install postgresql postgresql-contrib
   sudo systemctl start postgresql
   ```

2. **Create Database**:
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database and user
   CREATE DATABASE business_process_db;
   CREATE USER bp_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE business_process_db TO bp_user;
   \q
   ```

3. **Run Database Schema** (optional - tables are auto-created):
   ```bash
   psql -U postgres -d business_process_db -f backend/database/setup.sql
   ```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Start the server
npm run dev
```

The API will be available at: `http://localhost:3000`

### 4. Frontend Setup

```bash
# In a new terminal, from project root
cd frontend

# Serve the frontend (using a simple HTTP server)
# Option 1: Using Python 3
python -m http.server 8080

# Option 2: Using Node.js http-server (install globally first)
npm install -g http-server
http-server -p 8080

# Option 3: Using PHP
php -S localhost:8080
```

The frontend will be available at: `http://localhost:8080`

## 🗄️ Database Schema

### Business Processes
- `id` (Primary Key)
- `name` (Process name)
- `description` (Optional description)
- `status` (active/inactive/completed)
- `created_at`, `updated_at`

### Process Steps  
- `id` (Primary Key)
- `process_id` (Foreign Key)
- `step_number` (Order in process)
- `step_name` (Step title)
- `description` (Optional)
- `status` (pending/in_progress/completed/cancelled)
- `completed_at` (Completion timestamp)
- `created_at`, `updated_at`

### Process History (Blockchain)
- `id` (Primary Key)  
- `process_id`, `step_id` (Foreign Keys)
- `action` (Type of change)
- `previous_data`, `new_data` (JSONB change tracking)
- `hash` (SHA-256 block hash)
- `previous_hash` (Links to previous block)
- `block_index` (Sequential block number)
- `timestamp`

## 🔗 API Endpoints

### Processes
- `GET /api/processes` - List all processes
- `GET /api/processes/:id` - Get process details with steps
- `POST /api/processes` - Create new process
- `PUT /api/processes/:id` - Update process
- `DELETE /api/processes/:id` - Delete process

### Steps
- `POST /api/processes/:id/steps` - Add step to process
- `PUT /api/processes/steps/:stepId/status` - Update step status

### Blockchain
- `GET /api/processes/:id/history` - Get process blockchain history
- `GET /api/processes/blockchain/validate` - Validate blockchain integrity

### Example Request/Response

**Create Process:**
```bash
curl -X POST http://localhost:3000/api/processes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Purchase Order Process",
    "description": "Complete workflow from quotation to invoice"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Purchase Order Process",
    "description": "Complete workflow from quotation to invoice",
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "message": "Process created successfully"
}
```

## 🔐 Blockchain Implementation

The system implements a simplified blockchain for audit trail:

1. **Hash Generation**: Each transaction creates SHA-256 hash from:
   - Process/Step data
   - Previous block hash  
   - Timestamp
   - Action type

2. **Chain Linking**: Each block references the previous block's hash

3. **Validation**: API endpoint verifies:
   - Hash integrity of each block
   - Proper chain linkage
   - Genesis block validity

4. **Immutability**: All changes are recorded, nothing is truly deleted

## 🎯 Sample Business Process

The system comes with a pre-configured example:

**"Purchase Order Process"** with steps:
1. Solicitud de Cotización (Quotation Request)
2. Orden de Compra (Purchase Order)  
3. Solicitud de compra (Purchase Request)
4. Recepción de compra (Goods Receipt)
5. Registro de Factura (Invoice Registration)

## 🖥️ Frontend Features

- **Process Management**: Create, edit, delete business processes
- **Step Tracking**: Add steps and update their status
- **Blockchain History**: View complete audit trail with hash verification
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Updates**: Changes immediately reflect in the interface

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Adding New Features

1. **New API Endpoint**:
   - Add route in `src/routes/processRoutes.js`
   - Add controller method in `src/controllers/processController.js`
   - Update model if needed in `src/models/processModel.js`

2. **New Frontend View**:
   - Create HTML template in `src/views/`
   - Add route in `src/app.js`
   - Create controller in `src/components/`

## 🧪 Testing

### Manual Testing Checklist

- [ ] Create a new business process
- [ ] Add multiple steps to the process
- [ ] Update step statuses
- [ ] View process history/blockchain
- [ ] Validate blockchain integrity
- [ ] Edit process details
- [ ] Delete process
- [ ] Verify all changes appear in blockchain

### API Testing with curl

```bash
# Health check
curl http://localhost:3000/health

# Get all processes
curl http://localhost:3000/api/processes

# Validate blockchain
curl http://localhost:3000/api/processes/blockchain/validate
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify PostgreSQL is running
   - Check credentials in `.env` file
   - Ensure database exists

2. **CORS Errors**
   - Backend includes CORS middleware
   - Verify frontend is accessing correct API URL

3. **Hash Validation Fails**
   - This indicates data tampering or corruption
   - Check database integrity
   - Review blockchain implementation

### Environment Variables

Create `.env` in backend directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration  
DB_HOST=localhost
DB_PORT=5432
DB_NAME=business_process_db
DB_USER=postgres
DB_PASSWORD=your_password

# Blockchain Simulation
GENESIS_HASH=0000000000000000000000000000000000000000000000000000000000000000
```

## 📈 Performance Considerations

- Database indexes on foreign keys and frequently queried fields
- Pagination for large process lists (can be added)
- Connection pooling for database connections
- Caching for blockchain validation (can be implemented)

## 🔮 Future Enhancements

- [ ] User authentication and authorization
- [ ] Process templates and workflows
- [ ] Email notifications on status changes
- [ ] Advanced reporting and analytics
- [ ] Export functionality (PDF, Excel)
- [ ] Real-time updates with WebSockets
- [ ] Process automation rules
- [ ] Integration with external systems

This project demonstrates:

- **Full-stack Development**: Complete end-to-end solution
- **Database Design**: Normalized schema with proper relationships
- **API Design**: RESTful endpoints with proper HTTP methods
- **Security**: Input validation, error handling
- **Blockchain Concepts**: Hash chaining, immutability, validation
- **Frontend Development**: SPA with routing, state management
- **Code Organization**: MVC pattern, separation of concerns
- **Documentation**: Comprehensive setup and usage instructions

---

**Project Status**: ✅ Complete and Ready for Demo
