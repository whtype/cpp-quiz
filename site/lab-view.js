var labsPending
function loadLabs(){
  if(window.CPP_LABS)return null
  if(!labsPending)labsPending=new Promise(function(resolve,reject){
    var script=document.createElement('script')
    script.src='site/labs.js?v=3.5.0'
    script.onload=function(){script.remove();if(window.CPP_LABS)resolve();else reject(Error('练习未加载'))}
    script.onerror=function(){script.remove();reject(Error('练习未加载'))}
    document.head.appendChild(script)
  }).finally(function(){labsPending=null})
  return labsPending
}
function currentLab(){return CPP_LABS.find(function(l){return l.course===state.lab})}
function labDownload(answer){
  var lab=currentLab()
  var src=labFile(lab,answer,answer?undefined:document.getElementById('lab-code').value)
  var a=document.createElement('a')
  a.download=lab.course+(answer?'-reference':'')+'.cpp'
  a.href=URL.createObjectURL(new Blob([src],{type:'text/plain;charset=utf-8'}))
  a.click()
  setTimeout(function(){URL.revokeObjectURL(a.href)},3000)
}
function vLab(){
  var lab=currentLab(),i=CPP_LABS.indexOf(lab)
  var template=labCode(lab,false)
  var draft=WebStore.getPref('lab_'+lab.course,template)
  var h='<section class="lab-view"><div class="lab-title"><h1>手写实战</h1><select class="oral-picker" aria-label="手写章节" onchange="location.hash=\'coding/\'+this.value">'
  CPP_LABS.forEach(function(item,index){
    h+='<option value="'+item.course+'" '+(item===lab?'selected':'')+'>'+(index+1)+' · '+CppLearning.courseLabel(item.course)+'</option>'
  })
  h+='</select></div><h2>'+esc(lab.title)+'</h2><p>'+esc(lab.prompt)+'</p>'
  if(lab.support)h+=codeBlock(lab.support)
  h+='<small>补全代码，草稿仅保存在当前浏览器。下载文件会自动附上头文件和测试用例。</small>'
  h+='<textarea id="lab-code" class="oral-draft" aria-label="我的代码" spellcheck="false" maxlength="16000" oninput="WebStore.setPref(\'lab_\'+state.lab,this.value)">'+esc(draft)+'</textarea>'
  h+='<button class="btn" onclick="labDownload(false)">下载我的代码和测试 · .cpp</button><small>在本地用 C++17 编译运行，全部断言通过会输出 PASS。网页不执行代码。</small>'
  h+='<details><summary>查看测试用例</summary>'+codeBlock(lab.tests)+'</details>'
  h+='<details><summary>对照参考实现与思路</summary>'+codeBlock(labCode(lab,true))+
    '<p>'+esc(lab.explain)+'</p><button class="btn ghost" onclick="labDownload(true)">下载参考实现和测试</button></details>'
  h+='<h2>面试追问</h2><p>'+esc(lab.ask)+'</p><div class="btns"><a class="btn ghost" href="#chapter/'+lab.course+'">本章选择题</a>'
  var next=CPP_LABS[i+1]
  return h+'<a class="btn" href="'+(next?'#coding/'+next.course:'#interview')+'">'+(next?'下一道实战':'面试自测')+'</a></div></section>'
}
