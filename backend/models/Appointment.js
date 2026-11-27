import mongoose from 'mongoose';
const schema=new mongoose.Schema({patient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},doctor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},appointmentDate:{type:Date,required:true},startTime:{type:String,required:true},endTime:{type:String,required:true},reason:{type:String,trim:true,maxLength:500,default:''},status:{type:String,enum:['booked','completed','cancelled'],default:'booked',required:true},rescheduledFrom:{type:mongoose.Schema.Types.ObjectId,ref:'Appointment',default:null}},{timestamps:true});
schema.index({doctor:1,appointmentDate:1,startTime:1},{unique:true,partialFilterExpression:{status:'booked'}});
schema.index({patient:1,appointmentDate:-1});
export default mongoose.model('Appointment',schema);
