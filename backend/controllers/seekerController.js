
const userModel = require('../schema/User');
const jobModel = require('../schema/Job');
const savedJobModel = require('../schema/SavedJob');
const applicationModel = require('../schema/Application');
const profileViewModel = require('../schema/ProfileView');
const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');

// Known technical skills list for resume extraction
const KNOWN_SKILLS = [
    'javascript', 'typescript', 'python', 'java', 'c', 'c++', 'c#', 'php', 'ruby', 'go', 'rust', 'kotlin', 'swift', 'scala',
    'react', 'angular', 'vue', 'nextjs', 'nuxtjs', 'svelte', 'html', 'css', 'sass', 'tailwind', 'bootstrap',
    'nodejs', 'express', 'django', 'flask', 'spring', 'laravel', 'rails', 'fastapi', 'nestjs',
    'mongodb', 'mysql', 'postgresql', 'sqlite', 'redis', 'firebase', 'dynamodb', 'oracle', 'mssql',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'linux',
    'rest', 'graphql', 'grpc', 'websocket', 'microservices', 'devops', 'agile', 'scrum',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn', 'opencv',
    'react native', 'flutter', 'android', 'ios', 'xamarin',
    'figma', 'photoshop', 'illustrator', 'ui/ux',
    'excel', 'powerbi', 'tableau', 'data analysis', 'sql'
];

