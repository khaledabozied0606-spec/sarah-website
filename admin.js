(() => {
  const cfg = window.SARAH_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("PASTE_") && !cfg.supabaseAnonKey.includes("PASTE_");
  const client = ready && window.supabase ? window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey) : null;
  const loginBox=document.getElementById("loginBox"), dashboard=document.getElementById("dashboard");
  const error=document.getElementById("loginError");
  const loginButton=document.getElementById("loginButton");
  const fmt = value => value ? new Date(value).toLocaleString("ar-EG",{dateStyle:"medium",timeStyle:"short"}) : "—";
  if(!client){error.textContent="لوحة المتابعة لم تُربط بقاعدة البيانات بعد. راجع ملف README.";loginButton.disabled=true;return;}
  async function loadDashboard(){
    const {data:visits,error:vErr}=await client.from("visits").select("id,opened_at,response,response_at").order("opened_at",{ascending:false});
    if(vErr){error.textContent="تعذر تحميل البيانات: "+vErr.message;return;}
    const rows=visits||[];
    document.getElementById("visitCount").textContent=rows.length;
    const answered=rows.filter(x=>x.response);
    document.getElementById("responseCount").textContent=answered.length;
    document.getElementById("latestVisit").textContent=rows.length ? "آخر زيارة مسجلة: "+fmt(rows[0].opened_at) : "لا توجد زيارات مسجلة حتى الآن.";
    const container=document.getElementById("responses");container.innerHTML="";
    if(!answered.length){container.textContent="لسه مفيش ردود مسجلة.";return;}
    answered.forEach(row=>{
      const div=document.createElement("div");div.className="response-row";
      const label=row.response==="chance"?"ممكن ندي نفسنا فرصة ❤️":"حابة نتعرف على بعض أكتر.";
      const right=document.createElement("div");right.textContent=label;
      const left=document.createElement("div");left.className="muted";left.textContent="وقت الرد: "+fmt(row.response_at);
      div.append(right,left);container.appendChild(div);
    });
  }
  async function showSession(){
    const {data}=await client.auth.getSession();
    if(data.session){loginBox.classList.add("hidden");dashboard.classList.remove("hidden");await loadDashboard();}
    else{loginBox.classList.remove("hidden");dashboard.classList.add("hidden");}
  }
  loginButton.addEventListener("click",async()=>{
    error.textContent="جارٍ تسجيل الدخول…";
    const {error:e}=await client.auth.signInWithPassword({email:document.getElementById("email").value,password:document.getElementById("password").value});
    if(e){error.textContent="بيانات الدخول غير صحيحة أو حدث خطأ: "+e.message;return;}
    error.textContent="";await showSession();
  });
  document.getElementById("logoutButton").addEventListener("click",async()=>{await client.auth.signOut();await showSession();});
  document.getElementById("refreshButton").addEventListener("click",loadDashboard);
  showSession();
})();
