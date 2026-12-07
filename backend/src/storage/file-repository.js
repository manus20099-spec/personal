import {promises as fs} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.resolve(currentDir, '../../data/seed.json');
const defaultFile = path.resolve(currentDir, '../../data/store.json');
const clone = value => structuredClone(value);
export class FileRepository {
  constructor(filePath = process.env.STORE_FILE || defaultFile) {
    this.filePath = filePath;
    this.queue = Promise.resolve();
    this.state = null;
  }
  async init() {
    await fs.mkdir(path.dirname(this.filePath), {recursive:true});
    try {this.state = JSON.parse(await fs.readFile(this.filePath, 'utf8'));}
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      this.state = JSON.parse(await fs.readFile(seedFile, 'utf8'));
      await this.#write();
    }
    return this;
  }
  async #write() {
    const tmp = this.filePath + '.' + randomUUID() + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(this.state, null, 2));
    await fs.rename(tmp, this.filePath);
  }
  async #mutate(fn) {
    const work = this.queue.then(async () => {
      const updated = fn();
      await this.#write();
      return clone(updated);
    });
    this.queue = work.then(() => {}, () => {});
    return work;
  }
  async getProfile() {return clone(this.state.profile);}
  async listProjects() {return clone(this.state.projects);}
  async getProject(slug) {return clone(this.state.projects.find(x => x.slug === slug) || null);}
  async listExperiments() {return clone(this.state.experiments);}
  async getExperiment(slug) {return clone(this.state.experiments.find(x => x.slug === slug) || null);}
  async createMessage(data) {return this.#mutate(() => { const value={...data,id:randomUUID(),createdAt:new Date().toISOString(),status:'new'}; this.state.messages.push(value); return {id:value.id,createdAt:value.createdAt}; });}
  async listMessages() {return clone(this.state.messages);}
  async createBoard(data) {return this.#mutate(() => { const value={...data,tasks:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}; this.state.boards.push(value); return {id:value.id,name:value.name,tasks:value.tasks,createdAt:value.createdAt}; });}
  async getBoard(id) {return clone(this.state.boards.find(x => x.id === id) || null);}
  async saveBoard(board) {return this.#mutate(() => {const i=this.state.boards.findIndex(x=>x.id===board.id); if(i<0) return null; this.state.boards[i]={...board,updatedAt:new Date().toISOString()}; return this.state.boards[i];});}
}
