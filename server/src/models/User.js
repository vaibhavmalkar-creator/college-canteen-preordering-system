import mongoose from "mongoose";
import { createModelProxy } from "../db/connect.js";
import { createLocalModel } from "../db/localStore.js";

const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true},
  role:{type:String,enum:["STUDENT","ADMIN"],default:"STUDENT"}
},{timestamps:true});

const localUser = createLocalModel("users", {
  unique: ["email"],
  fields: {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["STUDENT", "ADMIN"], default: "STUDENT" },
  },
});

export default createModelProxy(mongoose.model("User",userSchema), localUser);
