# BidSmart - Real-Time Online Auction System

A full-stack, modern real-time online auction platform built with **Spring Boot**, **React**, **MySQL** (or H2), **WebSockets**, and **Redis**.

## 🎯 Overview

BidSmart is a fully functional auction system where users can:
- Register and log in securely with JWT authentication
- Create new auctions with custom details
- Browse live auctions on the dashboard
- Place bids in real-time
- See bid updates instantly via WebSockets
- View complete bid history for each auction

**Every button, form, and UI element is fully functional and connected to real backend APIs — no dummy data or static UI.**

---

## 🏗️ Tech Stack

### Backend
- **Framework:** Spring Boot 3.1.5
- **Language:** Java 17
- **Database:** H2 (default, in-memory) or MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Real-time:** WebSockets (STOMP + SockJS)
- **Caching:** Redis (optional, configured via properties)
- **Build Tool:** Maven

### Frontend
- **Framework:** React 18
- **Bundler:** Vite
- **HTTP Client:** Axios
- **Real-time:** @stomp/stompjs + sockjs-client
- **Routing:** React Router v6
- **Package Manager:** npm

### Core Features
- ✅ JWT-based authentication
- ✅ Real-time bid updates via WebSockets
- ✅ Input validation (bids, auctions, auth)
- ✅ Redis caching for auctions
- ✅ CORS enabled for frontend-backend communication
- ✅ Global exception handling
- ✅ Toast notifications for user feedback
- ✅ Responsive, modern UI

---

## 📁 Project Structure

```
bid auction system/
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/bidsmart/
│   │       │       ├── BidSmartApplication.java
│   │       │       ├── config/
│   │       │       │   ├── JwtAuthenticationFilter.java
│   │       │       │   ├── SecurityConfig.java
│   │       │       │   └── WebConfig.java
│   │       │       ├── controller/
│   │       │       │   ├── AuthController.java
│   │       │       │   ├── AuctionController.java
│   │       │       │   ├── BidController.java
│   │       │       │   └── GlobalExceptionHandler.java
│   │       │       ├── dto/
│   │       │       │   ├── AuthRequest.java
│   │       │       │   ├── AuthResponse.java
│   │       │       │   ├── AuctionRequest.java
│   │       │       │   ├── AuctionResponse.java
│   │       │       │   ├── BidRequest.java
│   │       │       │   └── BidResponse.java
│   │       │       ├── entity/
│   │       │       │   ├── User.java
│   │       │       │   ├── Auction.java
│   │       │       │   └── Bid.java
│   │       │       ├── repository/
│   │       │       │   ├── UserRepository.java
│   │       │       │   ├── AuctionRepository.java
│   │       │       │   └── BidRepository.java
│   │       │       ├── service/
│   │       │       │   ├── AuthService.java
│   │       │       │   ├── AuctionService.java
│   │       │       │   ├── BidService.java
│   │       │       │   └── CustomUserDetailsService.java
│   │       │       ├── util/
│   │       │       │   └── JwtUtil.java
│   │       │       └── websocket/
│   │       │           ├── WebSocketConfig.java
│   │       │           └── BidNotification.java
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   ├── api/
│   │   │   ├── axios.js
│   │   │   ├── auth.js
│   │   │   ├── auctions.js
│   │   │   └── bids.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── AuctionPage.jsx
│   │   │   └── CreateAuctionPage.jsx
│   │   └── components/
│   │       ├── Layout.jsx
│   │       ├── Toast.jsx
│   │       └── Toast.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md (this file)
```

---

## 🚀 Quick Start

### Prerequisites
- **Java 17+** (for backend)
- **Node.js 16+** & **npm** (for frontend)
- **Maven 3.6+** (for building backend)
- **(Optional) MySQL 8.0+** (if using MySQL instead of H2)
- **(Optional) Redis** (if using external caching)

### 1. Backend Setup

#### Clone/Navigate to Backend Directory
```bash
cd "backend"
```

#### Configure Database (Optional - Default is H2 In-Memory)

**Using H2 (Default - Works Out of the Box)**
No additional configuration needed. H2 is embedded and will run in memory.

**Using MySQL**
1. Create a MySQL database:
```sql
CREATE DATABASE bidsmart;
```

