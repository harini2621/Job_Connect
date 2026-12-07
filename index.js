const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('./schema/User');
const jobModel = require('./schema/Job');

//creating a server
const app = express();
app.use(express.json());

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
                    jwt.sign(userCred.email,"JobConnect@2621",(err,token)=>{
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
app.get("/seeker/profile",async(req,res)=>{
    let email = req.query.email;
    try{
        let data = await userModel.findOne({email:email}).select("-password")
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


//connecting to database
mongoose.connect("mongodb://localhost:27017/JobConnect")
.then(()=>{
    console.log("Connected to Database")
})
.catch((err)=>{
    console.log(err)
})

//Assigning a port number
app.listen(3000,()=>{
    console.log('Server is running on port 3000')
})
