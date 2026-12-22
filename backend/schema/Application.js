const mongoose = require('mongoose');
let applicationSchema = mongoose.Schema({
    email:{
        type:String,
        required:[true,"Email is required"]
    },
    jobId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Jobs",
        required:[true,"Job id is required"]
    },
    resume:{
        type:String,
        required:[true,"Resume is required"]
    },
    status:{
        type:String,
        default:"Applied"
    },
    resumeSkills:{
        type:[String],
        default:[]
    }
},{timestamps:true})
let applicationModel = mongoose.model("Applications",applicationSchema);
module.exports = applicationModel;
