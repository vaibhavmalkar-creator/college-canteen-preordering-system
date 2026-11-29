import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import Food from "./src/models/Food.js";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI||"mongodb://127.0.0.1:27017/college_canteen");
const email="admin@canteen.com";
let admin=await User.findOne({email});
if(!admin)admin=await User.create({name:"Canteen Admin",email,password:await bcrypt.hash("Admin@123",10),role:"ADMIN"});
const samples=[
["Classic Vada Pav","Snacks",20,"Mumbai's favourite spicy potato patty in a soft pav.","https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=700&q=80"],
["Veg Cheese Sandwich","Snacks",55,"Toasted sandwich with fresh vegetables and cheese.","https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80"],
["Masala Dosa","Meals",65,"Crispy dosa served with chutney and sambar.","https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80"],
["Veg Fried Rice","Meals",80,"Wok-tossed rice with vegetables and mild spices.","https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80"],
["Cold Coffee","Drinks",45,"Chilled creamy coffee for your break.","https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80"],
["Masala Tea","Drinks",10,"Freshly brewed Indian tea with aromatic spices.","https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80"],
["Chocolate Brownie","Desserts",40,"Rich chocolate brownie, soft in the centre.","https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80"],
["Samosa (2 pcs)","Snacks",25,"Crispy pastry filled with spiced potato.","https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80"]
];
if(await Food.countDocuments()===0)await Food.insertMany(samples.map(([name,category,price,description,image])=>({name,category,price,description,image,available:true})));
console.log("Seed complete. Admin: admin@canteen.com / Admin@123");
await mongoose.disconnect();
