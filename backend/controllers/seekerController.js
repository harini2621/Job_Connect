const userModel = require('../schema/User');
const jobModel = require('../schema/Job');
const savedJobModel = require('../schema/SavedJob');
const applicationModel = require('../schema/Application');

// GET /seeker/profile/:email
const getProfile = async (req, res) => {
    let userEmail = req.params.email;
    try {
        let data = await userModel.findOne({ email: userEmail }).select("-password")
        if (data) {
            res.send(data)
        } else {
            res.send({ "message": "User not found" })
        }
    } catch (err) {
        console.log(err)
    }
}

// GET /seeker/jobs
const getAllJobs = async (req, res) => {
    try {
        let data = await jobModel.find()
        res.send({
            "message": "All available jobs",
            "totalJobs": data.length,
            "jobs": data
        })
    } catch (err) {
        console.log(err)
    }
}

// GET /seeker/jobs/:title
const searchJobByTitle = async (req, res) => {
    let userJob = req.params.title
    try {
        let data = await jobModel.find({ title: { $regex: userJob, $options: 'i' } })
        if (data.length === 0) {
            res.status(200).send({ "message": "Job not found" })
        } else {
            res.status(200).send({
                "message": "Jobs found successfully",
                "jobs": data
            })
        }
    } catch (err) {
        res.status(500).send({ "message": "Server failed to load" })
        console.log(err)
    }
}

// PUT /seeker/profile
const updateProfilePut = async (req, res) => {
    let userCred = req.body;
    try {
        let data = await userModel.findOneAndUpdate(
            { email: userCred.email },
            {
                name: userCred.name,
                education: userCred.education,
                skills: userCred.skills,
                experience: userCred.experience
            },
            { new: true }
        ).select("-password")
        if (data) {
            res.send({
                "message": "Profile updated successfully",
                "profile": data
            })
        } else {
            res.send({ "message": "User not found" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to update profile" })
    }
}

// PATCH /seeker/profile
const updateProfilePatch = async (req, res) => {
    let userCred = req.body;
    try {
        let data = await userModel.findOneAndUpdate(
            { email: userCred.email },
            {
                $set: {
                    name: userCred.name,
                    education: userCred.education,
                    skills: userCred.skills,
                    experience: userCred.experience
                }
            },
            { new: true, runValidators: true }
        ).select("-password")
        if (data) {
            res.send({
                "message": "Profile updated successfully",
                "profile": data
            })
        } else {
            res.send({ "message": "User not found" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ "message": "Server failed to update profile" })
    }
}

// POST /seeker/apply/:jobId
const applyJob = async (req, res) => {
    let jobId = req.params.jobId;
    let userEmail = req.user;
    try {
        if (!req.file) {
            return res.status(400).send({ "message": "Please upload your resume in PDF format" });
        }
        let user = await userModel.findOne({ email: userEmail });
        let job = await jobModel.findById(jobId);
        if (!user) {
            res.send({ "message": "User not found" });
        } else if (!job) {
            res.send({ "message": "Job not found" });
        } else {
            let existingApplication = await applicationModel.findOne({ email: userEmail, jobId: jobId });
            if (existingApplication) {
                res.send({ "message": "You have already applied for this job" });
            } else {
                let data = await applicationModel.create({ email: userEmail, jobId: jobId, resume: req.file.filename });
                res.status(201).send({ "message": "Job application submitted successfully", "application": data });
            }
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server failed to apply" });
    }
}

// GET /seeker/applications/:email
const getApplications = async (req, res) => {
    let userEmail = req.params.email;
    try {
        let data = await applicationModel.find({ email: userEmail }).populate("jobId");
        res.status(200).send({ "message": "Your applications", "totalApplications": data.length, "applications": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server failed to load applications" });
    }
}

// GET /seeker/dashboard/:email
const getDashboard = async (req, res) => {
    let userEmail = req.params.email;
    try {
        let user = await userModel.findOne({ email: userEmail }).select("-password");
        if (!user) {
            return res.status(404).send({ "message": "User not found" });
        }
        let jobs = await jobModel.find().sort({ createdAt: -1 }).limit(5);
        let applications = await applicationModel.find({ email: userEmail });
        let totalJobs = await jobModel.countDocuments();
        let savedJobs = await savedJobModel.find({ email: userEmail }).populate("jobId").sort({ createdAt: -1 }).limit(5);
        let totalSavedJobs = await savedJobModel.countDocuments({ email: userEmail });
        res.status(200).send({
            "message": "Welcome to JobConnect Dashboard",
            "profile": user,
            "totalJobs": totalJobs,
            "recentJobs": jobs,
            "totalApplications": applications.length,
            "totalSavedJobs": totalSavedJobs,
            "savedJobs": savedJobs
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Dashboard failed to load" });
    }
}

// POST /seeker/save-job/:jobId
const saveJob = async (req, res) => {
    let jobId = req.params.jobId;
    let userEmail = req.body.email;
    try {
        let user = await userModel.findOne({ email: userEmail });
        let job = await jobModel.findById(jobId);
        if (!user) {
            return res.send({ "message": "User not found" });
        } else if (!job) {
            return res.send({ "message": "Job not found" });
        }
        let existingJob = await savedJobModel.findOne({ email: userEmail, jobId: jobId });
        if (existingJob) {
            res.send({ "message": "Job already saved" });
        } else {
            let data = await savedJobModel.create({ email: userEmail, jobId: jobId });
            res.status(201).send({
                "message": "Job saved successfully",
                "savedJob": data
            });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Failed to save job" });
    }
}

// GET /seeker/saved-jobs/:email
const getSavedJobs = async (req, res) => {
    let userEmail = req.params.email;
    try {
        let data = await savedJobModel.find({ email: userEmail }).populate("jobId");
        res.status(200).send({
            "message": "Your saved jobs",
            "totalSavedJobs": data.length,
            "savedJobs": data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Failed to load saved jobs" });
    }
}

// DELETE /seeker/saved-jobs/:id
const deleteSavedJob = async (req, res) => {
    let savedId = req.params.id;
    try {
        let data = await savedJobModel.findByIdAndDelete(savedId);
        if (data) {
            res.send({ "message": "Saved job removed successfully" });
        } else {
            res.send({ "message": "Saved job not found" });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Failed to remove saved job" });
    }
}

module.exports = {
    getProfile,
    getAllJobs,
    searchJobByTitle,
    updateProfilePut,
    updateProfilePatch,
    applyJob,
    getApplications,
    getDashboard,
    saveJob,
    getSavedJobs,
    deleteSavedJob
};
