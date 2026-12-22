
const mongoose = require('mongoose');

const profileViewSchema = new mongoose.Schema({
    recruiterEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    seekerEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    viewedAt: {
        type: Date,
        default: Date.now
    }
});

// One unique view per recruiter and seeker
profileViewSchema.index(
    { recruiterEmail: 1, seekerEmail: 1 },
    { unique: true }
);

module.exports = mongoose.model('ProfileView', profileViewSchema);
