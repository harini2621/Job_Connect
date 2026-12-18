const express = require('express');
const helmet = require('helmet');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const seekerRoutes = require('./routes/seekerRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(helmet());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/', authRoutes);
app.use('/seeker', seekerRoutes);
app.use('/recruiter', recruiterRoutes);

// Database
connectDB();

// Server
app.listen(process.env.port, () => {
    console.log('Server is running on port 3000');
});
