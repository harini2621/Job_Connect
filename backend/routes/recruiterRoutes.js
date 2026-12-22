const express = require('express');
const router = express.Router();
const middleware = require('../middleware/auth');
const { recruiterMiddleware } = require('../middleware/roles');
const {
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
    getApplicantById,
    getAllApplicants
} = require('../controllers/recruiterController');

router.post('/jobs',                        middleware, recruiterMiddleware, addJob);
router.get('/jobs',                         middleware, recruiterMiddleware, getJobs);
router.put('/jobs/:id',                     middleware, recruiterMiddleware, updateJobPut);
router.patch('/jobs/:id',                   middleware, recruiterMiddleware, updateJobPatch);
router.delete('/jobs/:id',                  middleware, recruiterMiddleware, deleteJob);
router.get('/all-applicants',               middleware, recruiterMiddleware, getAllApplicants);
router.get('/applicants/:jobId',            middleware, recruiterMiddleware, getApplicants);
router.patch('/application/:id/status',     middleware, recruiterMiddleware, updateApplicationStatus);
router.get('/dashboard',                    middleware, recruiterMiddleware, getDashboard);
router.get('/profile',                      middleware, recruiterMiddleware, getProfile);
router.patch('/profile',                    middleware, recruiterMiddleware, updateProfile);
router.get('/applicants/:jobId/:status',    middleware, recruiterMiddleware, getApplicantsByStatus);
router.get('/applicant/:id',                middleware, recruiterMiddleware, getApplicantById);

module.exports = router;
