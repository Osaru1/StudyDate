import {DatabaseSync} from 'node:sqlite';
import {AsyncLocalStorage} from 'node:async_hooks';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const folder=new URL('./.data/',import.meta.url);fs.mkdirSync(folder,{recursive:true});
export const database=new DatabaseSync(fileURLToPath(new URL('./.data/studydate.sqlite',import.meta.url)));
database.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS _local_migrations(name TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS _local_accounts(id TEXT PRIMARY KEY,name TEXT UNIQUE NOT NULL); CREATE TABLE IF NOT EXISTS _local_sessions(token TEXT PRIMARY KEY,user TEXT NOT NULL);');
for(const file of fs.readdirSync(new URL('./migrations/',import.meta.url)).filter(x=>x.endsWith('.sql')).sort()){if(!database.prepare('SELECT 1 FROM _local_migrations WHERE name=?').get(file)){database.exec('BEGIN');try{database.exec(fs.readFileSync(new URL('./migrations/'+file,import.meta.url),'utf8'));database.prepare('INSERT INTO _local_migrations(name) VALUES(?)').run(file);database.exec('COMMIT');}catch(e){database.exec('ROLLBACK');throw e;}}}
const auth=new AsyncLocalStorage();export const getChatGPTUser=async()=>auth.getStore()||null;export const withUser=(user,fn)=>auth.run(user,fn);
function prepared(sql,args=[]){const stmt=database.prepare(sql);return {bind:(...values)=>prepared(sql,values),first:async()=>stmt.get(...args)||null,all:async()=>({results:stmt.all(...args)}),run:async()=>{const r=stmt.run(...args);return {success:true,meta:{changes:Number(r.changes)}};}};}
export const env={DB:{prepare:prepared,batch:async stmts=>{database.exec('BEGIN');try{const rows=[];for(const s of stmts)rows.push(await s.run());database.exec('COMMIT');return rows;}catch(e){database.exec('ROLLBACK');throw e;}}}};