function extractSkillsFromText(text) {
    const lower = text.toLowerCase().replace(/[^a-z0-9+#./\s]/g, ' ');

    return KNOWN_SKILLS.filter(skill => {
        const escaped = skill.replace(/[+#.]/g, s => `\\${s}`);
        return new RegExp(`\\b${escaped}\\b`).test(lower);
    });
}

// GET /seeker/profile/:email
const getProfile = async (req, res) => {
    let userEmail = req.params.email;

    try {
        let data = await userModel.findOne({ email: userEmail }).select("-password");

        if (data) {
            res.send(data);
        } else {
            res.send({ message: "User not found" });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Failed to load profile" });
    }
};

// GET /seeker/jobs
const getAllJobs = async (req, res) => {
    try {
        let data = await jobModel.find();

        res.send({
            message: "All available jobs",
            totalJobs: data.length,
            jobs: data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Failed to load jobs" });
    }
};

// GET /seeker/jobs/:title
const searchJobByTitle = async (req, res) => {
    let userJob = req.params.title;

    try {
        let data = await jobModel.find({
            title: { $regex: userJob, $options: 'i' }
        });

        if (data.length === 0) {
            res.status(200).send({ message: "Job not found" });
        } else {
            res.status(200).send({
                message: "Jobs found successfully",
                jobs: data
            });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Server failed to load" });
    }
};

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
        ).select("-password");

        if (data) {
            res.send({
                message: "Profile updated successfully",
                profile: data
            });
        } else {
            res.send({ message: "User not found" });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Server failed to update profile" });
    }
};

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
        ).select("-password");

        if (data) {
            res.send({
                message: "Profile updated successfully",
                profile: data
            });
        } else {
            res.send({ message: "User not found" });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Server failed to update profile" });
    }
};

// POST /seeker/apply/:jobId
const applyJob = async (req, res) => {
    let jobId = req.params.jobId;
    let userEmail = req.user;

    try {
        if (!req.file) {
            return res.status(400).send({
                message: "Please upload your resume in PDF format"
            });
        }

        let user = await userModel.findOne({ email: userEmail });
        let job = await jobModel.findById(jobId);

        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        if (!job) {
            return res.status(404).send({ message: "Job not found" });
        }

        let existingApplication = await applicationModel.findOne({
            email: userEmail,
            jobId: jobId
        });

        if (existingApplication) {
            return res.status(409).send({
                message: "You have already applied for this job"
            });
        }

        // Extract skills from PDF resume
        let resumeSkills = [];

        try {
            const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
            const dataBuffer = fs.readFileSync(filePath);

            const parser = new PDFParse({ data: dataBuffer });

            try {
                const pdfData = await parser.getText();
                resumeSkills = extractSkillsFromText(pdfData.text || '');
            } finally {
                await parser.destroy();
            }

            console.log('Extracted Resume Skills:', resumeSkills);

        } catch (pdfErr) {
            console.log('PDF parse warning:', pdfErr.message);
            resumeSkills = [];
        }

        let data = await applicationModel.create({
            email: userEmail,
            jobId: jobId,
            resume: req.file.filename,
            resumeSkills
        });

        res.status(201).send({
            message: "Job application submitted successfully",
            application: data,
            resumeSkills
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Server failed to apply" });
    }
};

// GET /seeker/applications/:email
const getApplications = async (req, res) => {
    let userEmail = req.params.email;

    try {
        let data = await applicationModel.find({ email: userEmail }).populate("jobId");

        res.status(200).send({
            message: "Your applications",
            totalApplications: data.length,
            applications: data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Server failed to load applications" });
    }
};

// GET /seeker/dashboard/:email
const getDashboard = async (req, res) => {
    let userEmail = req.params.email;

    try {
        let user = await userModel.findOne({ email: userEmail }).select("-password");

        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        let jobs = await jobModel.find().sort({ createdAt: -1 }).limit(5);
        let applications = await applicationModel.find({ email: userEmail });
        let totalJobs = await jobModel.countDocuments();

        let savedJobs = await savedJobModel.find({ email: userEmail })
            .populate("jobId")
            .sort({ createdAt: -1 })
            .limit(5);

        let totalSavedJobs = await savedJobModel.countDocuments({ email: userEmail });

        // Get unique recruiter profile views
        let profileViews = await profileViewModel.countDocuments({
            seekerEmail: userEmail.toLowerCase()
        });

        res.status(200).send({
            message: "Welcome to JobConnect Dashboard",
            profile: user,
            totalJobs: totalJobs,
            recentJobs: jobs,
            totalApplications: applications.length,
            totalSavedJobs: totalSavedJobs,
            savedJobs: savedJobs,
            profileViews: profileViews
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Dashboard failed to load" });
    }
};

// POST /seeker/save-job/:jobId
const saveJob = async (req, res) => {
    let jobId = req.params.jobId;
    let userEmail = req.body.email;

    try {
        let user = await userModel.findOne({ email: userEmail });
        let job = await jobModel.findById(jobId);

        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        if (!job) {
            return res.status(404).send({ message: "Job not found" });
        }

        let existingJob = await savedJobModel.findOne({
            email: userEmail,
            jobId: jobId
        });

        if (existingJob) {
            return res.send({ message: "Job already saved" });
        }

        let data = await savedJobModel.create({
            email: userEmail,
            jobId: jobId
        });

        res.status(201).send({
            message: "Job saved successfully",
            savedJob: data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Failed to save job" });
    }
};

// GET /seeker/saved-jobs/:email
const getSavedJobs = async (req, res) => {
    let userEmail = req.params.email;

    try {
        let data = await savedJobModel.find({ email: userEmail }).populate("jobId");

        res.status(200).send({
            message: "Your saved jobs",
            totalSavedJobs: data.length,
            savedJobs: data
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Failed to load saved jobs" });
    }
};

// DELETE /seeker/saved-jobs/:id
const deleteSavedJob = async (req, res) => {
    let savedId = req.params.id;

    try {
        let data = await savedJobModel.findByIdAndDelete(savedId);

        if (data) {
            res.send({ message: "Saved job removed successfully" });
        } else {
            res.status(404).send({ message: "Saved job not found" });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Failed to remove saved job" });
    }
};

// DELETE /seeker/applications/:id
const withdrawApplication = async (req, res) => {
    const appId = req.params.id;
    const userEmail = req.user;

    try {
        const application = await applicationModel.findById(appId);

        if (!application) {
            return res.status(404).send({ message: 'Application not found' });
        }

        if (application.email !== userEmail) {
            return res.status(403).send({
                message: 'You cannot withdraw this application'
            });
        }

        // Only delete resume file if no other application references it
        const resumeFile = application.resume;

        await applicationModel.findByIdAndDelete(appId);

        if (resumeFile) {
            const otherRef = await applicationModel.findOne({ resume: resumeFile });

            if (!otherRef) {
                const filePath = path.join(__dirname, '..', 'uploads', resumeFile);
                fs.unlink(filePath, () => {});
            }
        }

        res.status(200).send({
            message: 'Application withdrawn successfully'
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: 'Failed to withdraw application' });
    }
};

// GET /seeker/recommendations
// Identity from JWT token (req.user), not from URL param
const getRecommendedJobs = async (req, res) => {
    try {
        const userEmail = req.user;

        const user = await userModel.findOne({ email: userEmail }).select('skills');

        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        // Find latest application with successfully extracted resume skills
        const latestAppWithSkills = await applicationModel
            .findOne({
                email: userEmail,
                resumeSkills: { $exists: true, $not: { $size: 0 } }
            })
            .sort({ createdAt: -1 });

        const resumeSkills = latestAppWithSkills?.resumeSkills || [];
        const profileSkills = (user.skills || []).map(s => s.toLowerCase().trim());

        // Prefer resume skills; use profile skills if resume extraction is unavailable
        const seekerSkills = resumeSkills.length > 0
            ? resumeSkills.map(s => s.toLowerCase().trim())
            : profileSkills;

        const matchSource = resumeSkills.length > 0 ? 'resume' : 'profile';

        const allJobs = await jobModel.find();

        const scored = allJobs.map(job => {
            const jobSkills = (job.skills || []).map(s => s.toLowerCase().trim());

            if (jobSkills.length === 0) {
                return {
                    job,
                    matchPercent: 0,
                    matchedSkills: [],
                    missingSkills: [],
                    matchSource
                };
            }

            const matchedSkills = jobSkills.filter(skill =>
                seekerSkills.includes(skill)
            );

            const missingSkills = jobSkills.filter(skill =>
                !seekerSkills.includes(skill)
            );

            const matchPercent = Math.round(
                (matchedSkills.length / jobSkills.length) * 100
            );

            return {
                job,
                matchPercent,
                matchedSkills: matchedSkills.map(skill =>
                    job.skills.find(original =>
                        original.toLowerCase().trim() === skill
                    ) || skill
                ),
                missingSkills: missingSkills.map(skill =>
                    job.skills.find(original =>
                        original.toLowerCase().trim() === skill
                    ) || skill
                ),
                matchSource
            };
        });

        const sorted = scored
            .filter(item => seekerSkills.length === 0 || item.matchPercent > 0)
            .sort((a, b) => b.matchPercent - a.matchPercent);

        res.status(200).send({
            message: 'Recommended jobs',
            matchSource,
            totalRecommendations: sorted.length,
            recommendations: sorted
        });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: 'Failed to load recommendations' });
    }
};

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
    deleteSavedJob,
    getRecommendedJobs,
    withdrawApplication
};
