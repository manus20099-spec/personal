// Mongoose schemas are loaded only when DB_DRIVER=mongo and npm dependencies are installed.
export function buildModels(mongoose) {
  const {Schema} = mongoose;
  const mediaSchema = new Schema({id:{type:String,required:true},type:{type:String,enum:['image','video'],required:true},url:{type:String,required:true},alt:{type:String,default:''}}, {_id:false});
  const presetSchema = new Schema({id:{type:String,required:true},name:{type:String,required:true},settings:{type:Schema.Types.Mixed,default:{}}}, {_id:false});
  const taskSchema = new Schema({id:{type:String,required:true},title:{type:String,required:true,maxlength:100},description:{type:String,default:'',maxlength:500},status:{type:String,enum:['ideas','progress','done'],default:'ideas'},priority:{type:String,enum:['low','medium','high'],default:'medium'},createdAt:{type:Date,default:Date.now},updatedAt:{type:Date,default:Date.now}}, {_id:false});
  const profileSchema = new Schema({id:{type:String,unique:true,required:true},displayName:String,role:String,tagline:String,introduction:String,location:String,github:String,email:String,skills:[String]});
  const projectSchema = new Schema({slug:{type:String,unique:true,required:true},title:String,index:String,category:String,summary:String,description:String,technologies:[String],route:String,status:{type:String,enum:['live','building']},accent:String,media:[mediaSchema],highlights:[String]});
  const experimentSchema = new Schema({slug:{type:String,unique:true,required:true},name:String,description:String,route:String,type:String,presets:[presetSchema]});
  const contactSchema = new Schema({id:{type:String,unique:true,required:true},name:{type:String,required:true},email:{type:String,required:true},message:{type:String,required:true},createdAt:{type:Date,default:Date.now},status:{type:String,enum:['new','read'],default:'new'}});
  const boardSchema = new Schema({id:{type:String,unique:true,required:true},name:{type:String,required:true},tokenHash:{type:String,required:true},tasks:[taskSchema],createdAt:{type:Date,default:Date.now},updatedAt:{type:Date,default:Date.now}});
  const make = (name, schema) => mongoose.models[name] || mongoose.model(name,schema);
  return {
    Profile:make('WorkshopProfile',profileSchema), Project:make('WorkshopProject',projectSchema), Experiment:make('WorkshopExperiment',experimentSchema), Contact:make('WorkshopContact',contactSchema), Board:make('WorkshopBoard',boardSchema)
  };
}
