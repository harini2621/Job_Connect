const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('./schema/User');
const jobModel = require('./schema/Job');
const savedJobModel = require('./schema/SavedJob');
const multer = require('multer');
const applicationModel = require('./schema/Application');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

//creating a server
const app = express();
app.use(express.json());
app.use(helmet());


const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    message: "Please try after 5 minutes"
});

app.use("/register",limiter);
app.use("/login",limiter);


// Middleware to verify JWT token
function middleware(req,res,next){
    let auth = req.headers.authorization;
    if(!auth){
        return res.status(401).send({"message":"Unauthorized User"});
    }
    else{
        let token = auth.split(" ")[1];
        if(!token){
            return res.status(401).send({"message":"Unauthorized User"});
        }
        else{
            jwt.verify(token,process.env.secret_Key,(err,success)=>{
                if(err){
                    return res.status(401).send({"message":"Invalid Token"});
                }
                else{
                    req.user = success;
                    next();
                }
            });
        }
    }
}

// Multer configuration
const storage = multer.diskStorage({destination:(req,file,cb)=>
    {cb(null,'uploads/');
    },
    filename:(req,file,cb)=>{
        cb(null,Date.now()+'-'+file.originalname.replace(/[^a-zA-Z0-9.-]/g,'_'));
    }
});
const upload = multer({storage:storage,fileFilter:(req,file,cb)=>{
        if(file.mimetype === 'application/pdf'){
            cb(null,true);
        }
        else{
            cb(null,false);
        }
    }
});
app.use('/uploads',express.static('uploads'));

//Register endpoint
app.post("/register",(req,res)=>{
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hpass)=>{
            if(hpass)
                userCred.password = hpass;

            let data = await userModel.create(userCred);
            res.status(201).send({"message":"User registered successfully"});
        })
    }
    catch(err){
        console.log(err)
    }
})

//Login endpoint
app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User not found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign(userCred.email,process.env.secret_Key,(err,token)=>{
                        if(token){
                            res.send({
                                "message":"Login successful",
                                "Token":token,
                                "role":data.role
                            })
                        }
                        else{
                            res.send({"message":"Token not generated"})
                        }
                    })
                }
                else{
                    res.send({"message":"Incorrect password"})
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})


//Job Seeker Profile endpoint
app.get("/seeker/profile/:email",middleware,async(req,res)=>{
    let userEmail = req.params.email;
    try{
        let data = await userModel.findOne({email:userEmail}).select("-password")
        if(data){
            res.send(data)
        }
        else{
            res.send({"message":"User not found"})
        }
    }
    catch(err){
        console.log(err)
    }
})


//Get All Jobs endpoint
app.get("/seeker/jobs",async(req,res)=>{
    try{
        let data = await jobModel.find()
        res.send({
            "message":"All available jobs",
            "totalJobs":data.length,
            "jobs":data
        })
    }
    catch(err){
        console.log(err)
    }
})

//Search Job by Title
app.get('/seeker/jobs/:title',async(req,res)=>{
    let userJob = req.params.title
    try{
        let data = await jobModel.find({title:{$regex:userJob,$options:'i'}
        })

        if(data.length === 0){
            res.status(200).send({"message":"Job not found"})
        }
        else{
            res.status(200).send({
                "message":"Jobs found successfully",
                "jobs":data
            })
        }
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

//Update Job Seeker Profile using put 
app.put("/seeker/profile",middleware,async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOneAndUpdate({email:userCred.email},
            {
                name:userCred.name,
                education:userCred.education,
                skills:userCred.skills,
                experience:userCred.experience
            },
            {new:true}
        ).select("-password")
        if(data){
            res.send({
                "message":"Profile updated successfully",
                "profile":data
            })
        }
        else{
            res.send({"message":"User not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to update profile"})
    }
})

//Patch Job Seeker Profile using patch
app.patch("/seeker/profile",middleware,async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOneAndUpdate({email:userCred.email},
            {
                $set:{
                    name:userCred.name,
                    education:userCred.education,
                    skills:userCred.skills,
                    experience:userCred.experience
                }
            },
            {new:true, runValidators:true}
        ).select("-password")
        if(data){
            res.send({
                "message":"Profile updated successfully",
                "profile":data
            })
        }
        else{
            res.send({"message":"User not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to update profile"})
    }
})

// Apply for a job 
app.post("/seeker/apply/:jobId",middleware,upload.single("resume"),async(req,res)=>{
    let jobId = req.params.jobId;
    let userEmail = req.user;
    try{
        if(!req.file){
            return res.status(400).send({"message":"Please upload your resume in PDF format"});
        }
        let user = await userModel.findOne({email:userEmail});
        let job = await jobModel.findById(jobId);
        if(!user){
            res.send({"message":"User not found"});
        }
        else if(!job){
            res.send({"message":"Job not found"});
        }
        else{
            let existingApplication = await applicationModel.findOne({email:userEmail,jobId:jobId});
            if(existingApplication){
                res.send({"message":"You have already applied for this job"});
            }
            else{
                let data = await applicationModel.create({email:userEmail,jobId:jobId,resume:req.file.filename});
                res.status(201).send({"message":"Job application submitted successfully","application":data});
            }
        }
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Server failed to apply"
        });
    }
});

