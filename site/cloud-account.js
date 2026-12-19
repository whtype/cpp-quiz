/* Optional Puter account. The SDK loads only after an explicit request or
   when restoring a previously selected account. No owner API key is needed. */
var QuizCloud=(function(){
  var marker='cpp-quiz-puter-v1',prefix='cpp-quiz-backup-v1-',loading
  function activeId(){
    try{return localStorage.getItem(marker)||''}catch(e){return ''}
  }
  function load(){
    if(window.puter&&window.puter.auth)return Promise.resolve(window.puter)
    if(loading)return loading
    loading=new Promise(function(resolve,reject){
      var script=document.createElement('script'),timer=setTimeout(finish,7500)
      function finish(){
        clearTimeout(timer);script.onload=script.onerror=null;script.remove()
        if(window.puter&&window.puter.auth)resolve(window.puter)
        else{loading=null;reject(Error('Puter 连接失败，可用文件迁移进度。'))}
      }
      window.puter_socket_enabled=false
      script.src='https://js.puter.com/v2/'
      script.referrerPolicy='origin'
      script.onload=script.onerror=finish
      document.head.appendChild(script)
    })
    return loading
  }
  async function identity(sdk){
    if(!sdk.auth.isSignedIn())throw Error('请重新登录 Puter。')
    var user=await sdk.auth.getUser()
    if(!user||user.is_temp||!validAccountId(user.uuid))throw Error('请使用正式的 Puter 账号。')
    return {id:user.uuid,username:user.username,provider:'puter'}
  }
  async function resume(boot){
    var sdk=await load(),user=await identity(sdk)
    if(boot.expired)return
    if(user.id!==activeId())throw Error('请重新登录。')
    selectAccount(user)
    accountClient=sdk
    try{
      if(sessionStorage.getItem('quizShowProfile')){
        sessionStorage.removeItem('quizShowProfile')
        accountNotice='已登录。可从云端恢复或复制本机游客进度。'
      }
    }catch(e){}
  }
  function connect(){
    var box=document.getElementById('connect-puter')
    box.disabled=true;box.textContent='正在连接…'
    load().then(function(){
      box.disabled=false;box.textContent='登录或注册 Puter ↗'
      box.onclick=signIn
      box.focus()
    },function(){
      box.disabled=false;box.textContent='重新连接 Puter'
      message('暂时无法连接 Puter，可使用下方文件迁移。')
    })
  }
  function message(text){
    var notice=document.getElementById('profile-notice')
    notice.textContent=text
    if(text)notice.scrollIntoView({block:'nearest'})
  }
  async function signIn(){
    var button=document.getElementById('connect-puter')
    if(button.disabled)return
    button.disabled=true
    try{
      var result=await window.puter.auth.signIn({attempt_temp_user_creation:false,request_auth:true})
      if(!result||!result.success)throw Error('登录已取消')
      var user=await identity(window.puter)
      localStorage.setItem(marker,user.id)
      try{sessionStorage.setItem('quizShowProfile','1')}catch(e){}
      location.reload()
    }catch(e){
      message(e&&e.code==='popup_blocked'?'请允许本站打开登录窗口后重试。':'未完成登录，仍使用游客档案。')
    }finally{button.disabled=false}
  }
  async function signOut(){
    await accountClient.auth.signOut()
    localStorage.removeItem(marker)
    location.reload()
    return '已退出'
  }
  async function checkUser(){
    var user=await identity(accountClient)
    if(!accountUser||user.id!==accountUser.id||user.id!==activeId())throw Error('账号已变化，请刷新页面。')
  }
  async function upload(ensureActive){
    var d=QuizTransfer.snapshot(webPrefix)
    if(!confirm('将本机内置选择题进度（已练 '+d.records.length+' 题）、昵称和目标保存到 '+accountUser.username+' 的 Puter 云空间？'))return
    await checkUser()
    ensureActive()
    var value=JSON.stringify(d)
    if(new Blob([JSON.stringify(value)]).size>399000)throw Error('进度过大，请改用文件导出。')
    // Each upload is immutable. Concurrent devices cannot replace one another.
    var key=prefix+d.at+'-'+crypto.randomUUID()
    var ok=await accountClient.kv.set(key,value,{disableSharing:true,onlyIfAbsent:true})
    if(!ok)throw Error('未能确认保存，请重新检查云端。')
    ensureActive()
    document.getElementById('cloud-versions').replaceChildren()
    return '已备份到 Puter。其他设备登录同一账号后可恢复。'
  }
  async function list(ensureActive){
    await checkUser()
    var all=await accountClient.kv.list(prefix)
    ensureActive()
    var keys=all.filter(function(k){return /^cpp-quiz-backup-v1-\d{13}-[a-f0-9-]{36}$/.test(k)}).sort().reverse()
    var panel=document.getElementById('cloud-versions')
    panel.replaceChildren()
    if(!keys.length)return '暂无云端备份，请先在原设备上传进度。'
    var select=document.createElement('select'),button=document.createElement('button')
    select.setAttribute('aria-label','云端备份时间')
    keys.forEach(function(k){
      var date=new Date(Number(k.slice(prefix.length,prefix.length+13)))
      select.add(new Option(date.toLocaleString(),k))
    })
    button.textContent='查看并恢复'
    button.onclick=function(){run(async function(ensureCurrent){
      await checkUser()
      var value=await accountClient.kv.get(select.value)
      if(typeof value!=='string'||value.length>1048576)throw Error('无法读取此备份。')
      await checkUser()
      ensureCurrent()
      QuizTransfer.preview(JSON.parse(value))
    })}
    panel.append(select,button)
    return '已找到 '+keys.length+' 份备份，按保存时间排列。'
  }
  async function run(task){
    if(accountBusy)return
    accountBusy=true
    var controls=document.querySelectorAll('#profile-body button,#profile-body input,#profile-body select')
    controls.forEach(function(el){el.disabled=true})
    var timer,active=true
    function ensureActive(){
      if(!active||!document.getElementById('profile').open)throw Error('操作已取消。')
    }
    try{
      message('正在处理…')
      var result=await Promise.race([task(ensureActive),new Promise(function(resolve,reject){
        timer=setTimeout(function(){reject(Error('连接超时，请检查网络后重试。'))},18000)
      })])
      message(result||'')
    }catch(e){
      message(e instanceof SyntaxError?'无法识别进度文件，请选择本站导出的 JSON 文件。':
        e instanceof Error&&/^[\u4e00-\u9fff]/.test(e.message)?e.message:'操作未完成，请检查网络或浏览器存储权限。')
    }finally{
      active=false;clearTimeout(timer);accountBusy=false
      controls.forEach(function(el){el.disabled=false})
    }
  }
  function markup(){
    var cloud=accountUser&&accountUser.provider==='puter'
    var html=''
    if(cloud){
      html='<div class="backup-actions"><button onclick="QuizCloud.run(QuizCloud.upload)">上传进度</button>'+
        '<button onclick="QuizCloud.run(QuizCloud.list)">云端恢复</button>'+
        '<button onclick="QuizCloud.run(QuizCloud.copyGuest)">复制游客进度</button></div>'+
        '<div id="cloud-versions"></div><p>手动备份到 Puter。换设备后登录同一账号，再选择云端恢复。</p>'
    }else if(!configuredAccount(QUIZ_ACCOUNT)){
      html='<div class="backup-actions"><button id="connect-puter" onclick="QuizCloud.connect()">连接 Puter</button>'+
        '<span>登录后可跨设备备份</span></div><p>第三方登录，仅在你确认后上传。</p>'
    }
    return '<section class="profile-backup"><h3>进度备份</h3>'+html+
      '<div class="backup-links"><button onclick="QuizCloud.run(QuizTransfer.download)">导出文件</button>'+
      '<button onclick="document.getElementById(\'progress-file\').click()">从文件恢复</button>'+
      '<input hidden id="progress-file" type="file" accept=".json,application/json" onchange="QuizCloud.run(check=>QuizTransfer.importFile(this,check))">'+
      (wx.getStorageSync('transferUndo')?'<button onclick="QuizCloud.run(QuizTransfer.undo)">撤销恢复</button>':'')+
      '</div><p>备份内置选择题进度、错题、收藏、昵称和目标。</p></section>'
  }
  function copyGuest(){
    var guest=QuizTransfer.snapshot('web_')
    if(!guest.records.length&&!guest.fav.length&&!guest.round&&!guest.name&&guest.goal===20)return '本机没有游客记录。'
    QuizTransfer.preview(guest)
  }
  window.addEventListener('storage',function(e){
    if(e.key===marker&&!configuredAccount(QUIZ_ACCOUNT))location.reload()
  })
  return {activeId:activeId,resume:resume,markup:markup,connect:connect,signOut:signOut,run:run,upload:upload,list:list,copyGuest:copyGuest}
})()
