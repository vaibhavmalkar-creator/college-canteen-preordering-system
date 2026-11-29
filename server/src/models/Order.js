import mongoose from "mongoose";
const orderSchema = new mongoose.Schema({
  orderNumber:{type:String,unique:true,required:true},
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
  items:[{foodId:{type:mongoose.Schema.Types.ObjectId,ref:"Food"},name:String,price:Number,quantity:Number}],
  totalAmount:{type:Number,required:true},
  note:{type:String,default:""},
  status:{type:String,enum:["PENDING","ACCEPTED","PREPARING","READY","COMPLETED","REJECTED","CANCELLED"],default:"PENDING"}
},{timestamps:true});
export default mongoose.model("Order",orderSchema);
