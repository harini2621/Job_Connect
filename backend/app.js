const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const seekerRoutes = require('./routes/seekerRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');

const app = express();

// Core middleware
app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://job-connect-frontend.onrender.com'
    ],
    credentials: true
}));
app.use(express.json());
app.use(helmet());

// Static uploads
app.use('/uploads', express.static('uploads'));

// Rate limiter for auth routes
const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 50,
    message: { message: 'Too many attempts. Please try after 5 minutes.' }
});
app.use('/register', limiter);
app.use('/login', limiter);

// Route mounting
app.use('/', authRoutes);
app.use('/seeker', seekerRoutes);
app.use('/recruiter', recruiterRoutes);

module.exports = app;
