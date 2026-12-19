// Each authored grid has four states and five operations. The checked values
// are data, independent of the C++ runner. Keep the order stable for saved IDs.
var CaseBank=(function(){
  function snippet(pattern,state,operation){
    var source=pattern.indexOf('#')<0?pattern+'\ncout << (#);':pattern
    return source.replace('$',function(){return state}).replace('#',function(){return operation})
  }
  function display(s){
    var parts=s.split('^')
    return parts.length===1?s:parts[0]+'\nint main(){\n  '+parts[1].replace(/\n/g,'\n  ')+'\n}'
  }
  function permutation(items,key){
    var a=items.slice()
    for(var i=a.length-1;i>0;i--){
      key=(key*16807)%2147483647
      var j=key%(i+1), tmp=a[i];a[i]=a[j];a[j]=tmp
    }
    return a
  }
  function question(course,g,k,i,j){
    var states=g[4], ops=g[5], row=states[i], op=ops[j]
    var value=row[2][j], serial=k*20+i*5+j+1
    var seed=serial*101+course.charCodeAt(1)*157+course.length
    var a=row[0], b=op[0], kind='read', prompt, choices=[], matches=[], why
    var modes=(j+5-i-k%5)%5
    var line=row[2], column=states.map(function(s){return s[2][j]})
    if(modes===0 && line.some(function(n){return n!==value})){
      kind='fill'
      b='【填空】'
      choices=ops.map(function(o){return o[0]})
      line.forEach(function(n,t){if(n===value)matches.push(choices[t])})
      why=row[1]+'。'
    }else if(modes===1 && column.some(function(n){return n!==value})){
      kind='pick'
      a='【填空】'
      choices=states.map(function(s){return s[0]})
      column.forEach(function(n,t){if(n===value)matches.push(choices[t])})
      why=op[1]+'。'
    }else{
      var all=[].concat.apply([],states.map(function(s){return s[2]}))
      var binary=column.every(function(x){return x===0||x===1})
      var candidates=permutation(line.concat(column),seed).concat(all,[0,1,-1,value+1,value-1])
      var values=[value]
      candidates.forEach(function(x){if(values.length<4&&values.indexOf(x)<0)values.push(x)})
      if(values.every(function(x){return x>=1&&x<=4}))values[3]=0
      choices=(binary?[0,1]:values).map(String)
      matches=[String(value)]
      why=row[1]+'。'+op[1]+'，因此输出 '+value+'。'
    }
    choices=permutation(choices,seed+17)
    if(kind!=='read'){
      var items=kind==='fill'?ops:states
      var results=kind==='fill'?line:column
      why+=choices.map(function(choice,index){
        var pos=items.findIndex(function(item){return item[0]===choice})
        return 'ABCDE'[index]+' 项'+items[pos][1]+'，输出 '+results[pos]+'。'
      }).join('')
    }
    var ans=[]
    choices.forEach(function(o,t){if(matches.indexOf(o)>=0)ans.push(t)})
    if(kind==='read')prompt='下面的代码输出什么？'
    else prompt='要输出 '+value+'，可在【填空】处填入'+(ans.length>1?'哪些选项？（多选）':'哪一项？')
    var q={id:kind+course+('00'+serial).slice(-3),course:course,
      cat:course==='modern'?'modern':course==='concurrency'?'interview':'syntax',
      level:kind==='read'?g[0]:Math.min(3,g[0]+1),type:ans.length===1?'single':'multi',options:choices,ans:ans,
      q:g[1]+' · '+prompt+'（C++17，已包含头文件并使用 std 命名空间）',
      code:display(snippet(g[2],a,b)),exp:g[3]+'。'+why,source:'原创练习 · C++17 对照实验'}
    return q
  }
  function build(course,groups){
    var result=[]
    // Mix skills and states so consecutive practice doesn't give away related answers.
    for(var t=0;t<20;t++)groups.forEach(function(g,k){
      var i=(t+k)%4,j=(2*t+k)%5
      result.push(question(course,g,k,i,j))
    })
    return result
  }
  return {build:build}
})()
if(typeof module!=='undefined' && module.exports)module.exports=CaseBank
