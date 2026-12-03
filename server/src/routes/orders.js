import { Router } from "express";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { protect,adminOnly } from "../middleware/auth.js";
const router=Router();
router.post("/",protect,async(req,res)=>{
  try{
    const requested=req.body.items;
    if(!Array.isArray(requested)||!requested.length)return res.status(400).json({message:"Your cart is empty"});
    const items=[];let totalAmount=0;
    for(const entry of requested){
      const quantity=Number(entry.quantity);
      if(!Number.isInteger(quantity)||quantity<1||quantity>30)return res.status(400).json({message:"Invalid item quantity"});
      const food=await Food.findById(entry.foodId);
      if(!food||!food.available)return res.status(400).json({message:`${food?.name||"A selected item"} is unavailable`});
      items.push({foodId:food._id,name:food.name,price:food.price,quantity});
      totalAmount+=food.price*quantity;
    }
    const orderNumber=`C${Date.now().toString().slice(-6)}`;
    const order=await Order.create({orderNumber,user:req.user._id,items,totalAmount,note:String(req.body.note||"").slice(0,300)});
    res.status(201).json({order});
  }catch(e){res.status(500).json({message:"Could not place order"});}
});
router.get("/mine",protect,async(req,res)=>{
  const orders=await Order.find({user:req.user._id}).sort({createdAt:-1});
  const active=await Order.find({status:{$in:["PENDING","ACCEPTED","PREPARING","READY"]}}).sort({createdAt:1}).select("_id");
  res.json(orders.map(o=>({...o.toObject(),queueAhead:Math.max(0,active.findIndex(x=>String(x._id)===String(o._id)))})));
});
router.patch("/:id/cancel",protect,async(req,res)=>{
  const order=await Order.findOne({_id:req.params.id,user:req.user._id});
  if(!order)return res.status(404).json({message:"Order not found"});
  if(order.status!=="PENDING")return res.status(400).json({message:"Only pending orders can be cancelled"});
  order.status="CANCELLED";await order.save();res.json(order);
});
router.get("/",protect,adminOnly,async(_req,res)=>{
  const orders=await Order.find().populate("user","name email").sort({createdAt:-1}).limit(100);res.json(orders);
});
router.patch("/:id/status",protect,adminOnly,async(req,res)=>{
  const allowed={PENDING:["ACCEPTED","REJECTED"],ACCEPTED:["PREPARING"],PREPARING:["READY"],READY:["COMPLETED"]};
  const order=await Order.findById(req.params.id);if(!order)return res.status(404).json({message:"Order not found"});
  if(!allowed[order.status]?.includes(req.body.status))return res.status(400).json({message:"Invalid order status transition"});
  order.status=req.body.status;await order.save();res.json(order);
});
router.get("/stats/summary",protect,adminOnly,async(_req,res)=>{
  const start=new Date();start.setHours(0,0,0,0);
  const today=await Order.find({createdAt:{$gte:start}});
  res.json({
    todayOrders:today.length,
    completed:today.filter(o=>o.status==="COMPLETED").length,
    todaySales:today.filter(o=>o.status==="COMPLETED").reduce((s,o)=>s+o.totalAmount,0)
  });
});
export default router;
