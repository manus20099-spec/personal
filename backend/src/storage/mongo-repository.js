import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {buildModels} from '../models/mongoose-models.js';
const clean = doc => doc ? JSON.parse(JSON.stringify(doc.toObject ? doc.toObject({versionKey:false}) : doc, (k,v)=>k==='_id'?undefined:v)) : null;
export class MongoRepository {
  async init() {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI when DB_DRIVER=mongo');
    let mongoose;
    try {mongoose = (await import('mongoose')).default;}
    catch {throw new Error('MongoDB mode requires npm install inside backend/');}
    await mongoose.connect(process.env.MONGODB_URI, {serverSelectionTimeoutMS:6000});
    this.mongoose = mongoose;
    this.models = buildModels(mongoose);
    const seed = JSON.parse(await readFile(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/seed.json'),'utf8'));
    if (!await this.models.Profile.exists({id:'main'})) await this.models.Profile.create(seed.profile);
    for (const p of seed.projects) await this.models.Project.updateOne({slug:p.slug},{$setOnInsert:p},{upsert:true});
    for (const e of seed.experiments) await this.models.Experiment.updateOne({slug:e.slug},{$setOnInsert:e},{upsert:true});
    return this;
  }
  async close() {await this.mongoose.disconnect();}
  async getProfile() {return clean(await this.models.Profile.findOne({id:'main'}));}
  async listProjects() {return (await this.models.Project.find().sort({index:1})).map(clean);}
  async getProject(slug) {return clean(await this.models.Project.findOne({slug}));}
  async listExperiments() {return (await this.models.Experiment.find()).map(clean);}
  async getExperiment(slug) {return clean(await this.models.Experiment.findOne({slug}));}
  async createMessage(data) {const m=await this.models.Contact.create({id:randomUUID(),...data});return {id:m.id,createdAt:m.createdAt};}
  async listMessages() {return (await this.models.Contact.find().sort({createdAt:-1})).map(clean);}
  async createBoard(data) {const board=await this.models.Board.create({...data,tasks:[]});return {id:board.id,name:board.name,tasks:[],createdAt:board.createdAt};}
  async getBoard(id) {return clean(await this.models.Board.findOne({id}));}
  async saveBoard(board) {
    const doc=await this.models.Board.findOneAndUpdate({id:board.id}, {$set:{name:board.name,tasks:board.tasks,updatedAt:new Date()}},{new:true,runValidators:true});
    return clean(doc);
  }
}
