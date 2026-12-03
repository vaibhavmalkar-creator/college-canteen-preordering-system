import mongoose from "mongoose";
import { createModelProxy } from "../db/connect.js";
import { createLocalModel } from "../db/localStore.js";

const foodSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  category:{type:String,enum:["Snacks","Meals","Drinks","Desserts","Combos"],required:true},
  price:{type:Number,required:true,min:1},
  description:{type:String,default:""},
  image:{type:String,default:""},
  available:{type:Boolean,default:true},
  prepTime:{type:Number,default:8,min:1},
  tags:{type:[String],default:[]},
  isVeg:{type:Boolean,default:true},
  spiceLevel:{type:String,default:"Mild"},
  calories:{type:Number,default:250,min:0}
},{timestamps:true});

const localFood = createLocalModel("foods", {
  fields: {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ["Snacks", "Meals", "Drinks", "Desserts", "Combos"], required: true },
    price: { type: Number, required: true, min: 1 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
    prepTime: { type: Number, default: 8, min: 1 },
    tags: { type: Array, default: [] },
    isVeg: { type: Boolean, default: true },
    spiceLevel: { type: String, default: "Mild" },
    calories: { type: Number, default: 250, min: 0 },
  },
});

export default createModelProxy(mongoose.model("Food",foodSchema), localFood);