//View applications 
app.get("/seeker/applications/:email",middleware,async(req,res)=>{
    let userEmail = req.params.email;
    try{
        let data = await applicationModel.find({email:userEmail}).populate("jobId");
        res.status(200).send({"message":"Your applications","totalApplications":data.length,"applications":data});
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Server failed to load applications"});
    }
});

// Job Seeker Dashboard
app.get("/seeker/dashboard/:email",middleware,async(req,res)=>{
    let userEmail = req.params.email;
    try{
        let user = await userModel.findOne({email:userEmail}).select("-password");
        if(!user){
            return res.status(404).send({"message":"User not found"});
        }
        let jobs = await jobModel.find().sort({createdAt:-1}).limit(5);
        let applications = await applicationModel.find({email:userEmail});
        let totalJobs = await jobModel.countDocuments();
        let savedJobs = await savedJobModel.find({email:userEmail}).populate("jobId").sort({createdAt:-1}).limit(5);
        let totalSavedJobs = await savedJobModel.countDocuments({email:userEmail});
        res.status(200).send({
            "message":"Welcome to JobConnect Dashboard",
            "profile":user,
            "totalJobs":totalJobs,
            "recentJobs":jobs,
            "totalApplications":applications.length,
            "totalSavedJobs":totalSavedJobs,
            "savedJobs":savedJobs
        });
    }
    catch(err){
        console.log(err);

        res.status(500).send({
            "message":"Dashboard failed to load"
        });
    }
});


//to save a job (post)
app.post("/seeker/save-job/:jobId",middleware,async(req,res)=>{
    let jobId = req.params.jobId;
    let userEmail = req.body.email;
    try{
        let user = await userModel.findOne({email:userEmail});
        let job = await jobModel.findById(jobId);
        if(!user){
            return res.send({"message":"User not found"});
        }
        else if(!job){
            return res.send({"message":"Job not found"});
        }
        let existingJob = await savedJobModel.findOne({email:userEmail,jobId:jobId});
        if(existingJob){
            res.send({"message":"Job already saved"});
        }
        else{
            let data = await savedJobModel.create({email:userEmail,jobId:jobId});
            res.status(201).send({
                "message":"Job saved successfully",
                "savedJob":data
            });
        }
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Failed to save job"});
    }
});

//to get saved jobs
app.get("/seeker/saved-jobs/:email",middleware,async(req,res)=>{
    let userEmail = req.params.email;
    try{
        let data = await savedJobModel.find({email:userEmail}).populate("jobId");
        res.status(200).send({
            "message":"Your saved jobs",
            "totalSavedJobs":data.length,
            "savedJobs":data
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Failed to load saved jobs"});
    }
});

//delete saved job
app.delete("/seeker/saved-jobs/:id",middleware,async(req,res)=>{
    let savedId = req.params.id;
    try{
        let data = await savedJobModel.findByIdAndDelete(savedId);
        if(data){
            res.send({
                "message":"Saved job removed successfully"
            });
        }
        else{
            res.send({
                "message":"Saved job not found"
            });
        }
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Failed to remove saved job"});
    }
});


// Recruiter add new job
app.post("/recruiter/jobs",middleware,async(req,res)=>{
    let jobDetails = req.body;
    try{
        let data = await jobModel.create({
            title:jobDetails.title,
            company:jobDetails.company,
            location:jobDetails.location,
            description:jobDetails.description,
            salary:jobDetails.salary,
            jobType:jobDetails.jobType,
            skills:jobDetails.skills,
            recruiterEmail:req.user
        });
        res.status(201).send({"message":"Job added successfully","job":data});
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error adding job"
        });
    }
});

//to get recruiter added jobs
app.get("/recruiter/jobs",middleware,async(req,res)=>{
    try{
        let data = await jobModel.find({recruiterEmail:req.user});
        res.status(200).send({"message":"Recruiter jobs","totalJobs":data.length,"jobs":data});
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error fetching jobs"
        });
    }
});

//recruiter updates the job details
app.put("/recruiter/jobs/:id",middleware,async(req,res)=>{
    let jobId = req.params.id;
    let jobDetails = req.body;
    try{
        let data = await jobModel.findOneAndUpdate(
            {_id:jobId,recruiterEmail:req.user},
            {
                title:jobDetails.title,
                company:jobDetails.company,
                location:jobDetails.location,
                description:jobDetails.description,
                salary:jobDetails.salary,
                jobType:jobDetails.jobType,
                skills:jobDetails.skills
            },
            {new:true,runValidators:true}
        );
        if(!data){
            return res.status(404).send({
                "message":"Job not found"
            });
        }
        res.status(200).send({
            "message":"Job updated successfully",
            "job":data
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error updating job"
        });
    }
});

