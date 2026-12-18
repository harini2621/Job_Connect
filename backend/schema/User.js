
const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required"],
        minlength:[3,"Atleast 3 characters is needed"]
    },
    email:{
        type:String,
        unique:true,
        required:[true,"Please enter the email id"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength:[8,"Min 8 char required"]
    },
    role:{
        type:String,
        required:[true,"Role field is mandatory"],
        enum:["Job Seeker","Recruiter"]
    },
    education:{
        type:String,
        required:function(){
            return this.role === "Job Seeker";
        }
    },
    skills:{
        type:[String],
        required:function(){
            return this.role === "Job Seeker";
        }
    },
    experience:{
        type:String,
        required:function(){
            return this.role === "Job Seeker";
        }
    }

},{timestamps:true})

let userModel = mongoose.model("Users",userSchema);

module.exports = userModel;
