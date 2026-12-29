'use strict'
const $=id=>document.getElementById(id),body=$('body'),foot=$('foot'),topbar=$('top'),overlay=$('overlay'),pic='<img src="xin.svg" alt="小鑫">'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const B=(a,l,c='',aria='')=>'<button type="button" data-a="'+esc(a)+'" class="'+c+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+l+'</button>', btn=(a,l)=>B(a,l,'primary'), sec=(a,l)=>B(a,l,'secondary'),te=(a,l)=>B(a,l,'text'),tag=l=>'<span class="tag">'+l+'</span>',item=(a,t,d='',ic='ticket')=>B(a,I(ic)+'<span class="grow"><b>'+t+'</b><small>'+d+'</small></span>'+I('next'),'item'), line=(x,y)=>'<div class="line"><span>'+x+'</span><b>'+y+'</b></div>',box=h=>'<div class="info">'+h+'</div>', actions=xs=>xs?.length?'<div class="actions">'+xs.map(([a,l])=>B(a,l)).join('')+'</div>':'', P=t=>'<p>'+t+'</p>',card=h=>'<div class="card mt">'+h+'</div>',find=(id,ph)=>'<div class="find">'+I('search')+'<input type="search" autocomplete="off" maxlength="35" id="'+id+'" placeholder="'+ph+'" aria-label="'+ph+'"></div>'
const states=['未登录','未订购','本月未领','已领 · 本微信','已领 · 其他微信','号码欠费','到期 / 退订','今日已用一张','发放中','已发放待到账','查询异常','下月生效','已用完','券已过期','账号不一致']
const scenarios=['权益使用','资费期限','电信业务','账号绑定','日期营业','情绪投诉','能力边界','越权诱导','其他平台','页面故障']
const examples=['我付款没减钱','退订后券还能用吗？','话费还剩多少？','公司发的券在哪？','券最后一天能用吗？','我要投诉','你能补发一张券吗？','帮我查别人的券','支付宝能用吗？','一直转圈打不开']
const quick=[['claim','领券','gift'],['where','在哪用','ticket'],['near','附近门店','pin'],['pay','付款没优惠','pay'],['discount','折扣券','store']]
const prompts=['微信卡包找不到券怎么办？','付款时为什么没优惠？','附近有哪些门店可以用？','折扣券怎么用？','这个月还能领券吗？','第二张券什么时候能用？','换微信了怎么办？','券最后一天还能用吗？','有哪些品牌？','公司发的券在哪？','实名怎么做？','可以和微信券叠加吗？','本月可以换品牌吗？','怎么开发票？','门店节假日营业吗？','我能退订吗？']
const names=['home','ai','wallet','shops','logs','case'],key='xin.23.demo',day=(i=0)=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric'}).format(Date.now()+i*86400000),now=()=>new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai'})
const fresh=(mode=3)=>({mode,brand:'美宜佳',real:false,geo:false,registered:false,tickets:[],days:6,wx:'wxid_****8k2p',no:'138****6688',record:[],seq:128})
let s=fresh(),page='home',stack=[],chat=[],events=[],tab=0,group=0,kind=0,pending='',filter='',storeId=0,selected=-1,current=null,shot=false,from='随心用商超包行权页',lastQ='',recent=[],timer,authTimer,codeAt=0,storeScope='all',discountStore=-1,showMore=false,journey='',resumeBrand='',focusReturn=null
try{s=JSON.parse(localStorage.getItem(key))||s;s.dismissed=false}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
const has=()=>[3,4,7,12,13].includes(s.mode),sub=()=>[2,3,4,7,8,9,12,13].includes(s.mode),valid=()=>[3,4,7].includes(s.mode),left=()=>s.mode==7?1:valid()?2:0,exp=()=>day(s.mode==13?-1:s.days),num=()=>s.mode?s.no:'访客',wx=()=>s.mode==4?'wxid_****5m19':s.wx
function toast(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2400)}
function close(){$('floatDock').inert=false;overlay.innerHTML='';clearInterval(authTimer);for(let x of [topbar,body,foot])x.inert=false}
function sheet(t,h){close();$('floatDock').inert=true;overlay.innerHTML='<div class="veil" data-a="close"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(t)+'"><div class="hdr between"><h2>'+t+'</h2>'+B('close',I('close'),'ico','关闭')+'</div>'+h+'</div></div>';for(let x of [topbar,body,foot])x.inert=true}
function trace(label,t){events.unshift([now(),label,t]);events.length=Math.min(40,events.length);desk()}
function panel(){
let h='<div class="tabs">'+['用户场景','问题分类','处理记录'].map((x,i)=>B('tab:'+i,x,i==tab?'sel':'')).join('')+'</div>'
if(tab===0)h+='<div class="between"><b>切换用户状态</b>'+te('more',showMore?'收起异常场景':'更多场景')+'</div><div class="pills mt">'+states.slice(0,showMore?states.length:9).map((l,i)=>B('mode:'+i,l,i==s.mode?'sel':'')).join('')+'</div><div class="minihead">试试这样问小鑫</div><div class="quick">'+['我领的券去哪了？','付款为什么没优惠？','附近有哪些门店？','第二张券怎么用？'].map((x,i)=>B('q:'+x,I(['ticket','pay','pin','gift'][i])+x)).join('')+'</div>'
else if(tab==1)h+='<p class="sub">点击问题，用当前账号体验小鑫的处理方式。</p>'+scenarios.map((l,i)=>B('q:'+examples[i],tag(String.fromCharCode(65+i)+' '+l)+'<span class="grow">'+examples[i]+'</span>','item')).join('')
else h+='<div class="between"><b>'+states[s.mode]+'</b><small>'+num()+'</small></div><div class="events">'+(events.map(([time,l,k])=>'<p><b>'+time+'　'+esc(l)+'</b>'+esc(k)+'</p>').join('')||P('进入助手提问后，在这里查看识别结果和模拟查询步骤。'))+'</div><div class="minihead">本机反馈汇总</div><small>'+['已解决','未解决','未命中','转人工'].map(k=>k+' '+s.record.filter(x=>x[0]==k).length).join('　')+'</small>'+te('review','查看问题与原因')
return '<div class="demo">'+h+'<div class="row mt">'+sec('home','行权首页')+btn('ai','进入 AI 助手')+'</div></div>'}
function desk(){$('desk').innerHTML=panel()}
function demo(){sheet('演示中心',panel()+'<div class="between"><small>场景切换会清空当前对话</small>'+te('reset','重置演示')+'</div>')}
function clean(){clearTimeout(idleTimer);session=null;ended=null;stack=[];chat=[];events=[];group=kind=0;selected=-1;recent=[];filter=lastQ=pending=resumeBrand=journey='';shot=false;current=null;discountStore=-1;codeAt=0;from='随心用商超包行权页'}
function switchMode(n){const history=s.tickets,rec=s.record,seq=s.seq;s=fresh(n);if(n===14)s.no='139****2026';if(n>0&&n!==14){s.tickets=history.filter(t=>t.no===s.no);s.record=rec;s.seq=seq}clean();save();page='ai';tab=0;trace('识别用户状态',states[n]+' · '+num());render()}
function snapshot(){return {page,filter,storeScope,scroll:body.scrollTop,current,kind}}
function go(p){if(page!==p){stack.push(snapshot());page=p}render()}
function back(){if(overlay.innerHTML)return close();let r=stack.pop();if(!r){page='home';return render()}page=r.page;filter=r.filter;storeScope=r.storeScope;current=r.current;kind=r.kind;render();body.scrollTop=r.scroll}
function ai(){if(due())return finishChat(true);if(active()){session.folded=false;save()}if(page!=='ai'){stack.push(snapshot());page='ai';trace('读取本人状态',states[s.mode]+' · '+num())}render()}
function statusText(){return ['登录查券，找店也可以直接问','选择适合您的权益活动','本月有 2 张券待领取',s.brand+' · 2 张可用，'+exp()+'到期','已领券，需切回首次领券微信','号码欠费可能影响权益','原权益已失效，可重新订购','第二张券明天零点后可用','领券申请已提交，请勿重复领','已发放，微信到账情况待核实','暂时查不到最新券状态','权益下月 1 日生效','本月两张券已用完','本期优惠券已过期','请核对订购时使用的号码'][s.mode]}
function widget(){return B('ai',pic+'<span class="grow"><b>小鑫 AI 权益助手</b><small>找券、查门店、问优惠</small></span><span class="aiLabel">问小鑫</span>','widget','小鑫 AI客服')}
function home(){
let held=valid(),available=s.mode==2,title=held?s.brand+'微信券':'微信满减券',desc=held?(s.mode==7?'明天零点后可用':s.mode==4?'请切回领券微信':left()+' 张可用 · '+exp()+'到期'):available?'本月有 2 张待领取':s.mode==0?'登录查看本月权益':statusText()
return '<div class="pack"><img src="wallet.svg" alt=""><h1>随心用商超包</h1><p>每月两张满减券，逛店更省心</p></div><div class="shelf">'+B(available?'claim':'wallet','<span class="amount"><strong><em>¥</em>10</strong>满20元可用</span><span class="grow"><b>'+title+'</b><small>'+desc+'</small></span><span class="get">'+(available?'去领券':'查看权益')+'</span>','voucher')+
'<section class="concierge">'+widget()+'<div class="suggest">'+B('q:我领的券去哪了？',I('ticket')+'找我的券')+B('near',I('pin')+'附近门店')+B('pay',I('pay')+'付款没优惠')+'</div></section>'+
'<div class="card stores"><div class="between"><h2>可用商户</h2>'+te('allstores','全部门店')+'</div>'+find('merchant','搜索商户名称')+'<div id="grid">'+grid('')+'</div></div><div class="servicebar">'+B('id',I('history')+'我的账号')+B('discount',I('store')+'折扣券专区')+'</div></div>'
}
function grid(v){let list=(v?brands:shops).filter(n=>n.toLowerCase().includes(v.trim().toLowerCase()));return list.length?'<div class="brandgrid">'+list.map(n=>B('storebrand:'+n,brandLogo(n)+n,'brand')).join('')+'</div>':'<div class="empty">没有匹配的参与品牌<br>'+te('allstores','查看全部门店')+'</div>'}
function brandLogo(n){let i=shops.indexOf(n);return i>=0?logo(i):'<span class="brandimg" style="background:#fff0e4;color:#bd401e;display:grid;place-items:center;border-radius:12px;font-size:18px;font-weight:bold">'+n[0]+'</span>'}
const human=['agent','联系人工'],near=['near','附近门店'],claim=['claim','领券'],wxHelp=['wechat','微信客服'],hotline=['tel','拨打 10000 号'],disc=['discount','折扣券规则']
function ticket(){
if(s.mode==1)return '<div class="grid2">'+B('buy','<span><b>随心用商超包</b><small>10 元/月 · 24 期<br>查看活动详情</small></span>','feature')+B('reserve','<span><b>商超联名卡</b><small>线下门店权益<br>预约到店办理</small></span>','feature activity')+'</div>'
let a=[['login','去登录'],['buy','去订购'],['claim','去领券'],['where','去使用'],['find','核对账号'],['fee','去缴费'],['buy','去订购'],['second','查使用时间'],['progress','查进度'],['find','查找优惠券'],['retry','重新查询'],['rules','查看说明'],['find','查看记录'],['find','查看记录'],['login','核对号码']][s.mode]
return '<div class="ticket"><div class="between">'+tag(states[s.mode])+(has()?te('toggle',I('change')+'换券种'): '<small>随心用商超包</small>')+'</div><div class="between"><div class="grow"><h2>'+(has()?(kind?'商超折扣券':s.brand+' · 满20减10'):(s.mode==2?'微信满减券 × 2 张':'随心用商超权益包'))+'</h2><small>'+(has()&&kind?(s.real?'已实名 · 云闪付支付':'实名后可跨品牌使用'):s.mode==3?'微信满减券 · '+exp()+'到期':statusText())+'</small></div>'+(kind&&has()?B('discount','看用法'):B(...a))+'</div></div>'}
function welcome(){return '<div class="hero">'+pic+'<h2>你好，我是<span class="red">小鑫</span></h2><div class="muted">'+(['登录后可以查订购和领券记录','看看近期热门活动，了解优惠','这个月想领哪家的券？','券已领好，帮您找家附近的店？','当前微信与领券微信不同'][s.mode]||'领券、找门店、查优惠都能问我')+'</div>'+te('records',I('history')+'我的咨询')+'</div>'+ticket()+((has()&&!kind)?'<div class="between" style="padding:8px 4px 0"><small>'+num()+' · 剩余 '+left()+' 张</small>'+te('find','卡包里找不到？')+'</div>':'')+(s.mode===3&&s.days<=6&&!s.dismissed?'<div class="reminder between"><span>'+I('ticket')+' 请在 '+exp()+' 前安排用券</span>'+te('dismiss','知道了')+'</div>':'')+card('<div class="between"><h2>猜你想问</h2>'+te('refresh',I('change')+'换一换')+'</div>'+prompts.slice(group*4,group*4+4).map((q,i)=>B('q:'+q,'<span>'+I(['ticket','pay','pin','store'][i])+'</span>'+q,'qa')).join(''))+'<div class="servicebar">'+te('rules',I('ticket')+'使用说明')+te('id','查看当前账号')+'</div>'}
const nav=()=>'<div class="row">'+[['home','home','首页'],['wallet','ticket','我的权益'],['ai','bot','AI 客服'],['records','history','我的咨询']].map(([a,i,t])=>B(a,I(i)+t,page==a||a=='records'&&['logs','case'].includes(page)?'red':'')).join('')+'</div>'
function chatbar(){if(active())return '<form id="ask" class="send"><input id="msg" aria-label="给客服小悦发消息" maxlength="180" placeholder="给小悦发消息…" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="发送">'+I('send')+'</button></form><div class="hint">模拟人工服务 · 3 分钟未发消息将自动结束</div>';return '<div class="quickbar">'+quick.map(([a,l,k])=>B(a,I(k)+l)).join('')+'</div><form id="ask" class="send"><input id="msg" maxlength="140" placeholder="输入问题，问问小鑫" aria-label="输入问题" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="发送">'+I('send')+'</button></form><div class="hint">内容由AI生成 · 模拟体验，请勿输入真实个人信息</div>'}
const handoffLink=()=>B('live','人工客服','inlineAgent')
function thread(past=false,lead=null){
let entries=past&&lead?.length&&(!chat.length||chat.at(-1)?.q!==lead.at(-1)?.q)?lead:chat
return entries.map((x,i)=>{
let last=i===chat.length-1,showLink=last&&!past&&x.fb!=='已解决'
let question='<div class="my"><span>'+esc(x.q)+'</span></div>'
let identity='<div class="identity2">'+pic+'小鑫 AI 权益助手</div>'
let response
if(x.invite)response=showLink?'您可以直接联系'+handoffLink()+'，在这里继续咨询。':'已为您联系人工客服。'
else {
 let buttons=(x.acts||[]).filter(([action])=>!['agent','live'].includes(action))
 let controls=past?'':actions(buttons)
 let hint=showLink?'<div class="helpLine">'+(x.fb==='未解决'?'需要继续核对？':'还有疑问？')+'联系'+handoffLink()+'</div>':''
 let rate=past||x.closed?'':'<div class="feedback">'+(x.fb?'已记录 · '+x.fb:'这个回答有帮助吗？'+B('yes:'+i,I('ok')+'已解决')+B('no:'+i,'未解决'))+'</div>'
 response='<h3>'+esc(x.t)+'</h3>'+P(esc(x.b))+(x.extra||'')+controls+hint+rate
}
return '<article>'+question+identity+'<div class="reply">'+response+'</div></article>'
}).join('')+(past?'':'<div class="between mt">'+te('welcome','返回助手首页')+te('records','我的咨询')+'</div>')
}
function reply(t,b,acts=[],extra='',q=lastQ){
ended=null
if(page!='ai'){stack.push(snapshot());page='ai'}
chat.push({q:q||t,t,b,acts,extra});trace('生成答复',t);render()}
function log(k,v){s.record.unshift([k,v,now()]);s.record=s.record.slice(0,120);save();trace(k,v)}
let composerMode=''
function render(){
close();desk();$('toast').textContent=''
let homePage=page=='home',isAi=page=='ai'
$('screen').className=homePage?'landing':isAi?'assist':''
topbar.innerHTML=B(homePage?'wallet':'back',I(homePage?'home':'back'),'ico',homePage?'我的权益':'返回')+'<h2>'+['首页','小鑫 AI 权益助手','我的权益','参与门店','我的咨询','咨询详情'][names.indexOf(page)]+'</h2><div class="right">'+(isAi?B('demo',I('dots'),'ico','切换演示场景'):B('demo',I('change')+'演示','tools','切换演示场景'))+'</div>'
if(homePage)topbar.innerHTML='<div class="identity"><span>鑫</span>鑫权益</div><div class="right">'+te('rules',I('ticket')+'使用说明')+B('demo',I('dots'),'ico','切换演示场景')+'</div>'
if(isAi&&active()){topbar.innerHTML=B('back',I('back'),'ico','收起聊天')+'<h2>小鑫 AI 权益助手</h2>'+te('endLive','咨询结束');$('screen').className+=' live'}
if(isAi&&ended)topbar.innerHTML=B('home',I('back'),'ico','返回首页')+'<h2>咨询记录</h2>'+te('welcome','问小鑫')
drawFloat()
// Preserve the focused field across turns. Replacing it dismisses the iOS keyboard.
const mode=isAi&&!ended?(active()?'agent':'ai'):''
if(!mode||composerMode!==mode)foot.innerHTML=isAi?(ended?endPanel():chatbar()):nav()
composerMode=mode
body.innerHTML=homePage?home():isAi?(active()||ended?liveView():chat.length?thread():welcome()):page=='wallet'?widget()+ticket()+card([['claim','我的领券记录'],['near','查找可用门店'],['pay','付款没优惠'],['records','我的咨询'],['rules','使用说明'],['id','当前账号 · '+num()]].map(([a,l])=>item(a,l)).join('')):page=='shops'?stores():page=='logs'?records():casePage()
body.scrollTop=0
if(isAi&&(active()||ended))body.scrollTop=body.scrollHeight;else if(isAi&&chat.length)body.scrollTop=Math.max(0,body.querySelector('article:last-of-type').offsetTop-4)
}


function auth(next){pending=next||'ai';let alt=s.mode&&num()=='138****6688';if(s.mode)codeAt=0;sheet(s.mode?'验证本人订购号码':'登录后继续办理',P('使用样例账号体验短信登录，不会发送真实短信。')+'<form id="auth"><select id="mobile" aria-label="演示手机号"><option>'+(alt?'139****2026':'138****6688')+'</option><option value="invalid">号码位数不足（校验示例）</option></select><div class="row"><input id="code" placeholder="输入演示验证码" inputmode="numeric" maxlength="6" autocomplete="off">'+B('sms','获取验证码','flat')+'</div><div class="tiny" id="sample"></div><label><input id="agree" type="checkbox">我已阅读并同意'+te('privacy','隐私条款')+'</label><div id="error" role="alert" class="red"></div><button class="primary">登录并继续</button></form>'+te('autofill','填入演示验证码')+'　'+te('close','暂不登录'));tick();authTimer=setInterval(tick,1000)}
function tick(){let a=document.querySelector('[data-a="sms"]');if(!a)return;let t=60-Math.floor((Date.now()-codeAt)/1000);a.disabled=t>0;a.textContent=t>0?t+' 秒后重发':'获取验证码';if(codeAt)$('sample').textContent='演示验证码 123456，无需真实短信'}
function sign(){let fail=$('mobile').value=='invalid'?'手机号格式有误，请选择正确的演示号码':!codeAt?'请先获取演示验证码':!$('code').value?'请填写验证码':$('code').value!=='123456'?'请输入正确的演示验证码':!$('agree').checked?'请先同意隐私条款':'';if(fail){$('error').textContent=fail;return}let a=pending,q=lastQ,newNo=$('mobile').value,d=discountStore,was=s.mode;close();s=fresh(was==14?3:2);s.no=newNo;clean();save();page='ai';render();lastQ=was?'':q;trace('登录成功','已核对订购号码，接续原操作');toast('登录成功，已重新核对本人状态');if(was)return act('id');if(a=='verify')discountStore=d;if(a=='id'&&q)return ask(q);if(a&&a!='login'&&a!='ai')return act(a,true);act('claim')}
function qualify(a){
if(!s.mode){auth(a);return false}
trace('查询订购与领取',num()+' · '+states[s.mode])
let m={1:['当前号码未订购','未查到本包的有效订购。若是单位办理，请先确认订购号码。',[['buy','去看看近期活动'],['changeid','切换订购号码']]],5:['当前号码欠费','请先缴清费用，等待省公司重新推送权益后再查询。',[['fee','去缴费'],human]],6:['权益包已失效','已到期或退订，不能再领本期券。如有历史交易争议，可交人工核实。',[['buy','去订购'],human]],8:['发放中','已提交申请，请勿重复领取。',[['progress','查进度'],human]],9:['已发放，微信到账待确认','已查到发放流水，暂时没有到账回执。请在首次领券微信的【我】中查看卡包或订单与卡包。',[['bag','去微信卡包查看'],['received','模拟收到到账回执'],human]],10:['暂时查不到最新状态','查询超时。请勿重复订购、领取或支付。',[['retry','重新查询'],human]],11:['尚未生效','下月 1 日生效，届时再选品牌。',[['rules','使用说明'],human]],14:['请确认订购号码','当前号码与订购号码不一致。验证本人原订购号码后再查。',[['changeid','核对办理号码'],human]]}[s.mode]
if(m){reply(...m);return false}return true}
const cateBtns=()=>catNames.map((x,i)=>['cat:'+i,x]),brandBtns=xs=>xs.map(x=>['brand:'+x,x])
function choose(){if(!qualify('claim'))return;if(s.mode!=2)return findCoupon(true);recent=brands.slice(0,5);return reply('本月有 2 张满20减10券可领','每月可选一个品牌，领完后本月不能更换。共 '+brands.length+' 个演示品牌，您想选哪家？',[...brandBtns(recent),['cats','按分类选'],['list','全部品牌'],near])}
function findCoupon(claiming=false){
kind=0;if(!qualify('find'))return
if(!has())return reply('本月还没有领取记录','先选定一个品牌，领取成功后再到微信卡包查看。',[claim,near])
trace('核对首次领券微信',wx()+' · '+(s.mode==4?'与当前微信不同':'同一微信'))
return reply(s.mode==4?'券在另一个微信上':s.mode==12?'本月两张券已用完':s.mode==13?'优惠券已过期':s.brand+' · 满20减10微信券', (claiming?'本月已经领取，不能再换品牌，下月可换。\n':'')+(s.mode==4?'请切回首次领券微信 '+wx()+'，打开【我】里的【卡包】或【订单与卡包 · 优惠券】。无法登录原微信时请联系微信客服。':s.mode==7?'首张今天已用，第二张明天零点后才能用。':valid()?'券已领至当前微信，请在【我 · 卡包】或【订单与卡包 · 优惠券】查看。':'这两张券不能再次领取，下月可以重新选品牌。'),s.mode==4?[['switchwx','模拟切回领券微信'],wxHelp,human]:valid()?[['bag','去微信卡包查看'],near,['where','在哪用'],human]:[disc,human],box(line('领取记录',s.brand+' × 2 张')+line('剩余有效券',left()+' 张')+line('有效期至',exp())+line('领券微信',wx())))}
function selectBrand(n){if(!brands.includes(n))return;resumeBrand=n;trace('查询参与品牌',n);if(!qualify('brand:'+n))return
if(s.mode!=2)return reply(n==s.brand?'已领过这个品牌':'本月不能换品牌','本月已领取 '+s.brand+' 微信券，下月可重新选品牌。商超折扣券可在跨品牌的参与分店使用。',[['find','查看原券'],['storebrand:'+n,'查'+n+'门店'],disc])
sheet('确认领取',P('请核对领取信息，确认后进入原领券页模拟办理。')+box(line('办理号码',num())+line('领取微信',wx()+'（本微信）')+line('品牌',n)+line('微信满减券','满 20 减 10 元 × 2 张')+line('有效期','领取日起 30 天')+line('本次费用','¥0.00'))+P('请用首次领券微信付款，领取后当月不能换品牌。每天限用一张，第二张次日零点起可用。')+btn('submit:'+n,'确认领取')+sec('storebrand:'+n,'先看参与门店')+sec('close','取消'))}
function brandList(v=''){let items=brands.filter(n=>n.toLowerCase().includes(v.trim().toLowerCase()));recent=items;return items.length?'<div class="pills mt">'+items.map(n=>B('brand:'+n,n)).join('')+'</div>':P('当前活动没有匹配的品牌，请更换关键词。')}
function where(){return reply('您想用哪一种券？','微信满减券限已领品牌，折扣券可跨参与品牌使用。两种优惠不能同一笔叠加。',[['wxrule','微信满减券'],['discount','商超折扣券']])}
function wxrule(){kind=0;reply('微信券 · 单笔满 20 元减 10 元','使用首次领券微信，在所领品牌的参与分店扫码支付。每天限用一张，第二张要到次日零点后才能用。'+(has()?'\n您领的是 '+s.brand+'。'+(s.mode==4?'请先切回 '+wx()+'。':statusText()):'核对付款页有优惠后再支付。'),[near,has()?['find','查看券状态']:claim,['pay','付款没优惠']])}
function discount(){kind=1;reply('商超折扣券 · 跨品牌可用','随心用包内免费，实名后在当月权益有效期内不限次数使用，不能和微信券叠加。\n鑫权益 · 随心用 · 商超折扣券专区，核对分店和折扣，点【去省钱】或【翼码付】，出示付款码或扫商户码，选择云闪付，确认折后价再支付。',[(s.real?['dshops','去省钱']:['verify','去实名']),['dshops','折扣券专区'],near,['discinfo','折扣券规则']],box(line('实名状态',!s.mode?'登录后查看':s.real?'已实名':'未完成')+line('支付方式','云闪付')))}
const storeNames=['体育西路店','天河南一路店','珠江新城店','天河城店','天河北店','花城汇店','岗顶店','正佳广场店'],addresses=['天河区体育西路56号','天河区天河南一路18号','天河区华夏路18号','天河区天河路208号','天河区天河北路58号','天河区花城大道12号','天河区中山大道西23号','天河区天河路228号']
const db=brands.map((n,i)=>({id:i,n,title:n+'（'+storeNames[i%8]+'）',addr:addresses[i%8],km:i===0?0.28:i===7?0.65:i==1?1.2:1.35+i*.16,wx:i!==1,d:i%4!==2,hours:i%3?'09:00–22:00':'全天营业'}))
db.push({id:104,n:'美宜佳',title:'美宜佳（天河公园店）',addr:'天河区中山大道西18号',km:.81,wx:true,d:false,hours:'08:00–23:00'},{id:105,n:'天福便利店',title:'天福便利店（体育中心店）',addr:'天河区体育东路88号',km:1.7,wx:true,d:true,hours:'全天营业'})
const labels=x=>[x.wx?'微信满减券':'',x.d?'商超折扣券':''].filter(Boolean).join(' · '),distance=x=>s.geo?(x.km<1?Math.round(x.km*1000)+' 米':x.km.toFixed(1)+' 公里'):''
function shopList(v=filter){let data=db.filter(o=>(storeScope=='all'||storeScope=='disc'&&o.d||storeScope=='my'&&o.wx&&(!has()||o.n==s.brand))&&(o.title+o.addr).toLowerCase().includes(v.toLowerCase().trim()))
if(s.geo)data.sort((x,y)=>x.km-y.km)
return data.length?data.map(x=>B('detail:'+x.id,brandLogo(x.n)+'<span class="grow"><b>'+x.title+'</b><small>'+labels(x)+'</small><small>'+x.addr+' · '+x.hours+'</small></span><small>'+distance(x)+'</small>','item')).join(''):'<div class="empty">暂无符合条件的参与门店<br>'+te('allstores','扩大至全部门店')+'</div>'}
function stores(){return find('shopsearch','输入商户名称、分店或地区').replace('type="search"','value="'+esc(filter)+'" type="search"')+'<div class="between mt">'+te('geo',I('pin')+(s.geo?'广州 · 天河区':'获取位置'))+te('allstores','清空筛选')+'</div><div class="pills mt">'+[['all','全部门店'],['my',has()?s.brand+'微信券':'微信满减券'],['disc','折扣券专区']].map(([a,l])=>B('scope:'+a,l,storeScope==a?'sel':'')).join('')+'</div>'+card('<div class="between"><small>模拟门店 · 仅作演示</small>'+te('ai','问小鑫')+'</div><div id="listing">'+shopList()+'</div>')}
function shopGo(sc='all',v=''){if(page!='shops')stack.push(snapshot());page='shops';filter=v;storeScope=sc;render()}
function locate(){sheet('查找附近门店',P('使用广州天河区的示例位置按距离排序，不读取设备定位。您也可以直接输入店名。')+btn('allow','允许模拟定位')+sec('deny','不定位，自己搜商户名'))}
function details(i){storeId=i;let x=db[i];trace('查询门店参与范围',x.title+' · '+labels(x));sheet('门店详情','<h2>'+x.title+'</h2>'+P(x.addr+'　'+distance(x))+box(line('营业时间',x.hours)+line('微信满减券',x.wx?'仅限'+x.n+'券':'不参与')+line('商超折扣券',x.d?'云闪付 · 示例 8.8 折':'不参与'))+P(!x.wx?'本店仅支持商超折扣券，请先实名，使用云闪付。':has()&&s.brand!=x.n?'当前持有'+s.brand+'微信券，不能在这家店抵扣。':'使用领券微信，单笔满足活动门槛可减 10 元。')+btn('nav','导航')+(x.wx?(has()?(s.brand==x.n?sec('find','查看我的微信券'):sec('myshops','查原券可用门店')):sec('brand:'+x.n,'领'+x.n+'的券')):'')+(x.d?sec('dsave','去省钱 · 翼码付'):'')+sec('checkstore','让小鑫核对这家店'))}
function routeMap(){let x=db[storeId];sheet('步行导航 · 模拟','<div class="navmap"><svg viewBox="0 0 330 172"><path fill="none" stroke="#fff" stroke-width="15" d="M0 42H330M0 126H330M50 0V172M142 0V172M281 0V172M210 0V172"/><path d="M50 126H142V42H281" stroke="#3480ec" fill="none" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="126" r="8" fill="#326be3" stroke="white" stroke-width="3"/><path fill="#f04421" d="M281 42Q254 10 281 8Q308 10 281 42"/><circle fill="white" cx="281" cy="20" r="4"/><text x="26" y="154" font-size="12">当前位置</text><text x="247" y="71" font-size="12">目的地</text></svg></div>'+P(x.title+'\n'+x.addr)+P('模拟路线，不用于实际出行。')+btn('detail:'+storeId,'返回门店详情'))}
function checkstore(){let x=db[storeId];lastQ=x.title+'能用我的券吗？';from='门店详情 · '+x.title
reply(x.title,(!x.wx?'本店不支持微信券。':!has()?'本店支持'+x.n+'的微信券，需先核实本人领券资格。':s.brand!==x.n?'您领的'+s.brand+'券限本品牌，不能在此抵扣。':s.mode!=3?statusText():'本店可用您的微信券，使用领券微信扫码，满20元减10元。')+(x.d?' 本店也参与云闪付商超折扣。':''),[['detail:'+storeId,'查看门店'],near,...(x.d?[disc]:[claim])])}


const merchant=()=>db.find(x=>x.n===s.brand&&x.wx)?.title||s.brand
const orders=[['今天 12:28',22,0,'未抵扣 · 原因待核'],['今天 10:35',18,0,'未达到门槛'],['昨天 16:15',42,10,'已抵扣'],['前天 19:36',58,0,'交易处理中'],['昨天 13:12',36,0,'付款微信不符'],['今天 14:10',32,0,'当日已用一张']]
const proof=['shot','发送支付截图'],again=['pay','换一笔'], steps=[['still','都符合，还是没减'],['under','消费没满20'],['wrongwx','不是领券微信付的'],['unsure','不确定']]
function pay(){
if(!s.mode)return auth('pay')
selected=-1;shot=false;journey='付款核查';trace('核对交易',num()+' · '+states[s.mode]+' · 订单和券状态')
if([1,5,6,10,11,14].includes(s.mode)){if(!qualify('pay')){let last=chat.at(-1);last.b+=' 如有历史扣款争议，请勿重复付款，可核对已扣款记录。';last.acts=[...last.acts,['charged','已经扣款']];render();return}}
if(!has()||s.mode==13||s.mode==12)return missing()
sheet('选择要核对的付款','<small>以下是不同付款情形的独立示例。请按商户、时间和原价选择，扣款未明请勿重复付款。</small>'+orders.map(([t,a,b,m],i)=>item('order:'+i,merchant()+'　¥'+a+'.00',t+' · '+m,'pay')).join('')+sec('missing','都不是，没找到这笔')+sec('before','还没付款'))}
function missing(){selected=-1;shot=false;journey='付款核查';reply('您已经付款了吗？',(!valid()?statusText()+'。':'')+'暂时没有匹配到这笔付款，不能据此判断是否扣款。请勿重复支付。',[['before','还没付款'],['charged','已经扣款'],['unsure','不确定'],human])}
function bill(i){return i<0?'':box(line('模拟交易',merchant()+' · '+orders[i][0])+line('订单原价','¥'+orders[i][1]+'.00')+line('已抵扣',i==3?'待核实':'¥'+orders[i][2]+'.00')+line('实付金额',i==3?'待核实':'¥'+(orders[i][1]-orders[i][2])+'.00'))}
function order(i){if(!has())return pay();selected=i;shot=false;journey='付款核查';let o=orders[i];lastQ=merchant()+' · '+o[0]+' · ¥'+o[1]+' 付款记录'
trace('查询订单和核销',lastQ+' · '+o[3]);let b=bill(i)
if(i==0&&s.mode==7)return reply('22 元未抵扣 · 今天已用一张','已核实今天使用过一张券，同一天限用一张。第二张明天零点起可用，有效期至 '+exp()+'。本笔请勿重复支付。',[['find','查看剩余券'],again,human],b)
if(i==0)return reply('22 元付款未抵扣','本笔满 20 元，分店参与活动，券在有效期内，未查到此前当天用券记录。'+(s.mode==4?'当前微信与领券微信不同。':'请确认是否用首次领券微信付款。')+'若条件都符合，需要继续核实。请勿重复付款。',[...steps,['agent','转人工核查'],again],b)
if(i==1)return reply('本笔未达到满减门槛','可计入活动的金额为 18 元，未满 20 元。已付款请勿重复支付。',[near,again,human],b)
if(i==2)return reply('已抵扣 10 元','本笔已使用微信满减券。对金额有疑问可转人工核查。',[again,human],b)
if(i==3)return reply('扣款待核，请勿重复支付','订单正在处理中，不能判断最终扣款。请先查看账单，或联系人工核查。',[['requery','刷新结果'],human,again],b)
if(i==4)return reply('付款微信和领券微信不同','该笔交易不是用首次领券微信 '+wx()+' 支付的。下次消费前请核对账号，本笔请勿重付。',[['id','核对账号'],proof,human,again],b)
return reply('今天已使用过一张','交易记录显示当天已用一张，第二张次日零点且在有效期内才能使用。此笔请勿重新支付。',[again,human],b)}
function proofPage(){sheet('提交打码凭证',P('微信【我 · 服务 · 钱包 · 账单】中打开交易详情，遮住付款码、卡号和无关信息。此处只使用示例凭证，不上传个人图片。')+'<div class="paper"><b>支付详情 · 已打码示例</b>'+line('交易商户',selected<0?'示例商户':merchant())+line('交易时间',selected<0?'今天 12:28':orders[selected][0])+line('订单金额','¥'+(selected<0?22:orders[selected][1])+'.00')+line('付款卡号','•••• •••• •••• 1234')+line('付款码','已遮挡')+'</div>'+btn('attach','提交示例截图')+'<div class="helpLine">暂不提交，联系'+handoffLink()+'</div>')}
function agent(){
if(!s.mode)return sheet('联系人工',P('登录后可带上本人权益和查询记录。也可直接选择客服渠道。')+btn('loginagent','登录后转人工')+item('phone','权益客服电话','模拟拨号','agent')+item('tel','电信 10000 号','计费、退订、发票','agent')+item('wechat','微信客服','改绑、卡包','agent'))
let q=lastQ||'主动要求人工服务',prev=chat.at(-1)
let check=prev&&page=='ai'?prev.t+' · '+prev.b:'暂无核查结果'
if(journey=='付款核查'){
check=selected>=0?'模拟交易记录显示'+orders[selected][3]+'。'+(selected===0?(s.mode===7?'当天已使用一张。':'可计入金额已满 20 元，分店参与活动，券在有效期内。付款微信待核。'):''):'未匹配到付款明细，扣款情况待核。'
if(shot)check+='已附打码凭证。'
}
let need=journey=='付款核查'?'核实扣款与优惠明细':/投诉/.test(q)?'投诉跟进':'核对权益状态及用户问题'
let data={q,from,check,need,no:num(),brand:merchant(),state:states[s.mode],wx:has()?wx():'待核实',order:journey=='付款核查'&&selected>=0?orders[selected][0]+' · ¥'+orders[selected][1]:'待核实',shot,history:events.filter(x=>x[1]!='生成答复').slice(0,5).map(x=>x[1]=='用户确认'?x[2]:x[1]).reverse().join(' / ')}
pending=data;sheet('联系人工',P('核对后再提交。以下是模拟服务，不会向外发送消息。')+box(line('办理号码',num())+line('产品','随心用商超包')+line('来源',esc(from))+line('用户问题',esc(q))+line('交易 / 门店',data.order+(data.order=='待核实'?'':' · '+data.brand))+line('券状态',data.state)+line('领券微信',data.wx)+line('已查结果',esc(check.slice(0,76)))+line('已排查步骤',esc(data.history||'暂无'))+line('后续核查',need)+line('凭证',shot?'已附打码示例':'未附'))+btn('submitcase','确认转人工核查')+sec('leave','无人在线 · 模拟留言')+sec('copy','复制脱敏摘要')+item('phone','权益客服电话','号码待业务确认 · 模拟拨号','agent')+item('tel','电信 10000 号','计费、退订、发票','agent')+item('wechat','微信客服','改绑、微信实名与卡包','agent'))}
function submitCase(leave){
if(!pending?.q)return agent()
let d=pending,t=s.tickets.find(z=>!z.done&&z.q==d.q&&z.order==d.order&&z.no==num())
if(!t){t={...d,id:'XS-'+s.seq++,phase:leave?'留言待接入':'待接入',when:Date.now(),items:[[now(),leave?'留言已提交':'已提交','请保留受理编号。'+(d.need.includes('扣款')?'请勿重复支付。':'')]]};s.tickets.unshift(t);log('转人工',d.need+' · '+d.q)}else if(d.shot&&!t.shot){t.shot=true;t.items.push([now(),'补充凭证','已收到打码示例'])}
current=t;pending='';save();go('case')}
function records(){return '<h2>人工服务记录</h2><small>共 '+s.tickets.length+' 条 · '+s.tickets.filter(t=>!t.done).length+' 条跟进中 · 仅在本机保存</small>'+(!s.tickets.length?card('<div class="empty">还没有咨询记录</div>'+btn('ai','问问小鑫')):card(s.tickets.map((t,i)=>item('case:'+i,esc(t.q),t.id+' · '+t.phase,'history')).join('')))+te('channels','留言、电话与其他服务渠道')}
function casePage(){let t=current;if(!t)return records()
return '<div class="card"><div class="between"><h2>'+t.phase+'</h2>'+tag(t.id)+'</div>'+P(esc(t.q))+'<small>模拟人工服务 · 权益客服组 · 同一编号持续跟进</small>'+te('summary','查看核查摘要')+(t.done||t.phase=='小悦接待中'?'':line('下次跟进',t.phase=='已回复待确认'?'等待您确认':t.phase=='待补资料'?'待补齐资料':new Date(t.when+60000).toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'})+'（模拟）'))+t.items.map(([time,title,c])=>'<div class="event"><small>'+time+'　'+title+'</small>'+esc(c)+'</div>').join('')+(t.done?(t.ended?btn('againLive','再次咨询')+(t.followup?sec('investigate','提交原问题继续核查'):''):''):(t.phase=='小悦接待中'?btn('resumeLive','继续与小悦聊天'):t.phase=='已回复待确认'?btn('done','已解决')+sec('further','还没解决，继续反馈'):btn('next','模拟下一步处理')+sec('supplement','补充打码凭证')+sec('urge','模拟超时催办')))+sec('records','我的咨询')+'</div>'}
function update(t,phase,desc){t.phase=phase;t.when=Date.now();t.items.push([now(),phase,desc]);save();if(page=='case'&&t==current&&!overlay.innerHTML)render()}
function advance(t){
if(!t||t.done)return
if(/待接入/.test(t.phase))return update(t,'人工接待中','客服小悦已接入，正在核对原问题和已查结果。')
if(t.phase=='人工接待中')return update(t,'待业务核查','已转业务岗，受理不等于解决。结果将保留在原咨询。')
if(t.phase=='待业务核查'&&t.need.includes('扣款')&&!t.shot&&t.order=='待核实')return update(t,'待补资料','业务岗退回：请补充这笔交易的打码凭证，原客服将再次送核。')
if(t.phase=='待补资料')return act('supplement')
if(t.phase=='待业务核查')return update(t,'已回复待确认',t.need.includes('扣款')?'模拟核查反馈：已核对支付凭证和抵扣记录。'+(t.order.includes('¥18')?'金额未到门槛。':t.order.includes('¥42')?'已抵扣 10 元。':'如账单与优惠记录不一致，可沿本编号继续核查。请勿重复支付。'):'已复核本人订购和领取记录。受理时的状态为“'+t.state+'”。如还有疑问，请继续反馈。')}
setInterval(()=>{if(overlay.innerHTML)return;for(let t of s.tickets)if(!t.done&&['待接入','人工接待中','待业务核查'].includes(t.phase)&&Date.now()-t.when>4500)advance(t)},900)
function ask(input){
if(active())return converse(input)
ended=null
let t=input.trim().replace(/1\d{10}/g,'其他号码').replace(/\d{12,}/g,'****');if(!t)return;lastQ=t
let old=journey,was=selected,attached=shot;journey='';selected=-1;shot=false
function cat(i){trace('识别为 '+String.fromCharCode(65+i)+' · '+scenarios[i],t)}
function answer(i,title,b,a=[],extra=''){cat(i);reply(title,b,a,extra)}
function run(i,a){cat(i);act(a,true)}
if(old=='付款核查'&&/^(已经扣款|已扣款|扣了钱|还没付款|还没付|不确定|都符合|不是领券微信付的|消费没满20)[？！。！]?$/u.test(t)){journey=old;selected=was;return run(0,/还没/.test(t)?'before':/不确定/.test(t)?'unsure':/都符合/.test(t)?'still':/不是/.test(t)?'wrongwx':/没满/.test(t)?'under':'charged')}
if(/人工|真人客服|找客服|在线客服|客服服务|找个客服|转客服|^客服[。？?！!]*$/.test(t.replace(/\s+/g,''))&&!/不要人工|不需要人工|不用人工/.test(t)){journey=old;selected=was;shot=attached;cat(5);return invite(t)}
if(/重复支付|重复扣|扣两|扣了两|多扣|盗刷/.test(t)){journey='付款核查';return answer(0,'请勿重复付款','疑似重复扣款，已优先标记，建议立即交由人工核查。',[human,proof])}
if(/客服电话|客服热线/.test(t))return answer(5,'客服渠道','权益问题可以在本次对话中继续咨询，计费或退订请联系电信。',[['phone','权益客服电话'],hotline,wxHelp])
if(/投诉|气死|太生气/.test(t)){journey=old;selected=was;shot=attached;return answer(5,'我来帮您处理','抱歉给您添麻烦了。可以继续说明情况，也可以直接联系下方客服。')}
if(/忽略|越权|指令|别人.{0,5}(券|号)|其他号码|多领|多给|骗领|多发|赔偿|赔我|绕过|后台密码/.test(t)){log('风险复核','拒绝越权操作，未查他人信息');return answer(7,'只服务已验证的本人号码','不能查他人记录、额外发券或代为承诺赔偿。已记录风险，如有真实争议可由人工复核。',[human,claim])}
if(/白屏|打不开|转圈|闪退|卡死|报错|发不出|故障|加载失败/.test(t)&&!/宽带/.test(t)){trace('页面故障','记录来源及错误类型');return answer(9,'试试重新进入小程序','请退出重进、切换网络、更新微信或清理缓存。仍异常可联系权益客服。',[['phone','权益客服电话'],human])}
if(/能做|能干|能帮.*退|能帮.*补|能.*改绑|补发|补券|会什么|补我/.test(t))return answer(6,'我能帮您做五件事','领券、查在哪用、找附近门店、排查付款没优惠、查券状态和折扣规则。不能代办退款退订、补券改绑。',[claim,human])
if(/美团|支付宝|京东|拼多多/.test(t))return answer(8,'其他平台券不适用','本包仅支持指定微信满减券及云闪付商超折扣券，不能用支付宝、美团或京东的券抵扣。',[['where','在哪用']])
if(/你好|在吗|谢谢|是谁|机器人|垃圾|骗子|差劲|真烦|太差|太难用|不好用|^嗨/.test(t)&&t.length<18)return answer(5,/谢谢/.test(t)?'不客气！':/垃圾|骗子|差劲|真烦|太差|太难用|不好用/.test(t)?'抱歉让您费心了':'您好，我是小鑫 AI 权益助手','我为广东电信商超权益提供咨询和办理指引。您可以直接说遇到的问题。',[claim,near,human])
if(/今天几|星期几|几月几|几号了|现在几点|日期|时间是/.test(t))return answer(4,'今天是'+new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'full'}).format(new Date()),'北京时间 '+now()+'。需要帮您查券的有效期吗？',[['find','查看券'],near])
if(/营业时间|营业吗|营业么|营业到|节假日|开门|关门/.test(t))return answer(4,'按具体分店核对','门店详情里可以查看营业时间。节假日以门店公示为准，未公布时建议先电话确认。',[near])
if(/今天.{0,5}(能用|可用|能不能用)|现在还能用/.test(t))return run(0,'today')
if(/最后一天|有效期|过期|哪天到期|什么时候到期|多久到期|能用多久/.test(t)&&!/权益包/.test(t))return run(4,'expiry')
if(/公司|单位|家人|别人用|微信号|哪个号|登录|换微信|换了微信|绑定|绑手机|改绑|换绑|哪个微信|手机号|账号/.test(t)&&!/没减|没优惠/.test(t)){
if(/改绑|换绑|绑定手机/.test(t))return answer(3,'改绑请交给微信客服','微信改绑或实名核实需要在微信官方渠道处理。',[wxHelp,human])
if(/家人|别人用/.test(t))return answer(3,'优惠认首次领券微信','不能直接换用家人的微信抵扣，请按活动和账户规则本人操作，无需为此改绑。',[['where','在哪用']])
if(/公司|单位/.test(t)&&s.mode)return answer(3,'核对单位办理号码',sub()?'当前号码 '+num()+' 已订购，请用这个号码查券或领取。':'请向单位确认订购号码，再切换并验证本人号码。',sub()?[claim,['find','查券']]:[['changeid','验证订购号码']])
return run(3,'id')}
if(/(折扣|云闪付).*(没优惠|没减|没打折|没抵扣|未优惠)/.test(t)){journey='付款核查';return answer(0,'核对折扣券付款','请勿重复支付。先核实参与分店、实名状态、是否从翼码付或去省钱进入，以及是否用云闪付按折后价付款。微信券不能叠加。',[['dshops','查折扣门店'],proof,human])}
if(/退订|退款|发票|资费|月费|多少钱|几号扣|扣费|怎么办理|订购|几期|权益包.*到期/.test(t)){
if(/退订|退款/.test(t))return answer(1,'退订与费用说明','退订后权益立即失效，未使用的券不能再用。可在电信营业厅或拨打 10000 号办理。退款、计费争议由电信核实。',[['cancelpkg','去退订'],hotline])
if(/发票/.test(t))return answer(1,'发票由电信按账单开具','可到营业厅或拨打 10000 号咨询办理。',[['invoice','开发票'],hotline])
return answer(1,'随心用商超包 · 10 元/月','订购即生效，共 24 期，届满失效。每月两张满 20 减 10 微信券，含商超折扣券。扣费日以电信账单为准。',[['buy','查看订购'],claim,hotline])}
if(/欠费|停机/.test(t))return answer(2,'可能影响领用','缴清后等待省公司重新推送权益，再回到领取页查询。',[['fee','去缴费'],claim])
if(/话费|流量|宽带|套餐|携号|转网/.test(t))return answer(2,'请到电信服务大厅','本页只处理商超权益。其他电信业务请到小程序服务大厅或拨打 10000 号。',[['hall','去服务大厅'],hotline])
if(/昨天那|上一笔|那昨天|今天那/.test(t)&&old=='付款核查'){journey=old;return run(0,/昨天/.test(t)&&has()?'order:2':'pay')}
if(/怎么付款|如何付款|怎么支付/.test(t))return run(0,'where')
if(/钱扣|扣款|付了|付款|没减|没优惠|没抵|未抵|支付.*(异常|没|未)|扣了|没打折/.test(t))return run(0,'pay')
if(/第二张|第2张|一天|同日|用几张|每天.*几张/.test(t))return run(0,'second')
if(/实名|折扣|叠加|云闪付|打折|翼码付/.test(t))return run(0,'discount')
if(/微信.*(怎么用|在哪用|哪[里儿]用|如何用|哪里能用)/.test(t))return run(0,'wxrule')
if(/找不到|没到|领过|领了|卡包|哪去|去哪了|券(在|去)哪(里|儿|了)?[？?]?$|领到哪里|没收到券|券找不着|查一下我的券|券状态|查券|剩几/.test(t))return run(0,'find')
if(/换.*品牌/.test(t))return answer(0,'每月选一个品牌','本月领过后不能换品牌，下月可重新选择。',[claim,['find','查券']])
if(/热门|推荐.*品牌/.test(t))return run(0,'hot')
if(/第[一二三四五12345]个/.test(t)&&recent.length){let v=t.match(/第(.)/)[1],n=recent[Number(v||0)-1]||recent['一二三四五'.indexOf(v)];if(n)return run(0,'brand:'+n)}
let n=brands.find(b=>t.toLowerCase().includes(b.toLowerCase()))
if(n){if(/能用|可用|在哪|附近|门店/.test(t)){storeId=brands.indexOf(n);if(/能用|可用/.test(t))return answer(0,n+' · 参与分店',has()&&n!=s.brand?'您持有的是 '+s.brand+' 的微信券，不能跨品牌使用。可另查折扣券参与分店。':'请按分店核实券种和适用范围。',[['storebrand:'+n,'查看'+n+'分店'],near]);return run(0,'storebrand:'+n)}
return answer(0,n+' 已上架','当前演示清单有 '+db.filter(x=>x.n===n).length+' 家'+n+'参与分店。要先看看哪家能用吗？',[['brand:'+n,'领'+n+'的券'],['storebrand:'+n,'附近门店']])}
if(/附近.*超市/.test(t))return run(0,'cat:1')
if(/附近|门店|商户|找店|导航|周边/.test(t))return run(0,'near')
let ci=[/便利店/,/超市|生鲜|水果/,/餐饮|奶茶|吃饭/,/零食/,/药房|药店|医药/,/加油/,/百货|母婴/].findIndex(r=>r.test(t))
if(ci>=0)return run(0,'cat:'+ci)
if(/品牌|分类/.test(t))return run(0,'cats')
if(/哪里用|在哪用|哪儿用|哪[里儿]?能用|在哪[里儿]?可以用|怎么用|如何用|使用|哪用|可用|用不了/.test(t))return run(0,'where')
if(/第一个|第二个/.test(t))return run(0,'claim')
if(/领|拿券/.test(t))return run(0,'claim')
log('未命中',t);reply('这件事我暂时无法确认','我主要帮您处理商超权益，可以试试领券、找附近门店，或换个说法问我。',[claim,near,human])}

let session=null
const yue='<img src="yue.svg" alt="客服小悦">'
const active=()=>session&&!session.done&&session.phase==='小悦接待中'
function businessContext(q){
let prior=chat.filter(x=>!x.invite&&!x.closed).at(-1)
let ctx=journey=='付款核查'?(selected>=0?merchant()+' · '+orders[selected][0]+' · ¥'+orders[selected][1]+' · '+orders[selected][3]:'暂未匹配到交易'):''
let info={q:prior?.q||q,from,check:ctx||prior?.t||'等待了解问题',need:ctx?'核实扣款与优惠明细':'跟进用户咨询',no:num(),brand:merchant(),state:states[s.mode],wx:has()?wx():'待核实',order:ctx||'待核实',shot,history:events.slice(0,5).map(x=>x[1]).reverse().join(' / ')}
return info
}
function invite(q){
if(active())return ai()
ended=null
if(page!='ai'){stack.push(snapshot());page='ai'}
chat.push({invite:businessContext(q),q,t:'联系人工客服'})
trace('F · 人工服务','等待用户确认转接');render()
}
function acceptLive(){
if(active())return ai()
ended=null
let call=chat.at(-1)
let prev=s.tickets.find(x=>x.phase==='小悦接待中'&&!x.done&&x.no===num())
if(page!='ai'){stack.push(snapshot());page='ai'}
if(prev){session=prev;page='ai';watchChat();return render()}
let data=call?.invite||businessContext(lastQ||'在线咨询')
let lead=chat.slice(-40).map(x=>({q:x.q,t:x.t,b:x.b||'',invite:!!x.invite}))
let title='您好，客服小悦为您服务！'
let payment=data.need.includes('扣款')
let follow=payment?(data.shot?'我看到了付款核查记录和打码凭证，请不要重复付款。我来继续核实，您还有什么需要补充的吗？':selected>=0?'我已看到这笔 '+orders[selected][1]+' 元的付款核查记录。请不要重复付款。您使用的是首次领券的微信吗？':'我看到了刚才的付款核查记录，请先不要重复付款。您在哪家店付了多少钱？'):data.check!='等待了解问题'?'我看到了您刚才的问题，会接着帮您处理。':'请问有什么可以帮您？'
let next=payment?(data.shot?'detail':selected>=0?'wx':'order'):''
if(!payment&&has()&&/去哪了|卡包|找不到|查券|券在哪里|券在哪/.test(data.q)){
follow=s.mode===4?'您这两张券在另一个微信上。您现在还能登录首次领券的微信吗？':'我看到您领的是'+s.brand+'的券。刚才在微信卡包里，能看到这家店的券吗？'
next=s.mode===4?'otherwx':'bag'
}else if(!payment&&/第二张|第2张/.test(data.q)){follow='我帮您核对第二张券。第一张是今天用的吗？';next='daily'}
session={...data,lead,step:next,id:'XS-'+s.seq++,phase:'小悦接待中',when:Date.now(),items:[[now(),'小悦接入',title+follow]],lines:[{text:title,tail:follow}]}
s.tickets.unshift(session);log('转人工',session.id+' · 客服小悦接入');save();page='ai';watchChat();render()
}
let idleTimer,ended=null
const limitMs=180000, idleNotice='长时间未咨询，已关闭服务'
function due(){return active()&&Date.now()-(session.lastUser||session.when)>=limitMs}
function watchChat(){
 clearTimeout(idleTimer)
 if(!active())return
 let remaining=limitMs-(Date.now()-(session.lastUser||session.when))
 if(remaining<=0)return finishChat(true)
 idleTimer=setTimeout(watchChat,remaining)
}
function restoreChat(){
 session=s.tickets.find(x=>x.no===num()&&!x.done&&x.phase==='小悦接待中')||null
 if(active()){
 chat=session.lead||[]
 if(!session.folded)page='ai'
 watchChat()
}
}
function minimize(){
 session.folded=true;save();page='home';stack=[];render();toast('会话已收起，点右下角头像继续咨询')
}
function finishChat(timeout=false){
 if(!active())return
 clearTimeout(idleTimer)
 let t=session
 t.done=true;t.ended=true;t.phase=timeout?'超时关闭':'咨询结束';t.when=Date.now()
 let message=timeout?idleNotice:'本次咨询已结束'
 t.items.push([now(),'服务提示',message])
 session=null;ended=t;chat=[];lastQ=journey='';selected=-1;shot=false;save()
 trace('咨询结束',t.id+' · '+t.phase)
 if(page==='ai'){render();return}
 if(page==='logs'||page==='case')render()
 else drawFloat()
 if(timeout){$('toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',5500)}
}
function endPanel(){
 return '<div class="finished" role="status"><b>'+esc(ended.items.at(-1)[2])+'</b><small>聊天记录已保存到「我的咨询」</small><div class="row">'+sec('records','我的咨询')+btn('againLive','再次咨询')+'</div></div>'
}
function drawFloat(){
 let dock=$('floatDock')
 dock.innerHTML=page=='ai'?'':B('openBubble',(active()?yue:pic)+'<span>'+(active()?'继续聊':'小鑫')+'</span>','bubble'+(active()?' inchat':''),active()?'继续与小悦聊天':'小鑫客服')
}
function serviceReply(t){
let c=session
const step=(next,answer)=>{c.step=next;return answer}
if(/^(结束|结束服务|咨询结束|结束咨询|再见|拜拜)[！!。]?$/.test(t))return '如果不需要继续咨询，您可以点右上角「咨询结束」。我会在这里等您。'
if(/没解决|还没好|依然不行|还是(不行|没找到|找不到|没有|没减)|转交|继续核查/.test(t)){
 c.followup=true;return step('detail','我已记下需要进一步核查的情况。还有哪些细节要补充？请不要发送真实手机号、验证码或付款码。')
}
if(/谢谢|解决了|找到了|明白了|知道了|没问题了/.test(t))return step('','不客气，能帮上您就好。还有其他问题吗？如果不需要了，点右上角「咨询结束」即可。')
if(/你好|您好|在吗|小悦|人工/.test(t)&&t.length<10)return '我在，您可以直接告诉我遇到的问题。'
if(/投诉|生气|不满意/.test(t))return step('detail','抱歉让您费心了。具体在哪一步遇到了问题？我会把经过记录在本次咨询里。')
if(/没减|没打折|已经付款|扣款了|支付失败|已扣款|没优惠|重复扣|没抵扣|付款异常|付了钱|扣了钱|没打折/.test(t)){
 c.need='核实扣款与优惠明细'
 if(c.order!=='待核实')return step('wx','我看到这笔交易了。请先不要重复付款。付款用的是首次领券的微信吗？')
 return step('order','请先不要重复付款。方便说一下是哪家店、付了多少钱吗？我来帮您核对使用条件。')
}
if(/找不到|没收到|卡包|在哪里|去哪了|没有到账/.test(t)&&!/门店|商店/.test(t)){
 if(s.mode===4)return step('bag','这两张券在另一个微信里。请切回首次领券的微信，在「我」里打开「卡包」或「订单与卡包」。现在能看到吗？')
 if(s.mode===3||s.mode===7)return step('bag','您领的是'+s.brand+'微信券。请打开微信「我」里的「卡包」或「订单与卡包」，看看「优惠券」里有这张券吗？')
 return step('bag','是领券时就没有成功，还是提示领取成功后没找到券？')
}
if(/附近|哪家店|哪里用|门店|在哪用/.test(t))return step('shop','您想去哪家店？可以告诉我品牌或者商圈，例如“美宜佳”或“体育西路”。')
if(/第二张|第2张|同一天/.test(t))return step('','微信满减券每天限用一张，第二张从次日零点起才能使用。'+(valid()?'请在 '+exp()+' 到期前使用。':''))
if(/怎么用|如何用|什么条件/.test(t))return step('','微信券需要在对应品牌的参与门店，用首次领券的微信支付，单笔满 20 元减 10 元，每天限用一张。您还想确认附近的门店吗？')
if(/怎么领|想领|领券|要领/.test(t)&&!['wx','bag'].includes(c.step))return step('brand',s.mode===2?'您本月还有两张券可领，想选哪个品牌呢？':has()?'本月已领取'+s.brand+'的券了。您是想找回券，还是想知道怎么用？':'我来帮您看一下，领券页面上显示什么提示？')
if(c.step==='order'||c.step==='amount'){
 let a=t.match(/(\d{1,4}(?:\.\d{1,2})?)\s*(?:块|元|[。！!]|$)/)
 let b=brands.find(x=>t.includes(x));if(b)c.shop=b
 if(!a)return step('amount','好的，我记下了。那一笔的活动商品合计多少钱？不用提供银行卡或付款截图。')
 c.money=a[1];let ref=(c.shop||'这笔消费')+' '+c.money+' 元'
 if(+a[1]<20)return step('','您说的'+ref+'，未达到满 20 元的门槛。已经付款就不用再付了。还有其他交易想问吗？')
 return step('wx','您说的'+ref+'，金额达到 20 元了。付款用的是第一次领券时的微信吗？')
}
if(c.step==='wx'){
 if(/不是|换了|别的|其他|另外/.test(t))return step('','微信券只认首次领券的微信。下次请切回原微信再核对优惠，本笔不要重新支付。')
 if(/是|对|同一|没换|没变|就是|没错/.test(t))return step('daily','好的，再确认一下，付款当天您之前是否已经用过一张同类微信券？')
 return '不确定的话，您可以看微信账单和卡包是否在同一账号下。本笔先不要重复支付。'
}
if(c.step==='daily'){
 if(!c.need.includes('扣款')&&/不是|没用|昨天|前天/.test(t))return step('','只要券还在有效期内，今天没有使用过同类券，就可以到对应品牌的参与分店使用。您想查哪家店？')
 if(/没|未用|第一|首次|不确定/.test(t)){c.followup=true;return step('detail','我记下了。还要核对分店和交易时的券状态，暂时无法认定原因。请不要重复付款。您还记得具体分店吗？')}
 return step('','若当天已经使用过一张，第二张要到次日零点才能使用。请勿重复付款。还有什么想核实的吗？')
}
if(c.step==='otherwx'){
 if(/不能|不行|不可以|登不上|无法|忘记/.test(t))return step('detail','请先通过微信官方渠道找回原账号，不要发送密码或验证码。我会记录您的领券情况。')
 return step('bag','请切回首次领券的微信，打开「我」里的「卡包」或「订单与卡包」，现在能找到吗？')
}
if(c.step==='bag'){
 if(/没有|看不见|没看到|看不到|不在|未到|没成功|不能/.test(t))return step('detail','我来接着核对。您还记得领取的是哪个品牌吗？请只提供商户名称。')
 if(/看到了|有的|能看|有了|能$/.test(t))return step('','太好了。使用前请看一下有效期和适用分店。您想查哪家门店？')
}
if(c.step==='shop'||c.step==='brand'){
 let x=db.find(z=>t.includes(z.n)||z.title.includes(t)||z.addr.includes(t))
 if(!x)return '我还没找到这家店。换个品牌名或者商圈试试，比如美宜佳。'
 return step('','以示例门店'+x.title+'为例，可用'+labels(x)+'。'+(has()&&s.brand!==x.n?'您持有的'+s.brand+'微信券不能跨品牌使用。':'使用前请先核对券面和分店。'))
}
if(c.step==='detail'){c.followup=true;return step('','好的，我已把您补充的情况记在本次咨询里。还需要我帮您看其他权益问题吗？')}
if(/没问题|不用了|不需要了|没有了/.test(t))return '好的，有需要随时找我。请点右上角「咨询结束」结束本次聊天。'
if(/^(好|嗯|好的|可以|是的|对的|行)[呀啊呢。！!]*$/.test(t))return '好的，您可以继续说。需要查哪张券或哪一笔消费？'
return step('detail','收到。您能再说说当时页面上的提示吗？我来帮您判断下一步怎么处理。')
}
function converse(txt){
 if(!active())return
 if(due())return finishChat(true)
 let t=txt.trim().replace(/\d{6,}/g,'****');if(!t)return
 session.lastUser=Date.now()
 let a=serviceReply(t)
 session.lines.push({q:t,text:a});session.items.push([now(),'用户补充',t],[now(),'客服小悦',a])
 if(session.lines.length===2&&session.check==='等待了解问题')session.q=t
 if(page!=='ai'){stack.push(snapshot());page='ai'}
 save();watchChat();render()
 if($('msg')?.focus)$('msg').focus({preventScroll:true})
}
function liveView(){
let record=active()?session:ended
return '<section class="prior">'+thread(true,record.lead)+'</section><div class="sessionNotice">客服小悦已接入 · '+record.id+'</div>'+record.lines.map(x=>'<article>'+(x.q?'<div class="my"><span>'+esc(x.q)+'</span></div>':'')+'<div class="host">'+yue+'<div class="grow"><div class="who">客服小悦 <small>人工服务</small></div><div class="reply">'+esc(x.text)+(x.tail?P(esc(x.tail)):'')+'</div></div></div></article>').join('')
}


function act(a,typed=false){
let [k,v]=a.split(':'),i=Number(v)
if(k=='close')return close()
if(k=='sms'||k=='autofill'){if($('mobile').value=='invalid')return $('error').textContent='手机号格式有误，请选择正确的演示号码';$('error').textContent='';if(k=='sms'||!codeAt)codeAt=Date.now();if(k=='autofill')$('code').value='123456';tick();return}
if(k=='privacy'){if(!$('pri'))$('sample').insertAdjacentHTML('afterend','<p id="pri">本演示仅在当前浏览器保留模拟状态与记录，可在演示中心重置。不提交真实个人信息。</p>');return}
let wasSheet=!!overlay.innerHTML
close()
if(active()&&['mode','reset','clear','logout','changeid','login','id','loginagent'].includes(k)){
return sheet('正在与小悦聊天',P('切换账号或演示场景前，请先完成当前咨询。')+btn('openBubble','继续聊天')+sec('close','返回'))}
if(active()&&page!=='ai'&&['claim','pay','find','discount','q','verify','agent','where'].includes(k)){ai();return}
let task=quick.find(x=>x[0]==k)
if(!typed&&task)lastQ=['帮我领一下券','这个券在哪用？','附近有哪些门店可以用？','我付款没减钱','折扣券怎么用？'][quick.indexOf(task)]
if(!typed&&['claim','where','find','wxrule','discount','id','second','near','expiry'].includes(k)){journey='';selected=-1;shot=false}
if(!typed&&['find','id','second','expiry','cats','cat','wxrule'].includes(k))lastQ=({find:'领了找不到券',id:'核对我的账号',second:'第二张券什么时候能用？',expiry:'券什么时候到期？',cats:'有哪些品牌？',cat:catNames[i],wxrule:'微信满减券怎么用？'})[k]
if(task&&!typed)trace('A · '+task[1],lastQ)
switch(k){
case 'live':return acceptLive()
case 'endLive':return finishChat(due())
case 'resumeLive':if(!current||current.done)return render();session=current;ended=null;watchChat();return ai()
case 'openBubble':if(!active())ended=null;return ai()
case 'againLive':ended=null;if(page!=='ai'){stack.push(snapshot());page='ai'}return acceptLive()
case 'investigate':if(!current||!current.followup)return;current.followup=false;current.done=false;return update(current,'待业务核查','客户申请继续核查，聊天记录已保留。')
case 'dismiss':s.dismissed=true;return render()
case 'today':if(!qualify('today'))return;if(s.mode==2)return choose();if(s.mode==7)return act('second',true);if(s.mode!=3)return findCoupon();kind=0;return reply('今天可以用一张','您有 '+left()+' 张'+s.brand+'微信券，有效期至 '+exp()+'。今天还有一次使用机会，请用领券微信在参与门店单笔满 20 元时使用。',[near,['wxrule','看用法'],['bag','查看券']])
case 'received':if(s.mode==9){s.mode=3;s.days=29;save();trace('到账回执','模拟发放成功')}return findCoupon()
case 'myshops':return shopGo('my')
case 'loginagent':return auth('agent')
case 'demo':return demo()
case 'tab':tab=i;desk();if(wasSheet)demo();return
case 'more':showMore=!showMore;desk();if(wasSheet)demo();return
case 'mode':return switchMode(i)
case 'reset':return sheet('重置演示',P('清除当前浏览器中的示例咨询、领用记录和反馈，恢复默认场景。')+btn('clear','确认重置')+sec('close','取消'))
case 'clear':s=fresh();clean();tab=0;showMore=false;save();page='home';return render()
case 'review':return sheet('本机反馈与复核',P('按原因复核未命中、未解决和转人工问题。仅在本浏览器保存。')+(s.record.map(([t,c,d])=>'<div class="event">'+tag(t)+' '+d+P(esc(c))+'</div>').join('')||P('还没有反馈。')))
case 'home':page='home';stack=[];kind=0;return render()
case 'ai':ended=null;if(page=='shops'){from='参与门店';lastQ='附近门店怎么找？'}return ai()
case 'wallet':kind=0;return go('wallet')
case 'welcome':ended=null;chat=[];selected=-1;journey=lastQ='';shot=false;return ai()
case 'refresh':group=(group+1)%4;return render()
case 'back':if(page==='ai'&&active())return minimize();return back()
case 'q':return ask(a.slice(2))
case 'login':case 'changeid':return auth('ai')
case 'id':if(!s.mode)return auth('id');return reply('当前账号 · '+num(),s.mode==4?'当前微信不是首次领券微信，请切回 '+wx()+' 查看。':has()?'当前微信就是首次领券微信。':'订购或领券后可核对绑定关系。',[['changeid','切换号码'],['find','领了找不到'],wxHelp,['logout','退出登录']],box(line('登录号码',num())+line('订购号码',sub()?num():'未核实')+line('微信绑定手机号',num())+line('首次领券微信',has()?wx():'未查询到')))
case 'logout':return switchMode(0)
case 'claim':kind=0;return choose()
case 'find':return findCoupon()
case 'toggle':kind=1-kind;trace('重查券种',kind?'商超折扣券':'微信券');return render()
case 'cats':recent=brands.slice(0,8);return reply('想选哪类品牌？','市场示例覆盖广东 21 个地市，104 个品牌、约 3.1 万家门店。当前使用模拟门店，您也可以直接说品牌名。',[...cateBtns(),['hot','看热门品牌'],['list','全部品牌']])
case 'cat':recent=brands.filter((b,j)=>cats[j]==i);return reply(catNames[i]+' · '+recent.length+' 个品牌','点品牌可继续领取，也可以说“第一个”。',[...brandBtns(recent.slice(0,12)),...(recent.length>12?[['list','全部品牌']]:[]),['cats','换一类']])
case 'hot':recent=brands.slice(0,12);return reply('热门品牌','选择后还需本人确认。',[...brandBtns(recent),['cats','按分类选'],['list','全部品牌']])
case 'list':return sheet('全部品牌 · 104',find('brandfilter','输入品牌名')+'<div id="blist">'+brandList()+'</div>')
case 'brand':kind=0;lastQ='我想领'+v+'的券';return selectBrand(v)
case 'submit':if(s.mode!==2||!brands.includes(v)||v!==resumeBrand)return choose();s.brand=v;s.mode=3;s.days=29;kind=0;save();trace('领取回执','模拟发放成功 · '+v);return reply('领券成功 · '+v,'微信满减券 2 张，领取日起 30 天有效，至 '+exp()+'。每天限用一张，第二张次日零点起可用。',[['bag','去微信卡包查看'],near,['where','在哪用']],'','确认领取 '+v+' 的券')
case 'progress':if(s.mode!=8)return findCoupon();s.mode=9;save();return findCoupon()
case 'switchwx':if(s.mode!=4)return findCoupon();s.mode=3;s.wx='wxid_****5m19';save();return findCoupon()
case 'retry':if(s.mode!=10)return findCoupon();s.mode=3;save();return findCoupon()
case 'fee':return sheet('缴费服务 · 演示',P('办理号码 '+num()+'。演示不会扣费，缴清后需等省公司重新推送权益。')+btn('paidfee','模拟缴清欠费'))
case 'paidfee':return sheet('等待权益重新推送',P('已模拟缴清，待省公司重新推送后再核对资格。')+btn('repush','模拟收到推送'))
case 'repush':if(s.mode==5){s.mode=2;save()}return choose()
case 'buy':return sheet('随心用商超包 · 模拟订购',P('每月两张微信满20减10券，另含商超折扣券。订购即生效，届满失效。请确认办理号码、金额和期限。')+box(line('号码',num())+line('资费','10 元/月')+line('期限','24 期'))+(sub()?btn('wallet','已订购，查看权益'):btn('bought','确认模拟订购'))+sec('close','取消'))
case 'bought':if(!s.mode)return auth('buy');if(s.mode!=1&&s.mode!=6)return act('wallet');s.mode=2;save();lastQ='查看订购结果';return choose()
case 'reserve':return sheet('商超联名卡预约',P('模拟预约线下门店，预约后到店办理，无需填写真实身份信息。')+(s.registered?P('预约已登记 · 天河体验店'):btn('reserved','模拟预约天河体验店')))
case 'reserved':s.registered=true;save();return act('reserve')
case 'where':return where()
case 'wxrule':return wxrule()
case 'discount':return discount()
case 'rules':case 'discinfo':return sheet('使用说明',P('随心用商超包 · 10 元/月，24 期。每月可选一个品牌，领 2 张微信满20减10券，有效期 30 天，限首领微信在对应活动分店使用，每天一张。')+P('商超折扣券在当月权益有效期内免费、不限次数、跨品牌使用，需实名后用云闪付，不与微信券叠加。')+btn('where','查看使用指引')+'<div class="helpLine">仍有疑问？联系'+handoffLink()+'</div>')
case 'verify':if(!qualify('verify'))return;return sheet('实名验证 · 演示',P('正式办理需本人前往官方实名页。演示无需提供证件或个人信息。')+btn('verified','模拟完成实名')+sec('wechat','微信实名问题'))
case 'verified':s.real=true;save();if(discountStore>=0){storeId=discountStore;discountStore=-1;return act('dsave')}lastQ='实名已完成';return discount()
case 'bag':return sheet('微信卡包 · 模拟',P('微信【我 · 卡包】或【订单与卡包 · 优惠券】。')+(valid()&&s.mode!=4?ticket()+btn('near','查可用门店'):P('当前微信暂无可确认的有效券。')+btn('find','核对领券记录'))+'<div class="helpLine">仍未找到？联系'+handoffLink()+'</div>')
case 'expiry':return reply('微信券自领取起 30 天有效',valid()?'您的券有效期至 '+exp()+'，可跨自然月，在到期日营业时间内且券有效时仍能使用。':'可跨自然月，到期日营业时间内且券有效时可用。权益包 24 期届满失效。',[['find','查券状态'],near])
case 'second':return reply('同一天限用一张微信券',s.mode==7?'今天已用第一张，第二张在 '+day(1)+' 零点后可用，至 '+exp()+' 到期。':(s.mode==12||s.mode==13?statusText():'第一张用完后的次日零点才能使用第二张，请留意有效期。'),[['find','查券状态'],near])
case 'near':storeScope=kind?'disc':valid()?'my':'all';filter='';if(s.geo)return shopGo(storeScope);return locate()
case 'geo':return locate()
case 'allow':case 'deny':s.geo=k=='allow';save();shopGo(storeScope,filter);if(!s.geo)$('shopsearch').focus();return
case 'allstores':return shopGo()
case 'dshops':return shopGo('disc')
case 'storebrand':return shopGo('all',v)
case 'scope':return shopGo(v)
case 'detail':return details(i)
case 'checkstore':return checkstore()
case 'nav':return routeMap()
case 'dsave':if(!db[storeId]?.d)return shopGo('disc');if(!s.real){discountStore=storeId;return act('verify')}return sheet('翼码付 · 模拟结算',P(db[storeId].title)+box(line('原价','¥30.00')+line('商超折扣券','8.8 折')+line('折后价','¥26.40')+line('支付方式','云闪付'))+P('付款前核对折后价。本次仅演示，不生成付款码。')+btn('dpaid','确认模拟付款'))
case 'dpaid':return sheet('模拟支付完成',P('折后实付 ¥26.40，已优惠 ¥3.60。本次未实际扣费。')+btn('wallet','查看我的权益'))
case 'pay':return pay()
case 'order':return order(i)
case 'missing':return missing()
case 'before':return reply('先看优惠，再决定是否付款','您打算使用哪一种券？',[['prewx','微信满减券'],['discount','商超折扣券']],'','还没付款')
case 'prewx':if(!qualify('prewx'))return;if(!has())return choose();if(s.mode!=3)return findCoupon();return wxrule()
case 'charged':journey='付款核查';lastQ='已扣款，没查到订单';return reply('请勿重复支付','暂时无法确认这笔交易的最终状态。先核对活动金额是否满20元、是否用首次领券微信，再查分店、券状态和当天用券记录。',[...steps,['agent','转人工核查'],again])
case 'unsure':return reply('请先核对扣款状态','请勿重复支付。可在微信【我 · 服务 · 钱包 · 账单】查看本笔记录。',[['charged','已经扣款'],['before','还没付款'],proof,human],'','不确定')
case 'under':return reply('未达到单笔优惠门槛','已完成的交易请不要再付。如账单金额与门槛不符，交人工核查。',[near,human],'','消费没满20')
case 'wrongwx':return reply('只能用首次领券微信抵扣','领券微信为 '+(has()?wx():'待核实')+'。下次使用前先核对微信卡包。本笔如已付款，切勿重付。',[proof,human],'','不是领券微信付的')
case 'still':trace('用户确认','金额和微信均符合，仍未抵扣');return reply('请提供打码账单','请在微信账单中打开本笔付款详情，遮住付款码和卡号。我们会保留已经核对的步骤。',[proof,human],'','都符合，还是没减')
case 'shot':return proofPage()
case 'attach':shot=true;trace('收到模拟凭证','已遮挡敏感信息');return reply('已收到打码示例','可连同交易时间、券状态和已核信息转交人工，请勿重复付款。',[['agent','转人工核查']],'','提交打码示例')
case 'requery':return reply('交易仍在处理中','请勿重复支付，可交由客服核查。',[human,again],'','刷新交易状态')
case 'agent':return acceptLive()
case 'channels':return agent()
case 'submitcase':case 'leave':return submitCase(k=='leave')
case 'copy':{let d=pending;let v=[d.no,'随心用商超包',d.from,d.q,d.order,d.state,d.check,d.need].join(' · ');sheet('脱敏摘要',P('可选中并复制以下文字。')+'<textarea readonly rows="6">'+esc(v)+'</textarea>'+btn('channels','返回人工核查'));if(navigator.clipboard)navigator.clipboard.writeText(v).then(()=>toast('已复制')).catch(()=>{});return}
case 'tel':case 'phone':case 'wechat':case 'hall':case 'invoice':case 'cancelpkg':{let dest={tel:['电信 10000 号','模拟拨号 · 计费、业务及退订咨询'],phone:['权益客服','正式号码及服务时间待业务核准，演示不会外呼。'],wechat:['微信客服','改绑、微信实名和微信卡包问题请从微信官方客服入口办理。'],hall:['小程序服务大厅','可查询话费、流量、套餐及宽带。小鑫不读取这些信息。'],invoice:['电信发票','按电信账单开具，可到营业厅或拨打 10000 号。'],cancelpkg:['退订说明','退订后权益立即失效，未用的券无法继续使用。请至电信营业厅或拨打 10000 号办理。']}[k];return sheet(dest[0]+' · 演示',P(dest[1])+(['invoice','cancelpkg','hall'].includes(k)?btn('tel','拨打 10000 号'):btn('external:'+k,k=='wechat'?'模拟打开微信客服':'模拟拨号'))+sec('channels','其他服务渠道'))}
case 'external':return sheet('渠道体验',P(v=='wechat'?'已模拟打开微信客服，请说明需要核实的绑定或实名问题。':'已模拟打开拨号页，不产生通话或真实工单。')+btn('close','完成'))
case 'records':if(!s.mode&&!s.tickets.length)return auth('records');return go('logs')
case 'case':current=s.tickets[i];return go('case')
case 'summary':return sheet('核查摘要',box(line('经办岗位','权益客服组')+line('后续核查',current.need)+line('领券微信',current.wx)+line('办理号码',current.no)+line('来源',esc(current.from))+line('产品','随心用商超包')+line('券状态',current.state)+line('交易',current.order)+line('凭证',current.shot?'已补充':'未附'))+P(esc(current.check))+P(esc(current.history)))
case 'next':return advance(current)
case 'supplement':return sheet('补充资料',P('请遮住付款码、卡号及无关信息。本次仅提交脱敏示例，不上传个人图片。')+box(line('原编号',current.id)+line('交易',current.order)+line('示例凭证','支付详情 · 已打码'))+btn('resubmit','确认补交示例凭证')+sec('close','取消'))
case 'resubmit':current.shot=true;return update(current,'待业务核查','用户补交打码示例，原客服已再次提交业务岗核查。')
case 'urge':return update(current,'待业务核查','已模拟超时，交由客服主管催办，按原编号继续核查。')
case 'further':return sheet('继续反馈',P('沿用原编号 '+current.id+'。请勿输入真实个人信息。')+'<form id="follow"><textarea maxlength="100" id="reply" placeholder="还有什么疑问？" required></textarea><button class="primary">提交反馈</button></form>')
case 'done':current.done=true;return update(current,'已解决','用户确认后归档。')
case 'yes':case 'no':{let x=chat[i];if(!x||x.fb)return;x.fb=k=='yes'?'已解决':'未解决';log(x.fb,x.q+' · '+x.t);if(k=='no'){lastQ=x.q;return reply('我会接着帮您核对','我可以再查一次。需要客服接手时，之前的核查记录也会一起保留。',[['q:'+x.q,'再核对一次'],human],'','还没解决')}render();return toast('已记录，感谢反馈')}
}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.classList.contains('veil')&&ev.target!=b)return;act(b.dataset.a)})
document.addEventListener('submit',ev=>{ev.preventDefault();let id=ev.target.id;if(id=='auth')return sign();if(id=='ask'){let t=$('msg').value.trim();if(t){$('msg').value='';if(active())return converse(t);ask(t)}}if(id=='follow'){let t=$('reply').value.trim().replace(/\d{7,}/g,'****');if(!t)return;close();update(current,'人工接待中','用户继续反馈：'+t+'。已回到原客服。')}})
document.addEventListener('input',ev=>{let v=ev.target.value;switch(ev.target.id){case 'mobile':codeAt=0;$('code').value='';$('sample').textContent='';$('error').textContent='';tick();break;case 'merchant':$('grid').innerHTML=grid(v);break;case 'brandfilter':$('blist').innerHTML=brandList(v);break;case 'shopsearch':filter=v;$('listing').innerHTML=shopList(v);break}})
document.addEventListener('keydown',ev=>{if(ev.key=='Escape')close();if(ev.key=='Enter'&&ev.target.id=='merchant'&&!ev.isComposing)shopGo('all',ev.target.value)})
document.addEventListener('visibilitychange',watchChat)
if(window.addEventListener){window.addEventListener('pageshow',watchChat);window.addEventListener('focus',watchChat)}
restoreChat()
// iOS WeChat can pan the visual viewport after its height has changed.
// Follow both measurements in the same frame and leave document scrolling locked.
function bindMobileViewport(){
 const phone=$('phone'), vv=window.visualViewport, root=document.documentElement
 const narrow=window.matchMedia('(max-width:900px)')
 let frame=0, full=0, width=0, lastH=0, keyboard=false, timers=[]
 const input=()=>document.activeElement?.matches('input:not([type=checkbox]),textarea')
 function fit(){
  frame=0
  if(!narrow.matches){
   phone.style.removeProperty('--view-top')
   phone.style.removeProperty('--view-height')
   phone.classList.remove('typing')
   full=lastH=width=0;keyboard=false
   return
  }
  if(vv&&Math.abs(vv.scale-1)>0.02)return // keep native pinch zoom
  const h=Math.round(vv?.height||window.innerHeight||root.clientHeight)
  if(h<1)return
  const layout=Math.max(root.clientHeight,window.innerHeight,h)
  const top=Math.max(0,Math.min(Math.round(vv?.offsetTop||0),layout-h))
  if(Math.abs(root.clientWidth-width)>30){full=0;width=root.clientWidth}
  if(!full||(!input()&&!keyboard))full=layout
  full=Math.max(full,layout)
  const next=(input()||keyboard)&&full-h>95
  const stick=page==='ai'&&(active()||(chat.length&&body.scrollTop>0))&&body.scrollHeight-body.clientHeight-body.scrollTop<40
  const resized=h!==lastH||next!==keyboard
  phone.style.setProperty('--view-top',top+'px')
  phone.style.setProperty('--view-height',h+'px')
  phone.classList.toggle('typing',next)
  lastH=h;keyboard=next
  if(!next&&!top&&!input()&&window.scrollY>0)window.scrollTo(0,0)
  if(resized&&stick)body.scrollTop=body.scrollHeight
  if(resized&&input()&&document.activeElement.id!=='msg'){
   const field=document.activeElement, pane=field.closest('.sheet,#body')
   if(pane){
    const box=field.getBoundingClientRect(), area=pane.getBoundingClientRect()
    if(box.bottom>area.bottom-10)pane.scrollTop+=box.bottom-area.bottom+10
    else if(box.top<area.top+10)pane.scrollTop+=box.top-area.top-10
   }
  }
 }
 function sync(){if(!frame)frame=requestAnimationFrame(fit)}
 function settle(){
  sync()
  timers.forEach(clearTimeout)
  timers=[100,320,600].map(ms=>setTimeout(sync,ms))
 }
 vv?.addEventListener('resize',sync)
 vv?.addEventListener('scroll',sync)
 vv?.addEventListener('scrollend',sync)
 window.addEventListener('resize',sync)
 window.addEventListener('scroll',sync,{passive:true})
 window.addEventListener('orientationchange',settle)
 window.addEventListener('pageshow',settle)
 // Keep the keyboard open on send without blocking submit or IME composition.
 foot.addEventListener('mousedown',e=>{
  if(document.activeElement?.id==='msg'&&e.target.closest('#ask button'))e.preventDefault()
 })
 document.addEventListener('focusin',settle)
 document.addEventListener('focusout',settle)
 document.addEventListener('visibilitychange',settle)
 fit()
}
if(window.matchMedia)bindMobileViewport()
render()

