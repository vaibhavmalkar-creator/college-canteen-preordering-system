import { Router } from "express";
import Food from "../models/Food.js";
import { protect,adminOnly } from "../middleware/auth.js";
const router=Router();
router.get("/",async(req,res)=>{
  const filter=req.query.all==="true"?{}:{available:true};
  res.json(await Food.find(filter).sort({category:1,name:1}));
});
router.post("/",protect,adminOnly,async(req,res)=>{
  try{const food=await Food.create(req.body);res.status(201).json(food);}
  catch(e){res.status(400).json({message:e.message||"Invalid food item"});}
});
router.put("/:id",protect,adminOnly,async(req,res)=>{
  try{const food=await Food.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!food)return res.status(404).json({message:"Food item not found"});res.json(food);}
  catch(e){res.status(400).json({message:e.message||"Update failed"});}
});
router.delete("/:id",protect,adminOnly,async(req,res)=>{
  const food=await Food.findByIdAndDelete(req.params.id);if(!food)return res.status(404).json({message:"Food item not found"});res.json({message:"Food item deleted"});
});
export default router;
