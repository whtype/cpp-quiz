/* Browser adapter for the same storage API used by the mini-program. */
var webMemory = {}, webStorageFailed = false
// Preserve the original guest keys. A signed-in tab keeps its own namespace
// throughout its lifetime, including the last pagehide save before a reload.
var webPrefix='web_'
function choiceFilterKey(){return webPrefix==='web_'?'choiceFilters':webPrefix+'choiceFilters'}
var wx = {
  getStorageSync:function(key){
    try { var value=localStorage.getItem(webPrefix+key);return value?JSON.parse(value):undefined }
    catch(e){webStorageFailed=true;return webMemory[webPrefix+key]}
  },
  setStorageSync:function(key,value){
    webMemory[webPrefix+key]=value
    try{localStorage.setItem(webPrefix+key,JSON.stringify(value))}catch(e){webStorageFailed=true}
  },
  removeStorageSync:function(key){
    delete webMemory[webPrefix+key]
    try{localStorage.removeItem(webPrefix+key)}catch(e){webStorageFailed=true}
  }
}
