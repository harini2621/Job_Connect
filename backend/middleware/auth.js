const jwt = require('jsonwebtoken');

function middleware(req, res, next) {
    let auth = req.headers.authorization;
    if (!auth) {
        return res.status(401).send({ "message": "Unauthorized User" });
    } else {
        let token = auth.split(" ")[1];
        if (!token) {
            return res.status(401).send({ "message": "Unauthorized User" });
        } else {
            jwt.verify(token, process.env.secret_Key, (err, success) => {
                if (err) {
                    return res.status(401).send({ "message": "Invalid Token" });
                } else {
                    req.user = success.email;
                    req.role = success.role;
                    next();
                }
            });
        }
    }
}

module.exports = middleware;
