# SlotSwapper - Peer-to-Peer Time-Slot Scheduling Application

SlotSwapper is a full-stack web application that allows users to swap time slots with each other. Users can mark their busy calendar slots as "swappable" and request to exchange them with other users' swappable slots.

## Features

### Core Functionality
- **User Authentication**: JWT-based signup and login
- **Calendar Management**: Create, view, update, and delete personal events
- **Slot Swapping**: Mark slots as swappable and browse available slots from other users
- **Swap Requests**: Send, receive, accept, or reject swap requests
- **Real-time Updates**: UI updates automatically after swap operations

### User Flow
1. Sign up or log in to the application
2. Create events in your calendar
3. Mark events as "swappable" if you want to exchange them
4. Browse the marketplace to see other users' swappable slots
5. Request a swap by offering one of your swappable slots
6. Accept or reject incoming swap requests
7. Upon acceptance, both users' calendars are automatically updated

## Technology Stack

### Backend
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose**
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests

### Frontend
- **React** 18
- **React Router** for navigation
- **Axios** for API calls
- CSS for styling

## Project Structure

```
serviceHive/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── SwapRequest.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   └── swaps.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── PrivateRoute.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Signup.js
    │   │   ├── Dashboard.js
    │   │   ├── Marketplace.js
    │   │   └── Requests.js
    │   ├── App.js
    │   ├── AuthContext.js
    │   ├── api.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```powershell
cd backend
```

2. Install dependencies:
```powershell
npm install
```

3. Configure environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/slotswapper
JWT_SECRET=your_jwt_secret_key_change_this_in_production
```

4. Make sure MongoDB is running locally, or update `MONGODB_URI` to point to your MongoDB Atlas cluster.

5. Start the backend server:
```powershell
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```powershell
cd frontend
```

2. Install dependencies:
```powershell
npm install
```

3. Start the React development server:
```powershell
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Events
- `GET /api/events` - Get all events for logged-in user
- `POST /api/events` - Create a new event
- `PUT /api/events/:id` - Update an event
- `DELETE /api/events/:id` - Delete an event

### Swaps
- `GET /api/swappable-slots` - Get all swappable slots from other users
- `POST /api/swap-request` - Create a swap request
- `POST /api/swap-response/:requestId` - Accept or reject a swap request
- `GET /api/swap-requests` - Get all swap requests (incoming and outgoing)

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  timestamps
}
```

### Event
```javascript
{
  title: String,
  startTime: Date,
  endTime: Date,
  status: Enum ['BUSY', 'SWAPPABLE', 'SWAP_PENDING'],
  userId: ObjectId (ref: User),
  timestamps
}
```

### SwapRequest
```javascript
{
  requesterId: ObjectId (ref: User),
  requesterSlotId: ObjectId (ref: Event),
  targetUserId: ObjectId (ref: User),
  targetSlotId: ObjectId (ref: Event),
  status: Enum ['PENDING', 'ACCEPTED', 'REJECTED'],
  timestamps
}
```

## Usage Guide

### 1. Create an Account
- Click "Sign Up" and enter your name, email, and password
- After signup, you'll be automatically logged in

### 2. Add Events to Your Calendar
- Go to "My Calendar"
- Click "+ Add Event"
- Enter event title, start time, and end time
- Click "Create Event"

### 3. Make a Slot Swappable
- In "My Calendar", find a BUSY event
- Click "Make Swappable" to allow others to request swaps

### 4. Browse and Request Swaps
- Go to "Marketplace" to see all available swappable slots from other users
- Click "Request Swap" on a slot you want
- Select one of your swappable slots to offer in exchange

### 5. Manage Swap Requests
- Go to "Requests" to see incoming and outgoing swap requests
- For incoming requests, click "Accept" or "Reject"
- When you accept a swap, both calendars are automatically updated

## Key Features Implemented

✅ User Authentication with JWT  
✅ CRUD operations for events  
✅ Swap status management (BUSY, SWAPPABLE, SWAP_PENDING)  
✅ Marketplace for browsing swappable slots  
✅ Swap request creation and management  
✅ Accept/Reject swap functionality  
✅ Automatic calendar updates after swap acceptance  
✅ Protected routes and API endpoints  
✅ Clean, responsive UI  
✅ Real-time state updates  

## Notes

- The application uses localStorage to persist authentication tokens
- All API requests include the JWT token in the Authorization header
- Slots with SWAP_PENDING status cannot be modified or deleted
- When a swap is accepted, the ownership (userId) of both slots is exchanged
- Users cannot swap with their own slots
- The UI automatically refreshes to reflect changes after operations

## Testing the Application

1. Create at least 2 user accounts
2. Log in as User A and create some events
3. Mark one or more events as "swappable"
4. Log out and log in as User B
5. Create events and mark some as swappable
6. Go to Marketplace and request a swap with User A's slot
7. Log out and log back in as User A
8. Go to Requests and accept the swap
9. Check both users' calendars to see the swapped events

## Future Enhancements (Optional)

- Email notifications for swap requests
- Calendar grid view with date picker
- Filter and search functionality
- User profiles and ratings
- Recurring events
- Swap history
- Mobile responsive design improvements

## License

MIT License
