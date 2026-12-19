// Keep the same question objects throughout a session so restored lists hydrate in place.
var QuizLoader=(function(){
  var index=[], byId=Object.create(null), files=Object.create(null), remote=Object.create(null)
  var categories=['syntax','algo','interview','modern']
  QUIZ_CATALOG.forEach(function(chunk){
    chunk[3].split(' ').forEach(function(item){
      var q
      if(chunk[4]){
        // Practice shards share a course/category. Only kind, serial and level vary.
        var kind={r:'read',f:'fill',p:'pick'}[item[0]]
        q={id:kind+chunk[4]+item.slice(1,4),level:Number(item[4]),course:chunk[4],cat:chunk[5]}
      }else{
        var fields=item.split(':'),data=fields[1]
        q={id:fields[0],level:Number(data[0]),cat:categories[data[1]]}
        if(data.length>2)q.course=data.slice(2)
      }
      index.push(q);byId[q.id]=q;files[q.id]=chunk
    })
  })
  function valid(q,meta){
    return q&&meta&&q.id===meta.id&&q.cat===meta.cat&&q.level===meta.level&&q.course===meta.course&&
      ['single','judge','multi'].includes(q.type)&&typeof q.q==='string'&&q.q.trim()&&
      typeof q.exp==='string'&&q.exp.trim()&&(!q.code||typeof q.code==='string')&&
      Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=8&&
      q.options.every(function(o){return typeof o==='string'&&o.trim()})&&
      Array.isArray(q.ans)&&q.ans.length>0&&(q.type==='multi'||q.ans.length===1)&&
      q.ans.every(function(n,i){return Number.isInteger(n)&&n>=0&&n<q.options.length&&q.ans.indexOf(n)===i})
  }
  function fill(q){
    var target=byId[q.id]
    if(!valid(q,target))throw Error('题库数据不完整')
    ;['q','options','ans','type','exp','code','tags','source','reference','followUp'].forEach(function(key){
      if(q[key]!==undefined)target[key]=q[key]
    })
  }
  // Only versioned, same-site files from the generated catalog can be executed.
  var pending=new Map()
  function loadFile(file){
    if(pending.has(file))return pending.get(file)
    var promise=new Promise(function(resolve,reject){
      var tag=document.createElement('script')
      var timer=setTimeout(function(){finish(Error('题库加载超时'))},15000)
      function finish(error){
        clearTimeout(timer);tag.onload=tag.onerror=null;tag.remove()
        if(error)reject(error);else resolve()
      }
      tag.src='data/bank/'+file[0]+'?v='+file[2]
      tag.onload=function(){
        try {
          var list=window[file[1]]
          if(!Array.isArray(list)||list.length!==file[3].split(' ').length)throw Error('题库版本不一致')
          list.forEach(function(q){if(files[q.id]===file&&!remote[q.id])fill(q)})
          finish()
        } catch(e){finish(e)}
      }
      tag.onerror=function(){finish(Error('题库加载失败'))}
      document.head.appendChild(tag)
    })
    pending.set(file,promise)
    promise.then(function(){pending.delete(file)},function(){pending.delete(file)})
    return promise
  }
  function cached(key){
    try{return JSON.parse(localStorage.getItem(key))}catch(e){return null}
  }
  function save(key,item){
    try{localStorage.setItem(key,JSON.stringify(item))}catch(e){/* Quota is optional. */}
  }
  var cloud=QUIZ_CLOUD, prefix='cpp_cache_v1:'+cloud.url+':'
  async function query(search){
    var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},6000)
    try{
      var r=await fetch(cloud.url+'/rest/v1/cpp_quiz_bank?'+search,{
        headers:{apikey:cloud.publishableKey},signal:controller.signal,cache:'no-store',credentials:'omit'})
      if(!r.ok)throw Error('题库暂时不可用')
      var rows=await r.json()
      if(!Array.isArray(rows))throw Error('题库格式错误')
      return rows
    }finally{clearTimeout(timer)}
  }
  function applyCatalog(rows){
    var seen=new Set()
    rows.forEach(function(row){
      if(!/^[a-z][a-z0-9_]{1,39}$/.test(row.id)||seen.has(row.id)||!categories.includes(row.cat)||
         ![1,2,3].includes(row.level)||!row.revision||(!byId[row.id]&&!row.course)||
         (row.course&&!CppLearning.PRACTICE_COURSES.some(function(c){return c.key===row.course})))throw Error('题目索引错误')
      seen.add(row.id)
    })
    rows.forEach(function(row){
      var meta=byId[row.id]
      if(!meta){meta=byId[row.id]={id:row.id};index.push(meta)}
      meta.cat=row.cat;meta.level=row.level;meta.course=row.course||undefined
      remote[row.id]=row.revision
    })
  }
  async function syncCatalog(){
    var key=prefix+'catalog'
    try{
      var rows=[],page
      do{
        page=await query('select=id,cat,level,course,revision&order=id.asc&limit=500&offset='+rows.length)
        rows=rows.concat(page)
      }while(page.length===500)
      applyCatalog(rows);save(key,rows)
    }catch(e){
      try{applyCatalog(cached(key)||[])}catch(ignore){}
    }
  }
  function boot(start){
    if(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cloud.url)&&/^sb_publishable_/.test(cloud.publishableKey)){
      syncCatalog().then(start)
    }else start()
  }
  function cacheKey(q){return prefix+q.id}
  function version(q){return remote[q.id]||files[q.id][2]}
  async function loadBatch(group){
    var unresolved=group.filter(function(q){return remote[q.id]})
    if(unresolved.length){
      try{
        var rows=await query('select=id,revision,payload&id=in.('+unresolved.map(function(q){return q.id}).join(',')+')')
        rows.forEach(function(row){
          if(remote[row.id]===row.revision&&row.payload.id===row.id)fill(row.payload)
        })
      }catch(e){/* Local fallback is allowed only for IDs with a bundled version. */}
    }
    var needed=new Set()
    group.forEach(function(q){if(!q.options&&files[q.id])needed.add(files[q.id])})
    await Promise.all(Array.from(needed,loadFile))
    group.forEach(function(q){
      if(!q.options&&remote[q.id]&&files[q.id]){
        var fallback=window[files[q.id][1]].find(function(item){return item.id===q.id})
        fill(fallback)
        return // Never cache an older fallback under a new cloud revision.
      }
      if(!q.options)throw Error('缺少题目')
      save(cacheKey(q),[version(q),q])
    })
  }
  function ensure(list){
    var missing=list.filter(function(q){
      if(q.options)return false
      var saved=cached(cacheKey(q))
      if(saved&&saved[0]===version(q)&&valid(saved[1],q)){fill(saved[1]);return false}
      return true
    })
    if(!missing.length)return null
    var batches=[]
    for(var i=0;i<missing.length;i+=50)batches.push(loadBatch(missing.slice(i,i+50)))
    return Promise.all(batches)
  }
  return {index:index,boot:boot,ensure:ensure}
})()
