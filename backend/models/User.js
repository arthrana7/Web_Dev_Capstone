import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
const schema = new mongoose.Schema({ name:{type:String,required:true,trim:true,maxLength:100}, email:{type:String,required:true,unique:true,lowercase:true,trim:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/}, phone:{type:String,required:true,trim:true}, password:{type:String,required:true,select:false,minLength:8}, role:{type:String,enum:['patient','doctor','admin'],required:true,default:'patient'}, isActive:{type:Boolean,default:true}, age:{type:Number,min:0,max:120}, gender:{type:String,enum:['','Male','Female','Other'],default:''}, bloodGroup:{type:String,enum:['','A+','A-','B+','B-','AB+','AB-','O+','O-'],default:''}, address:{type:String,trim:true,maxLength:250,default:''}, emergencyContact:{type:String,trim:true,maxLength:50,default:''} },{timestamps:true});
schema.pre('save',async function(){if(this.isModified('password')) this.password=await bcrypt.hash(this.password,12);});
schema.methods.comparePassword=function(candidate){return bcrypt.compare(candidate,this.password);};
schema.set('toJSON',{transform(_doc,ret){delete ret.password;return ret;}});
export default mongoose.model('User',schema);
