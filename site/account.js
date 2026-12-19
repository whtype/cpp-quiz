/* Login never uploads local quiz data automatically. */
var accountClient=null,accountUser=null,accountNotice='',accountBusy=false
var profileGoals=[5,10,20,30,50]
function configuredAccount(config){
  return !!config&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.url)&&
    /^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(config.publishableKey)
}
function loadAccountClient(){
  return new Promise(function(resolve,reject){
    if(window.QuizAuthClient){resolve(window.QuizAuthClient);return}
    var script=document.createElement('script')
    var timeout=setTimeout(done,9000)
    function done(){
      clearTimeout(timeout);script.onload=script.onerror=null;script.remove()
      if(window.QuizAuthClient)resolve(window.QuizAuthClient)
      else reject(Error('无法加载登录服务'))
    }
    script.src='site/supabase-auth.min.js?v=2.120.1'
    script.onload=script.onerror=done
    document.head.appendChild(script)
  })
}
function validAccountId(id){
  return typeof id==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)
}
function selectAccount(user){
  if(user&&!validAccountId(user.id))throw Error('无效账号')
  accountUser=user||null
  webPrefix=user?(user.provider==='puter'?'web_puter_':'web_member_')+user.id+'_':'web_'
}
function bootAccount(start){
  var emailAuth=configuredAccount(QUIZ_ACCOUNT)
  if(!emailAuth&&!QuizCloud.activeId()){start();return}
  // Once practice starts, a late response must never switch the storage prefix.
  var boot={expired:false},timer
  var timeout=new Promise(function(resolve,reject){
    timer=setTimeout(function(){boot.expired=true;reject(Error('登录超时'))},8000)
  })
  Promise.race([emailAuth?restoreAccount(QUIZ_ACCOUNT,boot):QuizCloud.resume(boot),timeout]).catch(function(){
    accountNotice='登录服务暂时不可用，当前使用游客档案。稍后可刷新重试。'
  }).then(function(){clearTimeout(timer);start()})
}
async function restoreAccount(config,boot){
  var url=new URL(location.href)
  var code=url.searchParams.get('code'),notice=''
  var failed=url.searchParams.has('error')||url.hash.indexOf('#error=')===0
  if(code||failed){
    if(failed){
      notice='登录链接不可用，请重新申请。'
      url.searchParams.delete('error')
      url.searchParams.delete('error_code')
      url.searchParams.delete('error_description')
      if(url.hash.indexOf('#error=')===0)url.hash=''
    }
    url.searchParams.delete('code')
    history.replaceState(null,'',url.pathname+url.search+url.hash)
  }
  var Client=await loadAccountClient()
  if(boot&&boot.expired)return
  var client=new Client({
    fetch:function(url,options){
      if(!options.signal&&typeof AbortSignal!=='undefined'&&AbortSignal.timeout)
        options.signal=AbortSignal.timeout(6500)
      return fetch(url,options)
    },
    url:config.url+'/auth/v1',headers:{apikey:config.publishableKey},
    storageKey:'cpp-quiz-auth-'+new URL(config.url).hostname,
    flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false
  })
  if(code){
    var exchange=await client.exchangeCodeForSession(code)
    notice=exchange.error?'链接已失效或浏览器不匹配。请在申请登录的浏览器里重新打开最新链接。':'已登录，游客记录仍保留在本机。'
  }
  var restored=await client.getSession()
  if(restored.error)throw restored.error
  var user=null
  if(restored.data.session){
    var verified=await client.getUser()
    if(verified.error||!verified.data.user)throw Error('未能验证账号')
    user=verified.data.user
  }
  if(boot&&boot.expired){client.stopAutoRefresh();return}
  if(code&&!user&&!exchange.error)notice='未能保存登录状态，请检查浏览器存储权限。'
  selectAccount(user)
  accountClient=client
  accountNotice=notice
  client.onAuthStateChange(function(event,session){
    if(event!=='SIGNED_IN'&&event!=='SIGNED_OUT')return
    var next=session&&session.user
    if((next&&next.id||'')!==(accountUser&&accountUser.id||''))location.reload()
  })
}
function profileSettings(){
  var pref=wx.getStorageSync('profile')||{}
  return {name:typeof pref.name==='string'?pref.name.trim().slice(0,16):'',
    goal:profileGoals.includes(pref.goal)?pref.goal:20}
}
function updateProgress(){
  var current=profileSettings()
  document.getElementById('daily-count').textContent='今日 '+todayCount()+' / '+current.goal
  document.getElementById('profile-label').textContent=current.name||(accountUser?accountUser.username||'已登录':'个人中心')
  document.getElementById('profile-trigger').disabled=false
}
function openProfile(){
  cancelAuto()
  var dialog=document.getElementById('profile')
  if(accountBusy){if(!dialog.open)dialog.showModal();return}
  refreshWebStats()
  var prefs=profileSettings()
  var today=todayCount(),notice=accountNotice
  accountNotice=''
  var auth=''
  if(accountClient&&!accountUser){
    auth='<form id="email-login" onsubmit="requestLogin(event)"><label for="login-email">邮箱登录</label>'+
      '<div class="email-row"><input type="email" id="login-email" maxlength="254" required autocomplete="email" placeholder="你的邮箱">'+
      '<button class="btn ghost">发送链接</button></div>'+
      '<p>首次登录将创建账号。请在本浏览器打开邮件里的链接。</p></form>'
  }
  document.getElementById('profile-body').innerHTML=
    '<div class="profile-id"><b>'+(accountUser?'已登录':'游客')+'</b><span>'+
    (accountUser?esc(accountUser.username||accountUser.email||''):'当前浏览器')+'</span>'+
    (accountUser?'<button type="button" onclick="leaveAccount()">退出登录</button>':'')+'</div>'+
    '<div class="profile-progress"><span>今日已答</span><strong>'+today+' / '+prefs.goal+' 题</strong></div>'+
    '<progress aria-label="今日答题进度" max="'+prefs.goal+'" value="'+Math.min(today,prefs.goal)+'"></progress>'+
    '<div class="profile-stats"><span>累计已练<b>'+MOCK_ANS+'</b></span><span>正确率<b>'+(MOCK_ANS?MOCK_ACC+'%':'—')+'</b></span>'+
    '<a href="#wrong" onclick="this.closest(\'dialog\').close()">错题 ↗<b>'+MOCK_WRONG.length+'</b></a>'+
    '<a href="#fav" onclick="this.closest(\'dialog\').close()">收藏 ↗<b>'+MOCK_FAV.length+'</b></a></div>'+
    '<form id="local-profile" onsubmit="saveProfile(event)"><label>本机昵称<input id="local-name" autocomplete="off" maxlength="16" placeholder="选填"></label>'+
    '<label>每日目标<select id="local-goal">'+profileGoals.map(function(n){return '<option value="'+n+'" '+(n===prefs.goal?'selected':'')+'>'+n+' 题</option>'}).join('')+'</select></label>'+
    '<button class="btn">保存</button></form>'+
    '<p>记录保存在本机，清除网站数据会丢失。</p>'+
    auth+QuizCloud.markup()+'<div id="profile-notice" role="status"></div>'
  document.getElementById('local-name').value=prefs.name
  document.getElementById('profile-notice').textContent=notice
  if(!dialog.open)dialog.showModal()
}
function saveProfile(event){
  event.preventDefault()
  var name=document.getElementById('local-name').value.trim(),goal=Number(document.getElementById('local-goal').value)
  if(!profileGoals.includes(goal)||name.length>16)return
  wx.setStorageSync('profile',{name:name,goal:goal})
  updateProgress()
  var saved=profileSettings(),today=todayCount()
  var bar=document.querySelector('#profile progress')
  bar.max=saved.goal;bar.value=Math.min(today,saved.goal)
  document.querySelector('.profile-progress strong').textContent=today+' / '+saved.goal+' 题'
  document.getElementById('local-name').value=saved.name
  document.getElementById('local-goal').value=saved.goal
  document.getElementById('profile-notice').textContent=webStorageFailed?'浏览器存储不可用，设置可能丢失。':'设置已保存'
}
async function accountAction(action){
  if(accountBusy||!accountClient)return
  var dialog=document.getElementById('profile'),message=document.getElementById('profile-notice')
  var controls=dialog.querySelectorAll('form button,.profile-id button,input,select')
  controls.forEach(function(el){el.disabled=true})
  message.textContent='正在处理…'
  accountBusy=true
  try{message.textContent=await action()}
  catch(e){message.textContent='操作失败，请检查网络后重试。'}
  finally{
    accountBusy=false
    controls.forEach(function(el){el.disabled=false})
    if(!dialog.open)accountNotice=message.textContent
  }
}
function requestLogin(event){
  event.preventDefault()
  var email=document.getElementById('login-email').value.trim()
  return accountAction(async function(){
    var response=await accountClient.signInWithOtp({email:email,options:{emailRedirectTo:location.origin+location.pathname}})
    if(response.error)return response.error.status===429?'发送过于频繁，请稍后再试。':'无法发送登录链接，请稍后再试。'
    return '请查收邮件，在本浏览器中打开登录链接。'
  })
}
function leaveAccount(){
  return accountAction(async function(){
    if(accountUser&&accountUser.provider==='puter')return QuizCloud.signOut()
    var result=await accountClient.signOut({scope:'local'})
    return result.error?'退出未完成，请稍后再试。':'已退出登录'
  })
}
window.addEventListener('storage',function(event){
  if(event.key===webPrefix+'profile'||event.key===webPrefix+'choicesToday')updateProgress()
})
