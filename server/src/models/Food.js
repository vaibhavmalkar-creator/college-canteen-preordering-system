import mongoose from "mongoose";
import { createModelProxy } from "../db/connect.js";
import { createLocalModel } from "../db/localStore.js";

const foodSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  category:{type:String,enum:["Snacks","Meals","Drinks","Desserts"],required:true},
  price:{type:Number,required:true,min:1},
  description:{type:String,default:""},
  image:{type:String,default:""},
  available:{type:Boolean,default:true}
},{timestamps:true});

const localFood = createLocalModel("foods", {
  fields: {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ["Snacks", "Meals", "Drinks", "Desserts"], required: true },
    price: { type: Number, required: true, min: 1 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
  },
});

export default createModelProxy(mongoose.model("Food",foodSchema), localFood);
