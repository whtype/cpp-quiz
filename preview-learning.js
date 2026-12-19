/* Chapter UI shared by the online browser edition. */
var LEARN_FILTER = {level:1,course:'',count:20}
var SIMPLE_LEVELS = [
  {key:1,name:'基础',desc:'语法、指针、类和常用容器，从这里开始。'},
  {key:2,name:'进阶',desc:'基础熟悉后，再练原理、代码分析与常见易错点。'},
  {key:0,name:'全部难度',desc:'混合所有难度，适合复习和查漏补缺。'}
]
var PREVIEW_DONE = {}
function learnChoose(field,value){if(field==='level'&&[0,1,2].indexOf(value)>=0)LEARN_FILTER.level=value;render()}
function learnCourse(value){
  if(!CppLearning.COURSES.some(function(c){return c.key===value}))return
  LEARN_FILTER.course=value;LEARN_FILTER.level=0;render()
}
function homeStudy(){
  if(cur.list.length&&!cur.completed&&state.mode==='study'){state.page='practice';render();return}
  learnStart()
}
function practiceAgain(){
  if(state.mode!=='study'){startPractice(state.mode,state.cat,cur.list.length);return}
  LEARN_FILTER.level=cur.studyLevel;LEARN_FILTER.course=cur.studyCourse||''
  cur.completed=true;learnStart()
}
function canContinueStudy(){return cur.list.length&&!cur.completed&&state.mode==='study'&&cur.studyLevel===LEARN_FILTER.level&&(cur.studyCourse||'')===LEARN_FILTER.course}
function learnStart(){
  if(canContinueStudy()){state.page='practice';render();return}
  var pool=CppLearning.select(quiz.QUESTIONS,LEARN_FILTER)
  pool=pool.filter(function(q){return !PREVIEW_DONE[q.id]}).concat(pool.filter(function(q){return PREVIEW_DONE[q.id]}))
  if(!pool.length){flash('暂时没有题目');return}
  state.mode='study';state.cat='';state.page='practice'
  cur.list=pool.slice(0,20);cur.idx=0;cur.answers={};cur.resumed=false;cur.completed=false;cur.studyLevel=LEARN_FILTER.level;cur.studyCourse=LEARN_FILTER.course;cur.startedAt=Date.now();cur.finishedAt=0
  render()
}
