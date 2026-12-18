const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../schema/User');

const register = (req, res) => {
    let userCred = req.body;
    try {
        bcrypt.hash(userCred.password, 10, async (err, hpass) => {
            if (err) return res.status(500).send({ message: 'Error hashing password' });
            userCred.password = hpass;
            try {
                await userModel.create(userCred);
                res.status(201).send({ message: 'User registered successfully' });
            } catch (dbErr) {
                if (dbErr.code === 11000)
                    return res.status(409).send({ message: 'Email already registered' });
                res.status(500).send({ message: 'Error registering user' });
            }
        })
    } catch (err) {
        res.status(500).send({ message: 'Server error' });
    }
}

const login = async (req, res) => {
    let userCred = req.body;
    try {
        let data = await userModel.findOne({ email: userCred.email })
        if (!data) {
            return res.status(404).send({ message: 'User not found' })
        }
        bcrypt.compare(userCred.password, data.password, (err, success) => {
            if (err) return res.status(500).send({ message: 'Server error' });
            if (success) {
                jwt.sign({ email: data.email, role: data.role }, process.env.secret_Key, (err, token) => {
                    if (err || !token) return res.status(500).send({ message: 'Token generation failed' });
                    res.send({ message: 'Login successful', Token: token, role: data.role, name: data.name })
                })
            } else {
                res.status(401).send({ message: 'Incorrect password' })
            }
        })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: 'Server error' })
    }
}

module.exports = { register, login };
