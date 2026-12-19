var cards=require('../../data/interview-cards')
var I=require('../../utils/interview')
var L=require('../../utils/learning')
var store=require('../../utils/store')
var ui=require('../../utils/ui')
Page({
  data:{statusBar:20,courses:[],courseIndex:0,card:{},summary:{},completed:false,revealed:false,showCode:false,draft:'',position:0,total:0},
  onLoad:function(options){
    ui.attach(this)
    this.model=store.getPref('interviewPractice',{})
    var courses=L.COURSES.filter(function(c){return !c.key||cards.some(function(q){return q.course===c.key})}).map(function(c){
      var counts=I.summary(cards,{},c.key,Date.now())
      return {key:c.key,label:c.label+' · '+counts.spoken+' 道口述'+(counts.written?' + '+counts.written+' 道手写':'')}
    })
    this.setData({courses:courses})
    this.open(options&&options.course!==undefined?options.course:this.model.course)
  },
  open:function(course,restart){
    I.open(cards,this.model,course,Date.now(),restart)
    var index=0;this.data.courses.forEach(function(c,i){if(c.key===this.model.course)index=i},this)
    this.setData({courseIndex:index});this.nextCard()
  },
  nextCard:function(){
    this.setData({showCode:false,showPrevious:false,showFollowUp:false,showDeep:false})
    this.refresh(function(){if(wx.pageScrollTo)wx.pageScrollTo({scrollTop:0,duration:0})})
  },
  refresh:function(done){this.setData(I.view(cards,this.model,Date.now()),done);this.save()},
  save:function(){store.setPref('interviewPractice',this.model)},
  chooseCourse:function(e){var c=this.data.courses[Number(e.detail.value)];if(c)this.open(c.key)},
  inputDraft:function(e){I.draft(cards,this.model,this.data.card.id,e.detail.value);this.save()},
  reveal:function(){
    if(I.reveal(cards,this.model,this.data.card.id))this.refresh(function(){
      if(wx.pageScrollTo)wx.pageScrollTo({selector:'#oral-answer',duration:150})
    })
  },
  rate:function(e){
    var d=e.currentTarget.dataset
    if(I.rate(cards,this.model,d.id,Number(d.grade),Date.now()))this.nextCard()
  },
  retryWeak:function(){if(I.retryWeak(cards,this.model))this.nextCard()},
  nextRound:function(){this.open(this.model.course,true)},
  toggleFollowUp:function(){this.setData({showFollowUp:!this.data.showFollowUp,showDeep:false})},
  toggleDeep:function(){if(this.data.showFollowUp)this.setData({showDeep:!this.data.showDeep})},
  togglePrevious:function(){this.setData({showPrevious:!this.data.showPrevious})},
  toggleCode:function(){this.setData({showCode:!this.data.showCode})},
  reference:function(){var r=this.data.card.reference;if(r&&/^https:\/\//.test(r.url))wx.setClipboardData({data:r.url})},
  onHide:function(){if(this.model)this.save()},
  onUnload:function(){if(this.model)this.save()},
  goBack:function(){ui.back()}
})
