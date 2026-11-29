import mongoose from "mongoose";
const foodSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  category:{type:String,enum:["Snacks","Meals","Drinks","Desserts"],required:true},
  price:{type:Number,required:true,min:1},
  description:{type:String,default:""},
  image:{type:String,default:""},
  available:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model("Food",foodSchema);