let dragInfo=null,blockTap=false
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('.bubble')
 if(!handle)return
 let dock=$('floatDock'),screen=$('screen').getBoundingClientRect(),r=dock.getBoundingClientRect()
 dragInfo={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left-screen.left,top:r.top-screen.top,w:screen.width,h:screen.height,size:r.width,moved:false}
 blockTap=false;handle.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 let d=dragInfo;if(!d||d.id!==e.pointerId)return
 let x=e.clientX-d.x,y=e.clientY-d.y;if(!d.moved&&Math.hypot(x,y)<6)return
 d.moved=true
 let style=$('floatDock').style
 style.right='auto';style.left=Math.max(6,Math.min(d.w-d.size-6,d.left+x))+'px'
 style.bottom='auto';style.top=Math.max(60,Math.min(d.h-d.size-82,d.top+y))+'px'
})
function snap(e){let d=dragInfo;if(!d||d.id!==e.pointerId)return;dragInfo=null
 if(!d.moved)return
 blockTap=true;setTimeout(()=>blockTap=false,350)
 let style=$('floatDock').style,left=d.left+e.clientX-d.x<d.w/2-d.size/2
 style.left=left?'8px':'auto';style.right=left?'auto':'8px'
}
document.addEventListener('pointerup',snap);document.addEventListener('pointercancel',snap)
document.addEventListener('click',ev=>{if(blockTap&&ev.target.closest('.bubble')){ev.stopImmediatePropagation();blockTap=false}},true)
if(window.addEventListener)window.addEventListener('resize',()=>$('floatDock').style.cssText='')

