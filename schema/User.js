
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
    required:[true,"Education is required"]
},
skills:{
    type:[String],
    required:[true,"Skills are required"]
},
experience:{
    type:String,
    required:[true,"Experience is required"]
}

},{timestamps:true})

let userModel = mongoose.model("Users",userSchema);

module.exports = userModel;
