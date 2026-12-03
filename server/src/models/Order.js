import mongoose from "mongoose";
import { createModelProxy } from "../db/connect.js";
import { createLocalModel } from "../db/localStore.js";

const orderSchema = new mongoose.Schema({
  orderNumber:{type:String,unique:true,required:true},
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
  items:[{foodId:{type:mongoose.Schema.Types.ObjectId,ref:"Food"},name:String,price:Number,quantity:Number}],
  totalAmount:{type:Number,required:true},
  note:{type:String,default:""},
  status:{type:String,enum:["PENDING","ACCEPTED","PREPARING","READY","COMPLETED","REJECTED","CANCELLED"],default:"PENDING"}
},{timestamps:true});

const localOrder = createLocalModel("orders", {
  unique: ["orderNumber"],
  refs: { user: "users" },
  fields: {
    orderNumber: { type: String, required: true },
    user: { required: true },
    totalAmount: { type: Number, required: true },
    note: { type: String, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
  },
});

export default createModelProxy(mongoose.model("Order",orderSchema), localOrder);
