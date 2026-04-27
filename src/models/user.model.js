import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    userName:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    name:{
        type:String,
        required:false,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    phone:{
        type:String,
        required:false
    },
    password:{
        type:String,
        required:true
    },
    bio:{
        type:String,
        default:""
    },
    avatar:{
        type:String,
        default:""
    }
},
{
    timestamps:true
});

const User = mongoose.model("User", userSchema);

export default User;