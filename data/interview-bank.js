// Keep chapter, topic and scenario positions stable: saved drafts use these IDs.
var OralBank=(function(){
  var sizes={basics:37,arrays:37,strings:37,functions:37,pointers:37,objects:38,
    memory:37,stl:38,templates:37,exceptions:37,modern:37,concurrency:38}

  function fill(cards,course,topics){
    if(!topics||topics.length!==8)throw Error('缺少面试专题')
    var count=0
    topics.forEach(function(topic,i){
      if(topic[5].length!==Math.ceil((sizes[course]-i)/8)||topic[6].length!==2)throw Error('面试题数量不符')
      count+=topic[5].length
    })
    var chapter=cards.filter(function(c){return c.course===course&&c.group!=null})
    if(chapter.length!==count)throw Error('面试题索引不符')
    var entries=chapter.map(function(c){
      var t=topics[c.group],pair=t[5][c.row],extension=t[6][pair[4]]
      if(!pair[2]||!pair[3]||!extension)throw Error('缺少面试追问')
      return {
        unit:t[0],title:t[1],minutes:2,prompt:pair[0],sample:pair[1],
        points:[t[3]+'。'],pitfalls:[t[4]+'。'],
        followUp:pair[2],followUpAnswer:pair[3],
        deepQuestion:extension[0],deepAnswer:extension[1],
        reference:{title:'cppreference · '+t[1],url:'https://en.cppreference.com/w/cpp/'+t[2]+'.html'}
      }
    })
    chapter.forEach(function(c,i){Object.assign(c,entries[i])})
  }

  function extend(cards,lazy){
    // Alternate topics within a chapter and chapters in mixed practice.
    var courses=Object.keys(sizes),limit=Math.max.apply(null,Object.values(sizes))
    for(var n=0;n<limit;n++){
      courses.forEach(function(course){
        if(n>=sizes[course])return
        var group=n%8,row=Math.floor(n/8)
        cards.push({id:'talk-'+course+'-'+group+'-'+row,course:course,kind:'口述',group:group,row:row})
      })
    }
    if(!lazy){
      var chapters={
        basics:require('./interview/basics'),
        arrays:require('./interview/arrays'),
        strings:require('./interview/strings'),
        functions:require('./interview/functions'),
        pointers:require('./interview/pointers'),
        objects:require('./interview/objects'),
        memory:require('./interview/memory'),
        stl:require('./interview/stl'),
        templates:require('./interview/templates'),
        exceptions:require('./interview/exceptions'),
        modern:require('./interview/modern'),
        concurrency:require('./interview/concurrency')
      }
      courses.forEach(function(course){fill(cards,course,chapters[course])})
    }
  }
  return {extend:extend,fill:fill}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=OralBank
