function seekerMiddleware(req, res, next) {
    if (req.role !== "Job Seeker") {
        return res.status(403).send({
            "message": "Access denied. Job Seeker only"
        });
    }
    next();
}

function recruiterMiddleware(req, res, next) {
    if (req.role !== "Recruiter") {
        return res.status(403).send({
            "message": "Access denied. Recruiter only"
        });
    }
    next();
}

module.exports = { seekerMiddleware, recruiterMiddleware };
