/* Chapter UI shared by the online browser edition. */
var LEARN_FILTER = {level:1,course:'',count:20}
var SIMPLE_LEVELS = [{key:0,name:'全部'},{key:1,name:'基础'},{key:2,name:'进阶'},{key:3,name:'挑战'}]
var PREVIEW_DONE = {}
function roundCount(n){return [10,20,50].indexOf(n)>=0?n:20}
function learnUnit(value){
  LEARN_FILTER.unit=CppLearning.studyUnit(LEARN_FILTER.course,value)
  if(!CppLearning.select(quiz.QUESTIONS,LEARN_FILTER).length)LEARN_FILTER.level=0
  render()
}
function learnChoose(field,value){
  if(field==='level'&&[0,1,2,3].indexOf(value)>=0)LEARN_FILTER.level=value
  if(field==='count')LEARN_FILTER.count=roundCount(value)
  render()
}
function learnCourse(value){
  if(!CppLearning.PRACTICE_COURSES.some(function(c){return c.key===value}))return
  LEARN_FILTER.course=value
  var resume=state.mode==='study'&&!cur.completed&&cur.studyCourse===value
  LEARN_FILTER.unit=resume?cur.studyUnit||'':''
  LEARN_FILTER.level=resume?cur.studyLevel:0
  if(resume)LEARN_FILTER.count=roundCount(cur.studyCount)
  render()
}
function homeStudy(){
  if(cur.list.length&&!cur.completed&&state.mode==='study'){state.page='practice';render();return}
  learnStart()
}
function practiceAgain(){
  if(state.mode==='directory'){moreChoices();return}
  if(state.mode==='wrong'||state.mode==='fav'){if(state.mode==='wrong'&&!MOCK_WRONG.length){go('home');return}state.tab=state.mode;reviewBatch();return}
  if(state.mode!=='study'){startPractice(state.mode,state.cat,cur.list.length);return}
  LEARN_FILTER.unit=cur.studyUnit||''
  LEARN_FILTER.level=cur.studyLevel;LEARN_FILTER.count=roundCount(cur.studyCount);LEARN_FILTER.course=cur.studyCourse||''
  cur.completed=true;learnStart()
}
function canContinueStudy(){return cur.list.length&&!cur.completed&&state.mode==='study'&&(cur.studyUnit||'')===(LEARN_FILTER.unit||'')&&cur.studyLevel===LEARN_FILTER.level&&(cur.studyCourse||'')===LEARN_FILTER.course&&roundCount(cur.studyCount)===roundCount(LEARN_FILTER.count)}
function learnStart(){
  if(canContinueStudy()){state.page='practice';render();return}
  var pool=CppLearning.select(quiz.QUESTIONS,LEARN_FILTER)
  // Preserve least-practised priority, with simpler lessons first on ties.
  if(LEARN_FILTER.course==='basics'){
    pool.sort(function(a,b){
      return a.level-b.level || Number(!/^base[0-9]+$/.test(a.id))-Number(!/^base[0-9]+$/.test(b.id))
    })
    // Each basics file contains two 20-question lessons. Alternate lessons
    // and snippet/concept pairs within one file before fetching the next.
    if(!LEARN_FILTER.unit){
      function introOrder(q){
        if(!/^base[0-9]+$/.test(q.id))return Infinity
        var n=Number(q.id.slice(4))-1,local=n%20
        var pair=[0,2,4,6,8,9,1,3,5,7][Math.floor(local/2)]
        return Math.floor(n/40)*40+pair*4+Math.floor(n%40/20)*2+n%2
      }
      pool.sort(function(a,b){return a.level-b.level||introOrder(a)-introOrder(b)})
    }
  }
  if(!LEARN_FILTER.unit && LEARN_FILTER.course!=='basics' && CppLearning.units(LEARN_FILTER.course).length){
    var general=[],code=[]
    pool.forEach(function(q){
      var isGeneral=CppLearning.unitOf(q.id,LEARN_FILTER.course)==='general'
      if(isGeneral)general.push(q)
      else code.push(q)
    })
    // Mix theory with concrete snippets, least-practised items still take precedence.
    code.sort(function(a,b){return a.level-b.level})
    pool=[]
    for(var i=0;i<general.length||2*i<code.length;i++){
      if(general[i])pool.push(general[i])
      if(code[2*i])pool.push(code[2*i])
      if(code[2*i+1])pool.push(code[2*i+1])
    }
  }
  pool=CppLearning.studyRound(pool,roundCount(LEARN_FILTER.count),PREVIEW_DONE)
  if(!pool.length){flash('暂时没有题目');return}
  if(typeof replaceRound==='function'&&!replaceRound())return
  state.mode='study';state.cat='';state.page='practice'
  cur.studyUnit=LEARN_FILTER.unit||''
  cur.studyCount=roundCount(LEARN_FILTER.count);cur.list=pool;cur.idx=0;cur.answers={};cur.resumed=false;cur.completed=false;cur.studyLevel=LEARN_FILTER.level;cur.studyCourse=LEARN_FILTER.course;cur.startedAt=Date.now();cur.finishedAt=0
  render()
}
