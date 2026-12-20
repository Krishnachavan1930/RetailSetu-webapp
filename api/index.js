import connectDB from './src/database/mongo.db.js';
import app from './app.js';
import { config } from 'dotenv';
import http from 'http';
import { initializeSocket } from './src/config/socket.js';

const PORT = 5454;
import dotenv from 'dotenv';
dotenv.config({
  path: './.env',
});

config({
  path: './.env'
})

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
initializeSocket(server);

// Start the HTTP server immediately so it's always reachable
server.listen(PORT, () => {
  console.log(`⚙️  ⚙️   Server is running on port ${PORT} successfully 🎉  ➡️  ✈️  \n \t check health at http://localhost:${PORT}/`);
  console.log(`🔌 Socket.IO is ready for real-time notifications`);
});

// Connect to MongoDB in the background
connectDB()
  .then(() => {
    console.log('✅ MongoDB connected — API fully ready');
  })
  .catch((err) => {
    console.error("MongoDB connection error => ", err);
  });
