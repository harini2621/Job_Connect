const mongoose = require('mongoose');

let jobSchema = mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    company:{
        type:String,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    salary:{
        type:String,
        required:true
    },
    jobType:{
        type:String,
        required:true
    },
    skills:{
        type:[String],
        required:true
    },
    recruiterEmail:{
        type:String,
        required:true
    }
},{timestamps:true})

let jobModel = mongoose.model("Jobs",jobSchema);

module.exports = jobModel;