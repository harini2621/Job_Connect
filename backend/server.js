require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

// Start server
app.listen(process.env.port, () => {
    console.log('Server is running on port 3000');
});