//recruiter updates particular details
app.patch("/recruiter/jobs/:id",middleware,async(req,res)=>{
    let jobId = req.params.id;
    let jobDetails = req.body;
    try{
        let data = await jobModel.findOneAndUpdate(
            {_id:jobId,recruiterEmail:req.user},
            {$set:jobDetails},
            {new:true,runValidators:true}
        );
        if(!data){
            return res.status(404).send({
                "message":"Job not found"
            });
        }
        res.status(200).send({
            "message":"Job updated successfully",
            "job":data
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error updating job"
        });
    }
});

//recruiter deletes the job
app.delete("/recruiter/jobs/:id",middleware,async(req,res)=>{
    let jobId = req.params.id;
    try{
        let data = await jobModel.findOneAndDelete({_id:jobId,recruiterEmail:req.user});
        if(!data){
            return res.status(404).send({"message":"Job not found"});
        }
        res.status(200).send({"message":"Job deleted successfully","job":data});
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error deleting job"
        });
    }
});

//view applicants for the particular job
app.get("/recruiter/applicants/:jobId",middleware,async(req,res)=>{
    let jobId = req.params.jobId;
    try{
        let job = await jobModel.findOne({ _id:jobId,recruiterEmail:req.user});
        if(!job){
            return res.status(404).send({"message":"Job not found"});
        }
        let data = await applicationModel.find({jobId:jobId});
        res.status(200).send({
            "message":"Applicants fetched successfully",
            "totalApplicants":data.length,
            "applicants":data
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error fetching applicants"
        });
    }
});

//recruiter updates the application application status
app.patch("/recruiter/application/:id/status",middleware,async(req,res)=>{
    let applicationId = req.params.id;
    let status = req.body.status;
    try{
        let application = await applicationModel.findById(applicationId);
        if(!application){
            return res.status(404).send({"message":"Application not found"});
        }
        let job = await jobModel.findOne({_id:application.jobId,recruiterEmail:req.user});
        if(!job){
            return res.status(403).send({"message":"You cannot update this application"});
        }
        if(!["Shortlisted","Rejected"].includes(status)){
            return res.status(400).send({"message":"Invalid application status"});
        }
        application.status = status;
        await application.save();
        res.status(200).send({
            "message":"Application status updated successfully",
            "application":application
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({
            "message":"Error updating application status"
        });
    }
});

//recruiter dashboard
app.get("/recruiter/dashboard",middleware,async(req,res)=>{
    try{
        let jobs = await jobModel.find({recruiterEmail:req.user});
        let jobIds = jobs.map(job => job._id);
        let applicants = await applicationModel.find({jobId:{$in:jobIds}});
        let shortlisted = applicants.filter(app => app.status == "Shortlisted");
        let rejected = applicants.filter(app => app.status == "Rejected");
        let pending = applicants.filter(app => app.status == "Applied");
        res.send({
            "totalJobs":jobs.length,
            "totalApplicants":applicants.length,
            "shortlisted":shortlisted.length,
            "rejected":rejected.length,
            "pending":pending.length
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Server error"});
    }
});

//recruiter profile
app.get("/recruiter/profile",middleware,async(req,res)=>{
    try{
        let data = await userModel.findOne({email:req.user}).select("-password");
        if(!data){
            return res.status(404).send({"message":"Recruiter not found"});
        }
        res.send({"profile":data});
    }
    catch(err){
        res.status(500).send({"message":"Server error"});
    }
});

//filter applicants by status
app.get("/recruiter/applicants/:jobId/:status",middleware,async(req,res)=>{
    let jobId = req.params.jobId;
    let status = req.params.status;
    try{
        let job = await jobModel.findOne({_id:jobId,recruiterEmail:req.user});
        if(!job){
            return res.status(404).send({"message":"Job not found"});
        }
        let data = await applicationModel.find({jobId:jobId,status:status});
        res.send({"totalApplicants":data.length,"applicants":data});
    }
    catch(err){
        res.status(500).send({"message":"Server error"});
    }
});

//recruiter views individual jobseeker's details
app.get("/recruiter/applicant/:id",middleware,async(req,res)=>{
    let applicationId = req.params.id;
    try{
        let application = await applicationModel.findById(applicationId);
        if(!application){
            return res.status(404).send({"message":"Application not found"});
        }
        let job = await jobModel.findOne({_id:application.jobId,recruiterEmail:req.user});
        if(!job){
            return res.status(403).send({"message":"You cannot view this applicant"});
        }
        let user = await userModel.findOne({email:application.email}).select("-password");
        res.send({
            "message":"Applicant details fetched successfully",
            "application":application,
            "applicant":user
        });
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Server error"});
    }
});


//connecting to database
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("Connected to Database")
})
.catch((err)=>{
    console.log(err)
})

//Assigning a port number
app.listen(process.env.port ,()=>{
    console.log('Server is running on port 3000')
})
