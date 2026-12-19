const $ = (id) => document.getElementById(id);
const seed = [
 {id:"a1",type:"achievement",title:"A milestone worth remembering",date:"YOUR DATE",description:"Add an award, competition result, leadership role or personal win here."},
 {id:"m1",type:"memory",title:"A day with the people",date:"COLLEGE MEMORY",description:"Add a college event, a favourite memory or a moment with friends."},
 {id:"p1",type:"project",title:"Your first project",date:"PROJECT / 01",description:"Write a short description of what you built and what you learned."},
 {id:"t1",type:"timeline",title:"The beginning",date:"SEMESTER 01",description:"The first chapter of your college journey starts here."}
];
const defaultProfile={name:"My College Journey",intro:"College is made up of more than lectures and deadlines. It is the late-night ideas, new friendships, first attempts, lessons learned and moments worth keeping.",email:"hello@example.com"};
let posts=JSON.parse(localStorage.getItem("mcj_posts")||"null")||seed;
let profile=JSON.parse(localStorage.getItem("mcj_profile")||"null")||defaultProfile;
let selectedFiles=[];
const imageUrls=new Map();
const save=()=>{localStorage.setItem("mcj_posts",JSON.stringify(posts));localStorage.setItem("mcj_profile",JSON.stringify(profile));};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function openImageDB(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open("mcj_photo_library",1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("photos"))request.result.createObjectStore("photos");};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
async function storePhoto(file){
 const db=await openImageDB(), id=crypto.randomUUID();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction("photos","readwrite");
  tx.objectStore("photos").put(file,id);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
 });
 db.close();return id;
}
async function readPhoto(id){
 if(imageUrls.has(id))return imageUrls.get(id);
 const db=await openImageDB();
 const blob=await new Promise((resolve,reject)=>{
  const req=db.transaction("photos","readonly").objectStore("photos").get(id);
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
 db.close();
 if(!blob)return "";
 const url=URL.createObjectURL(blob);imageUrls.set(id,url);return url;
}
async function deletePhoto(id){
 const db=await openImageDB();
 await new Promise(resolve=>{const tx=db.transaction("photos","readwrite");tx.objectStore("photos").delete(id);tx.oncomplete=resolve;tx.onerror=resolve;});
 db.close();if(imageUrls.has(id)){URL.revokeObjectURL(imageUrls.get(id));imageUrls.delete(id);}
}
async function hydrateImages(){
 const imgs=[...document.querySelectorAll("img[data-image-id]")];
 await Promise.all(imgs.map(async img=>{try{const url=await readPhoto(img.dataset.imageId);if(url)img.src=url;else img.parentElement.textContent="Photo unavailable";}catch{img.parentElement.textContent="Photo unavailable";}}));
}
function cardImages(p){
 const ids=Array.isArray(p.imageIds)?p.imageIds:[];
 if(ids.length)return `<div class="memory-photo-grid">${ids.map(id=>`<div class="memory-image"><img data-image-id="${esc(id)}" alt="${esc(p.title)}" loading="lazy"></div>`).join("")}</div>`;
 if(p.image)return `<div class="memory-image"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" onerror="this.parentElement.textContent='MJ'"></div>`;
 return `<div class="memory-image">✳</div>`;
}
function render(){
 const achievements=posts.filter(p=>p.type==="achievement");
 $("highlightsGrid").innerHTML=achievements.map((p,i)=>`<article class="feature-card"><span class="feature-number">0${i+1} / ${esc(p.date||"MILESTONE")}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div></article>`).join("")||'<p class="muted">Your achievements will appear here. Open Admin to add one.</p>';
 const memories=posts.filter(p=>p.type==="memory");
 $("memoriesGrid").innerHTML=memories.map(p=>`<article class="memory-card">${cardImages(p)}<div class="memory-copy"><small>${esc(p.date||"MEMORY")}</small><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div></article>`).join("")||'<p class="muted">Your photos and memories will appear here.</p>';
 hydrateImages();
 const projects=posts.filter(p=>p.type==="project");
 $("projectsList").innerHTML=projects.map((p,i)=>`<article class="project-item"><span class="project-no">0${i+1}</span><div><h3>${esc(p.title)}</h3><small>${esc(p.date||"PROJECT")}</small></div><p>${esc(p.description)}</p><span>↗</span></article>`).join("")||'<p class="muted">Add your projects from the Admin panel.</p>';
 const timeline=posts.filter(p=>p.type==="timeline");
 $("timelineList").innerHTML=timeline.map(p=>`<article class="timeline-item"><small>${esc(p.date||"MILESTONE")}</small><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></article>`).join("")||'<p class="muted">Your timeline will grow as you add milestones.</p>';
 $("emailLink").href=`mailto:${encodeURIComponent(profile.email||"hello@example.com")}`;
 $("year").textContent=new Date().getFullYear();
 renderAdmin();
}
function renderAdmin(){
 $("adminPosts").innerHTML=posts.map(p=>`<div class="admin-post"><div><strong>${esc(p.title)}</strong><br><span>${esc(p.type)} · ${esc(p.date||"No date")}</span></div><div><button data-edit="${esc(p.id)}">Edit</button><button data-delete="${esc(p.id)}">Delete</button></div></div>`).join("");
 $("adminPosts").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editPost(b.dataset.edit));
 $("adminPosts").querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this post?")){const p=posts.find(x=>x.id===b.dataset.delete);for(const id of (p?.imageIds||[]))await deletePhoto(id);posts=posts.filter(x=>x.id!==b.dataset.delete);save();render();}});
}
function showPreview(){
 const preview=$("imagePreview");
 preview.innerHTML=selectedFiles.map((file,i)=>`<div class="preview-item"><img src="${URL.createObjectURL(file)}" alt="Selected photo ${i+1}"><span>${esc(file.name)}</span></div>`).join("");
}
function clearForm(){
 $("postForm").reset();$("postId").value="";selectedFiles=[];
 $("imagePreview").innerHTML="";
}
function editPost(id){
 const p=posts.find(x=>x.id===id);if(!p)return;
 $("postId").value=p.id;$("postType").value=p.type;$("postTitle").value=p.title;$("postDate").value=p.date||"";
 $("postDescription").value=p.description||"";$("postImage").value=p.image||"";
 selectedFiles=[];$("postFiles").value="";$("imagePreview").innerHTML=p.imageIds?.length?`<p class="upload-help">${p.imageIds.length} saved photo(s) attached. Choose new photos to add more.</p>`:"";
 $("postForm").scrollIntoView({behavior:"smooth"});
}
$("postFiles").addEventListener("change",e=>{
 selectedFiles=[...e.target.files].slice(0,8);
 if(e.target.files.length>8)alert("You can add up to 8 photos per post. The first 8 have been selected.");
 showPreview();
});
$("postForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const id=$("postId").value||crypto.randomUUID();
 const old=posts.find(p=>p.id===id);
 const imageIds=[...(old?.imageIds||[])];
 try{
  for(const file of selectedFiles)imageIds.push(await storePhoto(file));
  const item={id,type:$("postType").value,title:$("postTitle").value.trim(),date:$("postDate").value.trim(),description:$("postDescription").value.trim(),image:$("postImage").value.trim(),imageIds};
  const index=posts.findIndex(p=>p.id===id);if(index>=0)posts[index]=item;else posts.unshift(item);
  save();clearForm();render();alert("Post saved. Your selected photos are stored in this browser.");
 }catch(err){alert("The photos could not be saved. Try fewer or smaller image files.");console.error(err);}
});
$("resetForm").onclick=clearForm;
$("settingsForm").addEventListener("submit",e=>{e.preventDefault();profile={name:$("profileName").value.trim(),intro:$("profileIntro").value.trim(),email:$("profileEmail").value.trim()};save();alert("Profile settings saved in this browser.");});
$("adminOpen").onclick=()=>{$("adminDialog").showModal();$("profileName").value=profile.name;$("profileIntro").value=profile.intro;$("profileEmail").value=profile.email;};
$("adminClose").onclick=()=>$("adminDialog").close();
$("adminDialog").addEventListener("click",e=>{if(e.target===$("adminDialog"))$("adminDialog").close();});
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===t));$("postsPanel").hidden=t.dataset.tab!=="posts";$("settingsPanel").hidden=t.dataset.tab!=="settings";});
$("exportData").onclick=()=>{const blob=new Blob([JSON.stringify({profile,posts},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-college-journey-backup.json";a.click();URL.revokeObjectURL(a.href);};
$("resetData").onclick=async()=>{if(confirm("Reset all locally saved posts and profile settings to the starter examples?")){for(const p of posts)for(const id of (p.imageIds||[]))await deletePhoto(id);posts=[...seed];profile={...defaultProfile};save();render();}};
$("menuToggle").onclick=()=>$("nav").classList.toggle("open");
document.querySelectorAll("#nav a").forEach(a=>a.onclick=()=>$("nav").classList.remove("open"));
render();
