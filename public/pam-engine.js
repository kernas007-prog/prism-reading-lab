/* PAM state is additive: old student records remain valid. */
const PamEngine=(()=>{
const C=typeof module!=='undefined'?require('./pam-content.js'):PAM;
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const fresh=()=>({guided:{},matches:{},practice:{},final:{},statement:{}});
const get=s=>s.pam||fresh();
const fail=msg=>{throw Object.assign(new Error(msg),{status:400});};
const complete=a=>a.every(n=>n>=0);
const elapsed=(x,now)=>Math.max(0,Math.floor((now-x.startedAt-(x.pausedMs||0)-(x.pausedAt?now-x.pausedAt:0))/1000));
const duration=x=>(x.minutes+(x.extension||0))*60000;
const finalQuestions=C.final.flatMap(x=>x.questions);
const statementQuestions=C.statementFinal.flatMap(x=>x.questions);
const unitTotal=C.guided.length+C.matches.length+C.practice.length+2;
function finish(x,questions,now){if(x.submittedAt)return;x.correct=questions.map((q,j)=>q.answer===x.answers[j]);x.score=x.correct.filter(Boolean).length;x.submittedAt=now;x.elapsed=elapsed(x,now);}
function action(s,b,config={},now=Date.now()){
 const p=s.pam??=fresh();p.guided??={};p.matches??={};p.practice??={};p.final??={};p.statement??={};const i=b.index,j=b.question;
 switch(b.action){
 case'pamGuide':{if(!valid(i,C.guided.length)||!valid(j,10)||!valid(b.choice,4))fail('Invalid guided response');const x=p.guided[i]??={answers:{}};x.answers[j]??=b.choice;x.done=Object.keys(x.answers).length===10;break;}
 case'pamMatchDraft':case'pamMatch':{if(!valid(i,C.matches.length)||!Array.isArray(b.value)||b.value.length!==4||!b.value.every(n=>valid(n,4)||n===-1))fail('Invalid matching response');const x=p.matches[i]??={};if(x.submittedAt)break;x.draft=b.value.slice();if(b.action==='pamMatch'){if(!complete(x.draft)||new Set(x.draft).size!==4)fail('Use every matching option once');x.correct=x.draft.map((n,j)=>n===j);x.score=x.correct.filter(Boolean).length;x.submittedAt=now;}break;}
 case'pamStart':{if(!valid(i,10))fail('Invalid PAM paragraph');p.practice[i]??={answers:Array(6).fill(-1),startedAt:now,minutes:config.pamMinutes||12,extension:0};break;}
 case'pamAnswer':{if(!valid(i,10)||!valid(j,6)||!valid(b.choice,4))fail('Invalid PAM response');const x=p.practice[i];if(!x||x.submittedAt)fail('Activity is not editable');x.answers[j]=b.choice;break;}
 case'pamSubmit':{if(!valid(i,10))fail('Invalid PAM paragraph');const x=p.practice[i];if(!x)fail('Start the paragraph first');if(x.submittedAt)break;if(!complete(x.answers))fail('Complete all six fields first');finish(x,C.practice[i].questions,now);break;}
 case'pamFinalStart':{if(!p.final.startedAt)p.final={answers:Array(30).fill(-1),startedAt:now,minutes:config.pamFinalMinutes||45};break;}
 case'pamFinalAnswer':{const x=p.final;if(!x.startedAt||x.submittedAt)fail('Assessment is not editable');if(elapsed(x,now)*1000>=duration(x)){finish(x,finalQuestions,now);break;}if(!valid(j,30)||!valid(b.choice,4))fail('Invalid assessment response');x.answers[j]=b.choice;break;}
 case'pamFinalSubmit':{const x=p.final;if(!x.startedAt)fail('Start assessment first');if(x.submittedAt)break;if(elapsed(x,now)*1000<duration(x)&&!complete(x.answers))fail('Complete all 30 questions first');finish(x,finalQuestions,now);break;}
 case'pamStatementStart':{if(!p.statement.startedAt)p.statement={answers:Array(statementQuestions.length).fill(-1),startedAt:now,minutes:18};break;}
 case'pamStatementAnswer':{const x=p.statement;if(!x.startedAt||x.submittedAt)fail('Assessment is not editable');if(elapsed(x,now)*1000>=duration(x)){finish(x,statementQuestions,now);break;}if(!valid(j,statementQuestions.length)||!valid(b.choice,4))fail('Invalid statement response');x.answers[j]=b.choice;break;}
 case'pamStatementSubmit':{const x=p.statement;if(!x.startedAt)fail('Start assessment first');if(x.submittedAt)break;if(elapsed(x,now)*1000<duration(x)&&!complete(x.answers))fail('Complete all 12 questions first');finish(x,statementQuestions,now);break;}
 default:fail('Unknown PAM action');}
 s.lastActivity=now;return s;
}
function summary(s){const p=get(s),g=Object.entries(p.guided||{}),m=Object.values(p.matches||{}).filter(x=>x.submittedAt),pr=Object.values(p.practice||{}).filter(x=>x.submittedAt),f=p.final?.submittedAt?p.final:null,sf=p.statement?.submittedAt?p.statement:null;const guidedAnswered=g.reduce((a,[,x])=>a+Object.keys(x.answers||{}).length,0);const guidedCorrect=g.reduce((a,[i,x])=>a+Object.entries(x.answers||{}).filter(([j,v])=>C.guided[i]?.[Math.floor(j/2)]?.questions[j%2]?.answer===v).length,0);const completed=g.filter(([,x])=>x.done).length+m.length+pr.length+Number(!!f)+Number(!!sf);const correct=pr.reduce((a,x)=>a+x.score,0)+(f?.score||0)+(sf?.score||0),total=pr.length*6+(f?30:0)+(sf?statementQuestions.length:0);return{guided:g.filter(([,x])=>x.done).length,guidedAnswered,guidedCorrect,matched:m.length,practice:pr.length,practiceCorrect:pr.reduce((a,x)=>a+x.score,0),final:f?.score??null,statement:sf?.score??null,correct,total,completed,progress:Math.round(completed/unitTotal*100),rankScore:Math.round((.7*(total?correct/total:0)+.3*completed/unitTotal)*1000)/10,competencies:C.names.map((name,i)=>i===6?({name,correct:sf?.score||0,total:sf?statementQuestions.length:0}):({name,correct:pr.filter(x=>x.correct?.[i]).length+(f?f.correct.filter((v,j)=>j%6===i&&v).length:0),total:pr.length+(f?5:0)}))};}
return{fresh,get,action,summary,duration,elapsed,unitTotal};})();
if(typeof module!=='undefined')module.exports=PamEngine;
