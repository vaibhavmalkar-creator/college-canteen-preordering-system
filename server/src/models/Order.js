import mongoose from "mongoose";
import { createModelProxy } from "../db/connect.js";
import { createLocalModel } from "../db/localStore.js";

const orderSchema = new mongoose.Schema({
  orderNumber:{type:String,unique:true,required:true},
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
  items:[{foodId:{type:mongoose.Schema.Types.ObjectId,ref:"Food"},name:String,price:Number,quantity:Number}],
  subtotalAmount:{type:Number},
  discountAmount:{type:Number,default:0},
  couponCode:{type:String,default:""},
  totalAmount:{type:Number,required:true},
  note:{type:String,default:""},
  pickupSlot:{type:String,default:"ASAP (10–15 mins)"},
  status:{type:String,enum:["PENDING","ACCEPTED","PREPARING","READY","COMPLETED","REJECTED","CANCELLED"],default:"PENDING"},
  rating:{type:Number,min:1,max:5},
  review:{type:String,default:""}
},{timestamps:true});

const localOrder = createLocalModel("orders", {
  unique: ["orderNumber"],
  refs: { user: "users" },
  fields: {
    orderNumber: { type: String, required: true },
    user: { required: true },
    subtotalAmount: { type: Number },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    totalAmount: { type: Number, required: true },
    note: { type: String, default: "" },
    pickupSlot: { type: String, default: "ASAP (10–15 mins)" },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, default: "" },
  },
});

export default createModelProxy(mongoose.model("Order",orderSchema), localOrder);