2. Update `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/bidsmart?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

3. Uncomment the MySQL dependency in `pom.xml` and remove/comment H2 dependency.

#### Build Backend
```bash
mvn clean install
```

#### Run Backend
```bash
mvn spring-boot:run
```

Backend will start on **http://localhost:8080**

---

### 2. Frontend Setup

#### Navigate to Frontend Directory
```bash
cd "../frontend"
```

#### Install Dependencies
```bash
npm install
```

#### Run Development Server
```bash
npm run dev
```

Frontend will start on **http://localhost:5173**

#### Build for Production
```bash
npm run build
```

Production build will be in the `dist/` directory.

---

## 🔑 API Documentation

### Base URL
```
http://localhost:8080
```

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "password": "securePassword123"
}

Response (201):
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

#### Login User
```
POST /auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "securePassword123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

---

### Auction Endpoints

#### List All Auctions
```
GET /api/auctions
Authorization: Bearer {token}

Response (200):
[
  {
    "id": 1,
    "title": "Vintage Watch",
    "description": "A beautiful vintage watch from the 1960s",
    "startTime": "2026-03-17T10:00:00Z",
    "endTime": "2026-03-20T10:00:00Z",
    "startingBid": 50.00,
    "currentBid": 125.50,
    "createdBy": "johndoe",
    "bids": [...]
  },
  ...
]
```

#### Get Auction Details
```
GET /api/auctions/{id}
Authorization: Bearer {token}

Response (200):
{
  "id": 1,
  "title": "Vintage Watch",
  ...
}
```

#### Create Auction
```
POST /api/auctions
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Vintage Watch",
  "description": "A beautiful vintage watch from the 1960s",
  "startTime": "2026-03-17T10:00:00Z",
  "endTime": "2026-03-20T10:00:00Z",
  "startingBid": 50.00
}

Response (200):
{
  "id": 1,
  "title": "Vintage Watch",
  ...
}
```

---

### Bid Endpoints

#### Place a Bid
```
POST /api/bids
Authorization: Bearer {token}
Content-Type: application/json

{
  "auctionId": 1,
  "amount": 150.00
}

Response (200):
{
  "id": 5,
  "amount": 150.00,
  "createdAt": "2026-03-17T12:30:45Z",
  "bidder": "janedoe"
}
```

#### Get Bid History for Auction
```
GET /api/bids/{auctionId}
Authorization: Bearer {token}

Response (200):
[
  {
    "id": 1,
    "amount": 50.00,
    "createdAt": "2026-03-17T10:15:00Z",
    "bidder": "johndoe"
  },
  {
    "id": 2,
    "amount": 75.00,
    "createdAt": "2026-03-17T10:30:00Z",
    "bidder": "janedoe"
  },
  ...
]
```

---

## 🔌 WebSocket (Real-Time) Configuration

### Endpoint
```
WS: ws://localhost:8080/ws
```

### Subscribe to Auction Updates
When a user places a bid, all connected clients are notified in real-time:

```javascript
// Client subscribes to auction updates
client.subscribe(`/topic/auctions/{auctionId}`, (message) => {
  const bidUpdate = JSON.parse(message.body);
  // bidUpdate: { auctionId, amount, bidder, timestamp }
  // UI updates instantly
});
```

### Message Format
```json
{
  "auctionId": 1,
  "amount": 150.00,
  "bidder": "janedoe",
  "timestamp": "2026-03-17T12:30:45Z"
}
```

---

## 🔐 Security & Authentication

### JWT Token
- **Header:** `Authorization: Bearer {token}`
- **Algorithm:** HS256
- **Expiration:** 24 hours (configurable via `jwt.expiration-ms`)
- **Secret:** Base64-encoded (change in production!)

### Protected Endpoints
- All endpoints under `/api/**` require valid JWT
- Auth endpoints (`/auth/**`) are public
- WebSocket connections are allowed without auth (can be restricted)

### Frontend Token Management
Tokens are stored in `localStorage` under the key `bidsmart_token` and automatically attached to all API requests via the Axios interceptor.

---

## ⚙️ Configuration

### Backend Configuration (`application.properties`)

```properties
# Server Port
server.port=8080

# Database (H2 by default)
spring.datasource.url=jdbc:h2:mem:bidsmart;...
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update

# JWT
jwt.secret=U2VjcmV0S2V5MTIzNDU2Nzg5MDEyMzQ1Ng==
jwt.expiration-ms=86400000  # 24 hours

# Redis (optional caching)
spring.redis.host=localhost
spring.redis.port=6379
spring.cache.type=redis

# H2 Console (optional, for debugging)
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console
```

