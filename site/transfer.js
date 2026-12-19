/* Portable multiple-choice progress. Rebuild known fields instead of writing
   arbitrary keys from a file or accepting HTML, question text or drafts. */
var QuizTransfer=(function(){
  var format='cpp-quiz/1',statsKey='cpp_quiz_stats_v1',roundKey='cpp_quiz_progress_v1'
  var keys=[statsKey,roundKey,'cpp_quiz_session_v1','profile','choicesToday']
  var undoKey='transferUndo',changeKey='transferVersion'
  function check(ok){if(!ok)throw Error('进度文件不完整或与当前题库不兼容。')}
  function count(n){return Number.isSafeInteger(n)&&n>=0&&n<=100000000}
  function slots(list){
    check(Array.isArray(list)&&list.length<=8&&list.every(function(i){return Number.isInteger(i)&&i>=0&&i<8}))
    return list.slice()
  }
  function ids(list,bank){
    check(Array.isArray(list)&&list.length<=bank.size&&new Set(list).size===list.length&&list.every(function(id){return bank.has(id)}))
    return list.slice()
  }
  function catalog(){return new Set(QuizLoader.index.map(function(q){return q.id}))}
  function readRound(p,bank){
    if(p===null)return null
    check(p&&p.choiceVersion===1&&['directory','study','retry','random','seq','exam','fav','wrong'].includes(p.mode))
    var list=ids(p.list,bank),answers={}
    check(count(p.idx)&&p.idx<list.length&&p.answers&&Number.isSafeInteger(p.startedAt)&&p.startedAt>0)
    check([0,1,2,3].includes(p.level)&&count(p.count))
    check(typeof p.course==='string'&&(!p.course||courseExists(p.course)))
    list.forEach(function(id){
      var a=p.answers[id]
      if(!a)return
      check(typeof a.answered==='boolean')
      answers[id]={picked:slots(a.picked),answered:a.answered,right:a.right===true,recorded:a.answered&&p.mode!=='exam'}
    })
    // Never include a private search query or arbitrary filter values.
    var directory
    if(p.directory){
      var filters=Object.assign({},filtersDefault),f=p.directory.filters||{}
      ;['course','unit','kind','status','level'].forEach(function(k){
        if(typeof f[k]==='string'&&/^[a-z0-9_-]{1,40}$/i.test(f[k]))filters[k]=f[k]
      })
      directory={filters:filters,random:p.directory.random===true}
    }
    return {choiceVersion:1,list:list,idx:p.idx,answers:answers,mode:p.mode,startedAt:p.startedAt,
      count:p.count,level:p.level,course:p.course||'',unit:CppLearning.studyUnit(p.course,p.unit)||'',
      cat:['syntax','interview','algo','modern'].includes(p.cat)?p.cat:'',directory:directory,completed:false}
  }
  function snapshot(prefix){
    var bank=catalog(),known=function(id){return bank.has(id)}
    function read(k){return JSON.parse(localStorage.getItem(prefix+k)||'null')}
    var s=read(statsKey)||{},pref=read('profile')||{},day=read('choicesToday'),p=read(roundKey)
    var rows=Object.keys(s.records||{}).filter(known).map(function(id){
      var r=s.records[id]
      return [id,r.t,r.c,r.last,r.wrongPick||[]]
    })
    var data={format:format,at:Date.now(),name:typeof pref.name==='string'?pref.name.slice(0,16):'',
      goal:profileGoals.includes(pref.goal)?pref.goal:20,day:new Date().toDateString(),
      today:day&&day.date===new Date().toDateString()?day.count:0,
      records:rows,wrong:(s.wrong||[]).filter(known),fav:(s.fav||[]).filter(known),
      round:p&&p.list.every(known)?readRound(p,bank):null}
    decode(data)
    return data
  }
  function decode(d){
    check(d&&d.format===format&&Number.isSafeInteger(d.at)&&d.at>0&&d.at<8640000000000000)
    check(typeof d.name==='string'&&d.name.length<=16&&profileGoals.includes(d.goal)&&count(d.today)&&typeof d.day==='string')
    var bank=catalog(),s={records:{},wrongCount:{},answered:0,correct:0,history:[],wrong:ids(d.wrong,bank),fav:ids(d.fav,bank)}
    check(Array.isArray(d.records)&&d.records.length<=bank.size)
    d.records.forEach(function(row){
      check(Array.isArray(row)&&bank.has(row[0])&&!s.records[row[0]])
      var id=row[0],t=row[1],c=row[2],last=row[3],pick=slots(row[4])
      check(count(t)&&t>0&&count(c)&&c<=t&&(last===0||last===1))
      var r=s.records[id]={t:t,c:c,last:last}
      if(pick.length)r.wrongPick=pick
      if(t>c)s.wrongCount[id]=t-c
      s.answered+=t;s.correct+=c
    })
    check(s.wrong.every(function(id){return s.wrongCount[id]>0}))
    return [s,readRound(d.round,bank),null,{name:d.name,goal:d.goal},{date:new Date().toDateString(),count:d.day===new Date().toDateString()?d.today:0}]
  }
  function restore(data){
    var bank=catalog(),values=decode(data),current=WebStore.getProgress()
    if(current&&current.list.some(function(id){return !bank.has(id)}))throw Error('请先结束含自定义题目的练习。')
    // Keep the imported question bank and its associated statistics on this device.
    var before=WebStore.getStats(),next=values[0]
    Object.keys(before.records).forEach(function(id){
      if(bank.has(id))return
      var r=before.records[id]
      next.records[id]=r;next.answered+=r.t;next.correct+=r.c
      if(before.wrongCount[id])next.wrongCount[id]=before.wrongCount[id]
    })
    ;['wrong','fav'].forEach(function(k){next[k]=next[k].concat(before[k].filter(function(id){return !bank.has(id)}))})
    next.history=before.history
    commit(values.map(function(v){return v===null?null:JSON.stringify(v)}))
  }
  function commit(values){
    var prefix=webPrefix
    var previous=keys.map(function(k){return localStorage.getItem(prefix+k)})
    function write(list){
      keys.forEach(function(k,i){
        if(list[i]===null)localStorage.removeItem(prefix+k)
        else localStorage.setItem(prefix+k,list[i])
      })
    }
    try{
      localStorage.setItem(prefix+undoKey,JSON.stringify(previous))
      write(values)
      localStorage.setItem(prefix+changeKey,String(Date.now()))
    }catch(e){
      write(previous)
      throw Error('本机存储空间不足，未能恢复。')
    }
    reloadProgress()
  }
  function reloadProgress(){
    window.removeEventListener('pagehide',webSync)
    history.replaceState(null,'',location.pathname+location.search+'#home')
    location.reload()
  }
  window.addEventListener('storage',function(e){
    if(e.key===webPrefix+changeKey&&e.newValue)reloadProgress()
  })
  function undo(){
    var values=wx.getStorageSync(undoKey)
    check(Array.isArray(values)&&values.length===keys.length)
    if(confirm('恢复上一次替换前的本机记录？当前进度将被替换。'))commit(values)
  }
  function preview(data){
    var s=decode(data)[0],local=snapshot(webPrefix)
    var note='备份时间 '+new Date(data.at).toLocaleString()+'\n备份中已练 '+data.records.length+' 题，错题 '+s.wrong.length+'，收藏 '+s.fav.length+'。'
    if(data.round)note+='\n可从第 '+(data.round.idx+1)+' / '+data.round.list.length+' 题续做。'
    if(confirm(note+'\n本机已练 '+local.records.length+' 题。恢复将替换本机选择题记录、昵称和目标，可在个人中心撤销一次。继续吗？'))restore(data)
  }
  function download(){
    var data=snapshot(webPrefix),link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    link.download='cpp-quiz-'+new Date().toISOString().slice(0,10)+'.json'
    link.click()
    setTimeout(function(){URL.revokeObjectURL(link.href)},30000)
  }
  async function importFile(input,ensureActive){
    var file=input.files[0]
    input.value=''
    if(!file)return
    check(file.size<=1048576)
    var text=await file.text()
    ensureActive()
    preview(JSON.parse(text))
  }
  return {snapshot:snapshot,decode:decode,restore:restore,preview:preview,undo:undo,download:download,importFile:importFile}
})()
