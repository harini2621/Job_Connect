const express = require('express');
const router = express.Router();
const middleware = require('../middleware/auth');
const { seekerMiddleware } = require('../middleware/roles');
const upload = require('../config/multer');
const {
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
} = require('../controllers/seekerController');

router.get('/profile/:email',       middleware, seekerMiddleware, getProfile);
router.get('/jobs',                                               getAllJobs);
router.get('/jobs/:title',                                        searchJobByTitle);
router.put('/profile',              middleware, seekerMiddleware, updateProfilePut);
router.patch('/profile',            middleware, seekerMiddleware, updateProfilePatch);
router.post('/apply/:jobId',        middleware, seekerMiddleware, upload.single('resume'), applyJob);
router.get('/applications/:email',  middleware, seekerMiddleware, getApplications);
router.delete('/applications/:id',  middleware, seekerMiddleware, withdrawApplication);
router.get('/dashboard/:email',     middleware, seekerMiddleware, getDashboard);
router.post('/save-job/:jobId',     middleware, seekerMiddleware, saveJob);
router.get('/saved-jobs/:email',    middleware, seekerMiddleware, getSavedJobs);
router.delete('/saved-jobs/:id',    middleware, seekerMiddleware, deleteSavedJob);
router.get('/recommendations',      middleware, seekerMiddleware, getRecommendedJobs);

module.exports = router;
