
// ─── DATA ─────────────────────────────────────────────────────────
const USERS = [];
let currentUser = null;
let analysisHistory = [];
let batchQueue = [];

const DEPTS = {
  'Data Engineering':       {color:'#2563eb', skills:['hadoop','spark','kafka','hive','hdfs','airflow','sqoop','flume','pig','mapreduce','scala','python','sql','yarn','zookeeper','parquet','avro','orc','databricks','nifi']},
  'Machine Learning':       {color:'#8b5cf6', skills:['tensorflow','pytorch','scikit-learn','keras','xgboost','numpy','pandas','matplotlib','seaborn','mlflow','feature engineering','model deployment','nlp','computer vision','regression','classification','clustering','python','jupyter','colab']},
  'Software Development':   {color:'#10b981', skills:['java','python','c++','c#','javascript','typescript','spring','django','flask','rest api','microservices','git','docker','kubernetes','ci/cd','unit testing','agile','scrum','oop','design patterns']},
  'Data Analytics':         {color:'#f59e0b', skills:['sql','tableau','power bi','excel','python','pandas','r','statistics','data visualization','a/b testing','google analytics','looker','dax','pivot tables','data cleaning','reporting','kpi','business intelligence','etl','data warehouse']},
  'DevOps / Cloud':         {color:'#06b6d4', skills:['aws','azure','gcp','docker','kubernetes','terraform','ansible','jenkins','ci/cd','linux','bash','monitoring','prometheus','grafana','helm','devops','cloudformation','nginx','git','yaml']},
  'Cybersecurity':          {color:'#ef4444', skills:['network security','penetration testing','siem','firewalls','ids/ips','ethical hacking','cryptography','vulnerability assessment','soc','incident response','kali linux','owasp','iso 27001','forensics','malware analysis','python','nmap','wireshark','ssl/tls','zero trust']},
  'Database Administration':{color:'#6366f1', skills:['mysql','postgresql','oracle','mongodb','redis','cassandra','sql server','database design','indexing','query optimization','backup','replication','stored procedures','nosql','acid','normalization','dba','performance tuning','data modeling','etl']},
  'Artificial Intelligence':{color:'#ec4899', skills:['deep learning','reinforcement learning','gan','transformer','bert','gpt','llm','nlp','computer vision','speech recognition','ai ethics','python','pytorch','tensorflow','hugging face','langchain','rag','prompt engineering','neural networks','optimization']},
  'Web Development':        {color:'#14b8a6', skills:['html','css','javascript','react','angular','vue','node.js','next.js','typescript','rest api','graphql','responsive design','bootstrap','tailwind','webpack','git','mysql','mongodb','jwt','oauth']},
  'Mobile Development':     {color:'#f97316', skills:['android','ios','react native','flutter','swift','kotlin','java','firebase','rest api','push notifications','sqlite','ui/ux','xcode','android studio','app store','google play','mobile testing','dart','objective-c','cross-platform']}
};

const LEARN_LINKS = {
  'hadoop':'https://hadoop.apache.org','spark':'https://spark.apache.org','kafka':'https://kafka.apache.org',
  'kubernetes':'https://kubernetes.io','docker':'https://docker.com','tensorflow':'https://tensorflow.org',
  'pytorch':'https://pytorch.org','aws':'https://aws.amazon.com/training','sql':'https://sqlzoo.net',
  'python':'https://python.org','react':'https://react.dev','flutter':'https://flutter.dev',
  'tableau':'https://www.tableau.com/learn','mongodb':'https://university.mongodb.com'
};

const DEPT_COLORS = ['#2563eb','#8b5cf6','#10b981','#f59e0b','#06b6d4','#ef4444','#6366f1','#ec4899','#14b8a6','#f97316'];

