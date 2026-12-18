const userModel = require('../schema/User');
const jobModel = require('../schema/Job');
const applicationModel = require('../schema/Application');

// POST /recruiter/jobs
const addJob = async (req, res) => {
    let jobDetails = req.body;
    try {
        let data = await jobModel.create({
            title: jobDetails.title,
            company: jobDetails.company,
            location: jobDetails.location,
            description: jobDetails.description,
            salary: jobDetails.salary,
            jobType: jobDetails.jobType,
            skills: jobDetails.skills,
            recruiterEmail: req.user
        });
        res.status(201).send({ "message": "Job added successfully", "job": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error adding job" });
    }
}

// GET /recruiter/jobs
const getJobs = async (req, res) => {
    try {
        let data = await jobModel.find({ recruiterEmail: req.user });
        res.status(200).send({ "message": "Recruiter jobs", "totalJobs": data.length, "jobs": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error fetching jobs" });
    }
}

// PUT /recruiter/jobs/:id
const updateJobPut = async (req, res) => {
    let jobId = req.params.id;
    let jobDetails = req.body;
    try {
        let data = await jobModel.findOneAndUpdate(
            { _id: jobId, recruiterEmail: req.user },
            {
                title: jobDetails.title,
                company: jobDetails.company,
                location: jobDetails.location,
                description: jobDetails.description,
                salary: jobDetails.salary,
                jobType: jobDetails.jobType,
                skills: jobDetails.skills
            },
            { new: true, runValidators: true }
        );
        if (!data) {
            return res.status(404).send({ "message": "Job not found" });
        }
        res.status(200).send({ "message": "Job updated successfully", "job": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error updating job" });
    }
}

// PATCH /recruiter/jobs/:id
const updateJobPatch = async (req, res) => {
    let jobId = req.params.id;
    let jobDetails = req.body;
    try {
        let data = await jobModel.findOneAndUpdate(
            { _id: jobId, recruiterEmail: req.user },
            { $set: jobDetails },
            { new: true, runValidators: true }
        );
        if (!data) {
            return res.status(404).send({ "message": "Job not found" });
        }
        res.status(200).send({ "message": "Job updated successfully", "job": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error updating job" });
    }
}

// DELETE /recruiter/jobs/:id
const deleteJob = async (req, res) => {
    let jobId = req.params.id;
    try {
        let data = await jobModel.findOneAndDelete({ _id: jobId, recruiterEmail: req.user });
        if (!data) {
            return res.status(404).send({ "message": "Job not found" });
        }
        res.status(200).send({ "message": "Job deleted successfully", "job": data });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error deleting job" });
    }
}

// GET /recruiter/applicants/:jobId
const getApplicants = async (req, res) => {
    let jobId = req.params.jobId;
    try {
        let job = await jobModel.findOne({ _id: jobId, recruiterEmail: req.user });
        if (!job) {
            return res.status(404).send({ "message": "Job not found" });
        }
        let data = await applicationModel.find({ jobId: jobId });
        res.status(200).send({
            "message": "Applicants fetched successfully",
            "totalApplicants": data.length,
            "applicants": data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error fetching applicants" });
    }
}

// PATCH /recruiter/application/:id/status
const updateApplicationStatus = async (req, res) => {
    let applicationId = req.params.id;
    let status = req.body.status;
    try {
        let application = await applicationModel.findById(applicationId);
        if (!application) {
            return res.status(404).send({ "message": "Application not found" });
        }
        let job = await jobModel.findOne({ _id: application.jobId, recruiterEmail: req.user });
        if (!job) {
            return res.status(403).send({ "message": "You cannot update this application" });
        }
        if (!["Shortlisted", "Rejected"].includes(status)) {
            return res.status(400).send({ "message": "Invalid application status" });
        }
        application.status = status;
        await application.save();
        res.status(200).send({
            "message": "Application status updated successfully",
            "application": application
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Error updating application status" });
    }
}

// GET /recruiter/dashboard
const getDashboard = async (req, res) => {
    try {
        let jobs = await jobModel.find({ recruiterEmail: req.user });
        let jobIds = jobs.map(job => job._id);
        let applicants = await applicationModel.find({ jobId: { $in: jobIds } }).sort({ createdAt: -1 });
        let shortlisted = applicants.filter(app => app.status == "Shortlisted");
        let rejected = applicants.filter(app => app.status == "Rejected");
        let pending = applicants.filter(app => app.status == "Applied");
        const recentApplications = applicants.slice(0, 5).map(app => ({
            email: app.email,
            jobTitle: jobs.find(j => j._id.toString() === app.jobId.toString())?.title,
            createdAt: app.createdAt,
        }));
        res.send({
            "totalJobs": jobs.length,
            "totalApplicants": applicants.length,
            "shortlisted": shortlisted.length,
            "hired": rejected.length,
            "pending": pending.length,
            "recentApplications": recentApplications
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server error" });
    }
}

// GET /recruiter/profile
const getProfile = async (req, res) => {
    try {
        let data = await userModel.findOne({ email: req.user }).select("-password");
        if (!data) {
            return res.status(404).send({ "message": "Recruiter not found" });
        }
        res.send({ "profile": data });
    } catch (err) {
        res.status(500).send({ "message": "Server error" });
    }
}

// PATCH /recruiter/profile
const updateProfile = async (req, res) => {
    try {
        const data = await userModel.findOneAndUpdate(
            { email: req.user },
            { $set: { name: req.body.name } },
            { new: true, runValidators: true }
        ).select('-password');
        if (!data) return res.status(404).send({ message: 'Recruiter not found' });
        res.send({ message: 'Profile updated successfully', profile: data });
    } catch (err) {
        res.status(500).send({ message: 'Server error' });
    }
}

// GET /recruiter/applicants/:jobId/:status
const getApplicantsByStatus = async (req, res) => {
    let jobId = req.params.jobId;
    let status = req.params.status;
    try {
        let job = await jobModel.findOne({ _id: jobId, recruiterEmail: req.user });
        if (!job) {
            return res.status(404).send({ "message": "Job not found" });
        }
        let data = await applicationModel.find({ jobId: jobId, status: status });
        res.send({ "totalApplicants": data.length, "applicants": data });
    } catch (err) {
        res.status(500).send({ "message": "Server error" });
    }
}

// GET /recruiter/applicant/:id
const getApplicantById = async (req, res) => {
    let applicationId = req.params.id;
    try {
        let application = await applicationModel.findById(applicationId);
        if (!application) {
            return res.status(404).send({ "message": "Application not found" });
        }
        let job = await jobModel.findOne({ _id: application.jobId, recruiterEmail: req.user });
        if (!job) {
            return res.status(403).send({ "message": "You cannot view this applicant" });
        }
        let user = await userModel.findOne({ email: application.email }).select("-password");
        res.send({
            "message": "Applicant details fetched successfully",
            "application": application,
            "applicant": user
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server error" });
    }
}

module.exports = {
    addJob,
    getJobs,
    updateJobPut,
    updateJobPatch,
    deleteJob,
    getApplicants,
    updateApplicationStatus,
    getDashboard,
    getProfile,
    updateProfile,
    getApplicantsByStatus,
    getApplicantById
};