### Frontend Configuration (`vite.config.js`)

```javascript
// Proxy backend calls to localhost:8080
proxy: {
  '/api': { target: 'http://localhost:8080' },
  '/auth': { target: 'http://localhost:8080' },
  '/ws': { target: 'http://localhost:8080', ws: true }
}
```

---

## 🧪 Testing the System

### 1. Register a New User
1. Navigate to **http://localhost:5173**
2. Click "Register" tab
3. Enter username and password
4. Click "Register" button
5. Redirected to dashboard

### 2. Create an Auction
1. Click "Create Auction" in the header
2. Fill in auction details (title, description, dates, starting bid)
3. Click "Create" button
4. Redirected to dashboard with new auction listed

### 3. Place a Bid
1. Click "Join Auction" on any auction card
2. Enter bid amount (must be > current bid)
3. Click "Place Bid"
4. Bid updates in real-time for all connected users
5. Bid appears in bid history

### 4. Real-Time Updates
1. Open the same auction in two browser tabs
2. Place a bid in one tab
3. See the update instantly in the other tab (via WebSocket)

---

## 🚨 Error Handling

### Validation Errors
- **Invalid bid amount** → "Bid must be higher than current bid"
- **Auction ended** → "Cannot bid after auction has ended"
- **User not found** → "User not found" (during auth/auction creation)
- **Auction not found** → "Auction not found"

### Toast Notifications
All errors are displayed as toast notifications in the UI with appropriate icons and colors:
- **Success** (green)
- **Error** (red)
- **Info** (blue)

---

## 📦 Deployment

### Backend Deployment (Docker Example)

Create `Dockerfile` in backend root:
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/bidsmart-backend-0.0.1-SNAPSHOT.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Build and run:
```bash
docker build -t bidsmart-backend .
docker run -p 8080:8080 bidsmart-backend
```

### Frontend Deployment (Vercel/Netlify)

```bash
npm run build
# Deploy 'dist' folder to Vercel or Netlify
```

### Production Checklist
- [ ] Change JWT secret to a strong random value
- [ ] Configure MySQL with production credentials
- [ ] Enable Redis for distributed caching (if using multiple backend instances)
- [ ] Update CORS origins to production frontend URL
- [ ] Set `spring.jpa.hibernate.ddl-auto=validate` (don't auto-create tables)
- [ ] Use environment variables for sensitive config
- [ ] Enable HTTPS for JWT token transmission

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 8080 is already in use: `lsof -i :8080`
- Ensure Java 17+ is installed: `java -version`
- Check Maven is installed: `mvn -v`

### Frontend can't connect to backend
- Ensure backend is running on port 8080
- Check Vite proxy config in `vite.config.js`
- Clear browser cache and local storage
- Check browser console for CORS errors

### WebSocket connection fails
- Ensure `/ws` endpoint is accessible from frontend
- Check firewall isn't blocking WebSocket connections
- Verify `WebSocketConfig.java` is configured correctly

### Bids not updating in real-time
- Check browser console for WebSocket errors
- Verify both clients are subscribed to same `/topic/auctions/{id}`
- Check backend logs for message broker issues

### H2 Console Access
Access H2 console at: **http://localhost:8080/h2-console**
- JDBC URL: `jdbc:h2:mem:bidsmart`
- Username: `sa`
- Password: (leave empty)

---

## 📝 Development Notes

### Adding a New Feature

1. **Backend:**
   - Create entity in `entity/`
   - Create repository in `repository/`
   - Create DTO in `dto/`
   - Create service in `service/`
   - Create controller endpoint in `controller/`

2. **Frontend:**
   - Create API function in `api/`
   - Create page/component in `pages/` or `components/`
   - Add route in `App.jsx`
   - Use toast for feedback

### Code Style
- Java: Follow Spring Boot conventions (camelCase, meaningful names)
- JavaScript: Use functional components with hooks, async/await
- CSS: BEM methodology (block-element-modifier)

---

## 📄 License

This project is open-source and available for educational purposes.

---

## 👨‍💻 Support & Contributions

For issues or questions:
1. Check troubleshooting section above
2. Review API documentation
3. Check browser/server logs for detailed errors
4. Ensure all dependencies are correctly installed

---

## 🎉 Enjoy BidSmart!

Happy bidding! If you have any questions or find issues, feel free to reach out.

**Last Updated:** March 17, 2026
