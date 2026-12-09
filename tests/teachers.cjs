const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const rows=[Array(16).fill('')],folders=[];
const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),appendRow:r=>rows.push(r),getRange:(n,col,height,width)=>({setValues:values=>{assert.equal(values[0].length,width); rows[n-1]=values[0];}})};
const props={getProperty:k=>({DATA_SHEET_ID:'sheet',PICTURES_FOLDER_ID:'root'}[k])};
const ctx={PropertiesService:{getScriptProperties:()=>props},SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},FormApp:{ItemType:{FILE_UPLOAD:'upload'}},DriveApp:{getFolderById:()=>({getFoldersByName:name=>({hasNext:()=>false}),createFolder:name=>({name})}),getFileById:id=>({moveTo:folder=>folders.push([id,folder.name])})},console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('google-script/Code.gs','utf8'),ctx);
function response(id,answers){return {getId:()=>id,getTimestamp:()=>new Date('2026-12-09T00:00:00Z'),getItemResponses:()=>Object.entries(answers).map(([title,value])=>({getItem:()=>({getTitle:()=>title,getType:()=>title==='Upload your picture'?'upload':'text'}),getResponse:()=>value}))};}
const faculty=response('teacher-1',{'Full name':'Faculty','Contact number':'1234567890','Electronic signature':'Faculty','Are you willing to buy the picture?':'Yes','Upload your picture':['photo-1'],'Add caption to your image':'Family Christmas'});
ctx.saveTeacherSubmission({response:faculty});ctx.saveTeacherSubmission({response:faculty});
assert.equal(rows.length,2);assert.equal(rows[1][4],'Teachers');assert.equal(rows[1][15],'Teachers');assert.equal(rows[1][3],'');assert.equal(rows[1][14],'Family Christmas');assert.deepEqual(folders,[['photo-1','Teachers']]);
function action(name,input){return ctx.adminAction({action:name,id:'teacher-1',payload:JSON.stringify({...input,version:String(rows[1][11]||rows[1][1])})});}
action('updateRecord',{name:'Faculty updated',contact:'9999999999',signature:'Faculty',willing:'No',caption:'Loved ones',className:'Fake class',registration:'fake',audience:'Students'});
assert.equal(rows[1][4],'Teachers');assert.equal(rows[1][3],'');assert.equal(rows[1][15],'Teachers');assert.equal(rows[1][14],'Loved ones');assert.equal(folders.length,1);
action('reviewRecord',{status:'Approved'});assert.equal(rows[1][12],'Approved');assert.equal(rows[1][15],'Teachers');
action('archiveRecord',{archived:true});assert.equal(rows[1][10],true);assert.equal(rows[1][14],'Loved ones');
assert.throws(()=>ctx.adminAction({action:'reviewRecord',id:'teacher-1',payload:JSON.stringify({version:'stale',status:'Rejected'})}),/changed/);
ctx.saveSubmission({response:response('student-1',{'Full name':'Student','Registration number':'R1','Class':'2 bba b','Contact number':'1234567890','Electronic signature':'Student','Are you willing to buy the picture?':'Yes'})});
assert.equal(rows[2][4],'2 BBA B');assert.equal(rows[2][15],'Students');
assert.throws(()=>ctx.adminAction({action:'updateRecord',id:'student-1',payload:JSON.stringify({version:rows[2][1],name:'Student',contact:'1234567890',signature:'Student',willing:'Yes',audience:'Teachers'})}),/Invalid/);
console.log('Passed: teacher routing, duplicate prevention, trusted audience, teacher edits, reviews, archive preservation, stale edit protection, and student class routing.');