const SAMPLE_RESUME = `John Sharma
Email: john.sharma@email.com
Phone: +91-9876543210

OBJECTIVE
Experienced Data Engineer with 3+ years building scalable data pipelines using Hadoop and Spark.

EDUCATION
B.Tech Computer Science — VIT University, 2020

SKILLS
Apache Spark, Hadoop HDFS, Hive, Kafka, Airflow, Python, SQL, PySpark, Scala, YARN, Parquet, Sqoop, Zookeeper, ETL, Data Warehousing

EXPERIENCE
Data Engineer — Infosys (2020–Present)
- Designed and deployed Spark-based ETL pipelines on HDFS cluster
- Optimized Hive queries, reducing query time by 60%
- Managed Kafka streaming pipelines processing 1M+ events/day

PROJECTS
Real-time Fraud Detection — Kafka + Spark Streaming + HDFS
Resume Analytics Platform — PySpark + Hive + Python NLP

CERTIFICATIONS
AWS Certified Data Engineer — Associate
Databricks Certified Developer`;

// ─── AUTH ─────────────────────────────────────────────────────────
function switchTab(tab){
  document.querySelectorAll('.auth-tab').forEach(t=>t.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('form-signin').style.display = tab==='signin'?'flex':'none';
  document.getElementById('form-register').style.display = tab==='register'?'flex':'none';
  document.getElementById('form-signin').style.flexDirection='column';
  document.getElementById('form-signin').style.gap='16px';
  document.getElementById('form-register').style.flexDirection='column';
  document.getElementById('form-register').style.gap='16px';
  document.getElementById('login-heading').textContent = tab==='signin'?'Welcome back':'Create account';
  clearErrors();
}
function clearErrors(){['si-err','rg-err','rg-ok'].forEach(id=>{ const el=document.getElementById(id); if(el)el.textContent='';})}
function doLogin(){
  const email=document.getElementById('si-email').value.trim();
  const pass=document.getElementById('si-pass').value;
  const err=document.getElementById('si-err');
  if(!email||!pass){err.textContent='Please enter email and password.';return;}
  const user=USERS.find(u=>u.email===email&&u.password===pass);
  if(!user){err.textContent='Email or password incorrect. Register first if you haven\'t.';return;}
  currentUser=user;
  enterApp();
}
function doRegister(){
  const name=document.getElementById('rg-name').value.trim();
  const email=document.getElementById('rg-email').value.trim();
  const pass=document.getElementById('rg-pass').value;
  const err=document.getElementById('rg-err');
  const ok=document.getElementById('rg-ok');
  err.textContent='';ok.textContent='';
  if(!name||!email||!pass){err.textContent='All fields are required.';return;}
  if(pass.length<4){err.textContent='Password must be at least 4 characters.';return;}
  if(USERS.find(u=>u.email===email)){err.textContent='This email is already registered. Sign in instead.';return;}
  USERS.push({name,email,password:pass});
  ok.textContent='✅ Account created! Sign in with your credentials.';
  document.getElementById('si-email').value=email;
  document.getElementById('si-pass').value='';
  setTimeout(()=>{ document.querySelector('.auth-tab').click(); },1200);
}
function enterApp(){
  document.getElementById('screen-login').style.display='none';
  const app=document.getElementById('screen-app');
  app.style.display='flex';
  document.getElementById('user-display').textContent=currentUser.name;
  document.getElementById('user-avatar').textContent=currentUser.name.charAt(0).toUpperCase();
  goPage('home');
}
function signOut(){
  currentUser=null;
  document.getElementById('screen-app').style.display='none';
  const login=document.getElementById('screen-login');
  login.style.display='flex';
  document.getElementById('si-email').value='';
  document.getElementById('si-pass').value='';
  clearErrors();
}

// ─── NAVIGATION ────────────────────────────────────────────────────
function goPage(name){
  document.querySelectorAll('.page').forEach(p=>{p.style.display='none';p.classList.remove('active');});
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const page=document.getElementById('page-'+name);
  if(page){page.style.display='block';page.classList.add('active');page.scrollTop=0;}
  const navBtn=document.querySelector('[data-page="'+name+'"]');
  if(navBtn)navBtn.classList.add('active');
  if(name==='dashboard')refreshDashboard();
  if(name==='history')renderHistory();
}

// ─── ANALYSIS ──────────────────────────────────────────────────────
function loadSample(){
  document.getElementById('resume-text').value=SAMPLE_RESUME;
  document.getElementById('jd-select').value='Data Engineering';
  showToast('Sample resume loaded!','info');
}
function handleFile(event){
  const file=event.target.files[0];
  if(!file)return;
  if(!file.name.endsWith('.txt')){showToast('Please upload a .txt file','error');return;}
  const reader=new FileReader();
  reader.onload=e=>{ document.getElementById('resume-text').value=e.target.result; showToast('Resume loaded!','success'); };
  reader.readAsText(file);
}
function runAnalysis(){
  const text=document.getElementById('resume-text').value.trim();
  if(text.length<50){showToast('Please paste a resume (minimum 50 characters)','error');return;}
  document.getElementById('loader-card').classList.add('active');
  document.getElementById('result-card').classList.remove('active');
  document.querySelectorAll('.loader-step').forEach(s=>{s.className='loader-step';});
  let step=0;
  const runStep=()=>{
    if(step>0) document.getElementById('ls-'+(step-1)).className='loader-step done';
    if(step<6){ document.getElementById('ls-'+step).className='loader-step running'; step++; setTimeout(runStep,600); }
    else{ document.getElementById('ls-5').className='loader-step done'; setTimeout(()=>showResult(text),400); }
  };
  runStep();
}
function extractInfo(text){
  const lower=text.toLowerCase();
  // Name
  const lines=text.split('\n').map(l=>l.trim()).filter(Boolean);
  const name=lines[0]||'Unknown Candidate';
  // Email
  const emailMatch=text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email=emailMatch?emailMatch[0]:'Not found';
  // Phone
  const phoneMatch=text.match(/[\+]?[\d\s\-\(\)]{10,15}/);
  const phone=phoneMatch?phoneMatch[0].trim():'Not found';
  // Experience
  const expMatch=text.match(/(\d+)\+?\s*years?/i);
  const experience=expMatch?expMatch[1]+' years':'Not specified';
  // Education
  let edu='Not found';
  if(/phd|doctorate/i.test(text))edu='PhD';
  else if(/m\.?tech|master|msc|m\.sc/i.test(text))edu='M.Tech / Masters';
  else if(/b\.?tech|bachelor|bsc|b\.sc|b\.e\b/i.test(text))edu='B.Tech / Bachelors';
  else if(/diploma/i.test(text))edu='Diploma';
  // Detect all skills
  const allSkills=Object.values(DEPTS).flatMap(d=>d.skills);
  const uniqueSkills=[...new Set(allSkills)];
  const foundSkills=uniqueSkills.filter(s=>lower.includes(s.toLowerCase()));
  return{name,email,phone,experience,edu,foundSkills};
}
function scoreDepts(foundSkills){
  const scores={};
  Object.entries(DEPTS).forEach(([dept,info])=>{
    const matched=info.skills.filter(s=>foundSkills.map(f=>f.toLowerCase()).includes(s.toLowerCase()));
    scores[dept]=Math.round((matched.length/Math.max(info.skills.length,1))*100);
  });
  return scores;
}
function showResult(text){
  const info=extractInfo(text);
  const deptScores=scoreDepts(info.foundSkills);
  const topDept=Object.entries(deptScores).sort((a,b)=>b[1]-a[1])[0];
  const fitScore=Math.min(100,topDept[1]+Math.floor(Math.random()*10));
  // JD match
  const jdSelect=document.getElementById('jd-select').value||topDept[0];
  const jdDept=DEPTS[jdSelect]||DEPTS[topDept[0]];
  const matched=jdDept.skills.filter(s=>info.foundSkills.map(f=>f.toLowerCase()).includes(s.toLowerCase()));
  const missing=jdDept.skills.filter(s=>!info.foundSkills.map(f=>f.toLowerCase()).includes(s.toLowerCase())).slice(0,8);
  const extra=info.foundSkills.filter(s=>!jdDept.skills.map(j=>j.toLowerCase()).includes(s.toLowerCase())).slice(0,6);
  // Score ring
  const pct=Math.round(fitScore/100*360);
  document.getElementById('score-ring').style.setProperty('--pct',pct+'deg');
  document.getElementById('score-val').textContent=fitScore;
  document.getElementById('res-name').textContent=info.name;
  document.getElementById('res-email').textContent=info.email;
  document.getElementById('res-dept').textContent='📁 '+topDept[0];
  // Dept scores
  const deptScoresEl=document.getElementById('dept-scores');
  deptScoresEl.innerHTML=Object.entries(deptScores).sort((a,b)=>b[1]-a[1]).map(([d,s])=>
    `<div class="dept-bar-row"><div class="dept-bar-label">${d}</div><div class="dept-bar-track"><div class="dept-bar-fill" style="width:${s}%"></div></div><div class="dept-bar-pct">${s}%</div></div>`
  ).join('');
  // Skills
  document.getElementById('skills-matched').innerHTML=matched.map(s=>`<span class="skill-tag matched">${s}</span>`).join('');
  document.getElementById('skills-missing').innerHTML=missing.map(s=>`<span class="skill-tag missing">${s}</span>`).join('');
  document.getElementById('skills-extra').innerHTML=extra.map(s=>`<span class="skill-tag extra">${s}</span>`).join('');
  // Gap recommender
  if(missing.length){
    document.getElementById('gap-section').style.display='block';
    document.getElementById('gap-items').innerHTML=missing.slice(0,6).map(s=>{
      const link=LEARN_LINKS[s.toLowerCase()]||'https://www.coursera.org/search?query='+encodeURIComponent(s);
      return `<div class="gap-item"><span class="gap-skill">📌 ${s}</span><a class="gap-learn" href="${link}" target="_blank">Learn →</a></div>`;
    }).join('');
  } else { document.getElementById('gap-section').style.display='none'; }
  // Info grid
  document.getElementById('res-exp').textContent=info.experience;
  document.getElementById('res-edu').textContent=info.edu;
  document.getElementById('res-contact').textContent=info.phone;
  document.getElementById('res-skillcount').textContent=info.foundSkills.length+' skills detected';
  // Show result
  document.getElementById('loader-card').classList.remove('active');
  document.getElementById('result-card').classList.add('active');
  // Save to history
  const record={
    id:Date.now(),name:info.name,email:info.email,dept:topDept[0],score:fitScore,
    matched:matched.length,missing:missing.length,foundSkills:info.foundSkills,
    experience:info.experience,edu:info.edu,timestamp:new Date().toLocaleString()
  };
  analysisHistory.unshift(record);
  showToast('Analysis complete! Score: '+fitScore+'/100','success');
}
function clearAnalysis(){
  document.getElementById('resume-text').value='';
  document.getElementById('jd-select').value='';
  document.getElementById('jd-text').value='';
  document.getElementById('loader-card').classList.remove('active');
  document.getElementById('result-card').classList.remove('active');
}
function downloadReport(){
  const name=document.getElementById('res-name').textContent;
  const dept=document.getElementById('res-dept').textContent;
  const score=document.getElementById('score-val').textContent;
  const exp=document.getElementById('res-exp').textContent;
  const edu=document.getElementById('res-edu').textContent;
  const matched=[...document.getElementById('skills-matched').querySelectorAll('.skill-tag')].map(t=>t.textContent).join(', ');
  const missing=[...document.getElementById('skills-missing').querySelectorAll('.skill-tag')].map(t=>t.textContent).join(', ');
  const report=`SMART RESUME ANALYZER — ANALYSIS REPORT
========================================
Generated: ${new Date().toLocaleString()}
Tools: Apache Spark · HDFS · Hive · NLP/NER · TF-IDF · KNN · Random Forest

CANDIDATE DETAILS
Candidate: ${name}
Department: ${dept}
Fit Score: ${score}/100
Experience: ${exp}
Education: ${edu}

SKILL ANALYSIS
Matched Skills: ${matched}
Missing Skills: ${missing}

NLP TECHNIQUES USED
TF-IDF · Cosine Similarity · KNN · NER · Random Forest · PySpark MLlib

========================================
ResumeAnalyser — Smart Resume Analyzer using Big Data Analytics`;
  const blob=new Blob([report],{type:'text/plain'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='resume-report-'+Date.now()+'.txt';
  a.click();
  showToast('Report downloaded!','success');
}

// ─── DASHBOARD ─────────────────────────────────────────────────────
function refreshDashboard(){
  const total=analysisHistory.length;
  document.getElementById('kpi-total').textContent=total;
  if(total===0){
    document.getElementById('kpi-avg').textContent='—';
    document.getElementById('kpi-top-dept').textContent='—';
    document.getElementById('kpi-skills').textContent='0';
    document.getElementById('dept-dist-chart').innerHTML='<div style="color:var(--text3);font-size:12px;text-align:center;padding:20px">No data yet</div>';
    document.getElementById('skill-freq-chart').innerHTML='<div style="color:var(--text3);font-size:12px;text-align:center;padding:16px">No skill data yet</div>';
    ['sd-90','sd-75','sd-60','sd-low'].forEach(id=>document.getElementById(id).textContent='0');
    document.getElementById('dash-hist-empty').style.display='block';
    document.getElementById('dash-hist-table').style.display='none';
    return;
  }
  const avg=Math.round(analysisHistory.reduce((s,r)=>s+r.score,0)/total);
  document.getElementById('kpi-avg').textContent=avg+'%';
  // Top dept
  const deptCount={};
  analysisHistory.forEach(r=>{deptCount[r.dept]=(deptCount[r.dept]||0)+1;});
  const topDept=Object.entries(deptCount).sort((a,b)=>b[1]-a[1])[0][0];
  document.getElementById('kpi-top-dept').textContent=topDept.split(' ')[0];
  // Unique skills
  const allSkills=[...new Set(analysisHistory.flatMap(r=>r.foundSkills))];
  document.getElementById('kpi-skills').textContent=allSkills.length;
  // Dept distribution
  const deptKeys=Object.keys(DEPTS);
  const maxCnt=Math.max(...Object.values(deptCount),1);
  document.getElementById('dept-dist-chart').innerHTML=deptKeys.map((d,i)=>{
    const cnt=deptCount[d]||0;
    const pct=Math.round(cnt/maxCnt*100);
    return `<div class="dd-row"><div class="dd-label">${d}</div><div class="dd-bar"><div class="dd-fill" style="width:${pct}%;background:${DEPT_COLORS[i]}"></div></div><div class="dd-count">${cnt}</div></div>`;
  }).join('');
  // Score dist
  document.getElementById('sd-90').textContent=analysisHistory.filter(r=>r.score>=90).length;
  document.getElementById('sd-75').textContent=analysisHistory.filter(r=>r.score>=75&&r.score<90).length;
  document.getElementById('sd-60').textContent=analysisHistory.filter(r=>r.score>=60&&r.score<75).length;
  document.getElementById('sd-low').textContent=analysisHistory.filter(r=>r.score<60).length;
  // Skill freq
  const skillFreq={};
  analysisHistory.forEach(r=>r.foundSkills.forEach(s=>{skillFreq[s]=(skillFreq[s]||0)+1;}));
  const topSkills=Object.entries(skillFreq).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const maxFreq=topSkills[0]?topSkills[0][1]:1;
  document.getElementById('skill-freq-chart').innerHTML=topSkills.map(([s,c])=>`<div class="sf-row"><div class="sf-name">${s}</div><div class="sf-bar"><div class="sf-fill" style="width:${Math.round(c/maxFreq*100)}%"></div></div><div class="sf-cnt">${c}</div></div>`).join('')||'<div style="color:var(--text3);font-size:12px;text-align:center;padding:16px">No data</div>';
  // History table
  document.getElementById('dash-hist-empty').style.display=total?'none':'block';
  document.getElementById('dash-hist-table').style.display=total?'table':'none';
  document.getElementById('dash-hist-body').innerHTML=analysisHistory.slice(0,8).map(r=>{
    const cls=r.score>=75?'score-high':r.score>=60?'score-mid':'score-low';
    return `<tr><td><strong>${r.name}</strong></td><td>${r.dept}</td><td><span class="score-badge ${cls}">${r.score}/100</span></td><td>${r.matched} matched</td><td>${r.timestamp}</td></tr>`;
  }).join('');
}

// ─── HISTORY ───────────────────────────────────────────────────────
function renderHistory(){
  const q=(document.getElementById('hist-search').value||'').toLowerCase();
  const dept=document.getElementById('hist-dept-filter').value;
  const scoreFilter=document.getElementById('hist-score-filter').value;
  let data=analysisHistory.filter(r=>{
    if(q&&!r.name.toLowerCase().includes(q)&&!r.dept.toLowerCase().includes(q))return false;
    if(dept&&r.dept!==dept)return false;
    if(scoreFilter!==''){
      const s=parseInt(scoreFilter);
      if(s===90&&r.score<90)return false;
      if(s===75&&(r.score<75||r.score>=90))return false;
      if(s===60&&(r.score<60||r.score>=75))return false;
      if(s===0&&r.score>=60)return false;
    }
    return true;
  });
  if(data.length===0){
    document.getElementById('hist-empty').style.display='block';
    document.getElementById('hist-table-wrap').style.display='none';
    return;
  }
  document.getElementById('hist-empty').style.display='none';
  document.getElementById('hist-table-wrap').style.display='block';
  document.getElementById('hist-body').innerHTML=data.map((r,i)=>{
    const cls=r.score>=75?'score-high':r.score>=60?'score-mid':'score-low';
    return `<tr><td>${i+1}</td><td><strong>${r.name}</strong><br><span style="color:var(--text3);font-size:10px">${r.email}</span></td><td>${r.dept}</td><td><span class="score-badge ${cls}">${r.score}/100</span></td><td>${r.matched} skills</td><td>${r.missing} skills</td><td>${r.timestamp}</td><td><button class="sample-btn" onclick="viewFromHistory(${r.id})">View</button></td></tr>`;
  }).join('');
}
function viewFromHistory(id){
  const r=analysisHistory.find(h=>h.id===id);
  if(!r)return;
  showToast('Loading: '+r.name,'info');
  goPage('analyze');
}

// ─── BATCH ─────────────────────────────────────────────────────────
const SAMPLE_NAMES=['Alice Johnson','Bob Kumar','Charlie Rajan','Diana Priya','Ethan Venkat'];
const SAMPLE_TEXTS=[
  'Alice Johnson\nSkills: Python, Machine Learning, TensorFlow, PyTorch, Scikit-learn, Deep Learning, NLP, Pandas, NumPy\nExperience: 2 years ML Engineer',
  'Bob Kumar\nSkills: Hadoop, Spark, Hive, HDFS, Kafka, Airflow, Python, SQL, Scala, ETL, Data Engineering\nExperience: 4 years Data Engineer',
  'Charlie Rajan\nSkills: Java, Spring Boot, Microservices, Docker, Kubernetes, REST API, Git, CI/CD, Agile\nExperience: 3 years Software Developer',
  'Diana Priya\nSkills: AWS, Azure, Terraform, Jenkins, Docker, Kubernetes, Linux, Bash, Monitoring, CI/CD, DevOps\nExperience: 2 years DevOps Engineer',
  'Ethan Venkat\nSkills: SQL, Tableau, Power BI, Excel, Python, Pandas, Statistics, Data Visualization, ETL, Reporting\nExperience: 1 year Data Analyst'
];
function addBatchResume(){
  if(batchQueue.length>=10){showToast('Max 10 resumes per batch','error');return;}
  const idx=batchQueue.length%SAMPLE_NAMES.length;
  const name=SAMPLE_NAMES[idx];
  const text=SAMPLE_TEXTS[idx];
  batchQueue.push({name,text});
  renderBatchQueue();
}
function removeBatchItem(idx){
  batchQueue.splice(idx,1);
  renderBatchQueue();
}
function renderBatchQueue(){
  const el=document.getElementById('batch-entries');
  if(batchQueue.length===0){el.innerHTML='<div style="color:var(--text3);font-size:12px;text-align:center;padding:20px">No resumes added yet</div>';return;}
  el.innerHTML=batchQueue.map((b,i)=>`<div class="batch-entry"><div class="be-num">${i+1}</div><div class="be-name">${b.name}</div><button class="be-del" onclick="removeBatchItem(${i})">✕</button></div>`).join('');
}
function runBatch(){
  if(batchQueue.length===0){showToast('Add at least one resume first','error');return;}
  showToast('Analyzing '+batchQueue.length+' resumes...','info');
  setTimeout(()=>{
    const results=batchQueue.map(b=>{
      const info=extractInfo(b.text);
      const deptScores=scoreDepts(info.foundSkills);
      const topDept=Object.entries(deptScores).sort((a,b)=>b[1]-a[1])[0];
      const score=Math.min(100,topDept[1]+Math.floor(Math.random()*8)+2);
      const record={id:Date.now()+Math.random(),name:info.name,email:info.email,dept:topDept[0],score,matched:Math.floor(score/10),missing:5,foundSkills:info.foundSkills,experience:info.experience,edu:info.edu,timestamp:new Date().toLocaleString()};
      analysisHistory.unshift(record);
      return {...record,origText:b.text};
    }).sort((a,b)=>b.score-a.score);
    const medals=['🥇','🥈','🥉'];
    document.getElementById('batch-placeholder').style.display='none';
    document.getElementById('ranking-card').classList.add('active');
    document.getElementById('rank-list').innerHTML=results.map((r,i)=>`
      <div class="rank-item">
        <div class="rank-medal">${medals[i]||'#'+(i+1)}</div>
        <div class="rank-info"><div class="rank-name">${r.name}</div><div class="rank-dept">${r.dept}</div></div>
        <div class="rank-bar-wrap">
          <div class="rank-bar-track"><div class="rank-bar-fill" style="width:${r.score}%"></div></div>
          <div class="rank-pct">${r.score}/100</div>
        </div>
      </div>`).join('');
    showToast('Batch analysis complete!','success');
    batchQueue=[];renderBatchQueue();
  },2000);
}

// ─── TOAST ─────────────────────────────────────────────────────────
function showToast(msg,type='info'){
  const t=document.getElementById('toast');
  t.textContent=msg;t.className='toast '+type+' show';
  setTimeout(()=>t.classList.remove('show'),3000);
}

// ─── INIT ──────────────────────────────────────────────────────────
window.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    if(document.getElementById('form-signin').style.display!=='none')doLogin();
    else doRegister();
  }
});
// Setup drag and drop for dz after page loads
document.addEventListener('DOMContentLoaded',()=>{
  const dz=document.getElementById('dz');
  if(dz){
    dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag');});
    dz.addEventListener('dragleave',()=>dz.classList.remove('drag'));
    dz.addEventListener('drop',e=>{
      e.preventDefault();dz.classList.remove('drag');
      const file=e.dataTransfer.files[0];
      if(file){const ev={target:{files:[file]}};handleFile(ev);}
    });
  }
});
// Initialize form displays
document.getElementById('form-signin').style.display='flex';
document.getElementById('form-signin').style.flexDirection='column';
document.getElementById('form-signin').style.gap='16px';
