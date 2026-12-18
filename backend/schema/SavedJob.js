const mongoose = require('mongoose');
let savedJobSchema = mongoose.Schema({
    email:{
        type:String,
        required:true
    },
    jobId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Jobs",
        required:true
    }
},{timestamps:true})
let savedJobModel = mongoose.model("SavedJobs",savedJobSchema);
module.exports = savedJobModel;