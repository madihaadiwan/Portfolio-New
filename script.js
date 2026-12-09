const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'×':'☰';});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.textContent='☰';menuButton.setAttribute('aria-expanded','false');}));
document.getElementById('year').textContent=new Date().getFullYear();

// Load every public repository from GitHub, then rotate through them in a smooth carousel.
const username='madihaadiwan';
const track=document.getElementById('repo-track');
const countLabel=document.getElementById('repo-count');
const progress=document.getElementById('repo-progress-bar');
const note=document.getElementById('repo-note');
let repos=[],index=0,timer=null,paused=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderRepos(){
  track.innerHTML=repos.map((r,i)=>`<article class="repo-card"><div><div class="repo-card-top"><span>PROJECT / ${String(i+1).padStart(2,'0')}</span><span class="repo-icon">↗</span></div><h3>${esc(r.name)}</h3><p>${esc(r.description||'A project from my GitHub learning journey.')}</p></div><div class="repo-card-bottom"><span>${esc(r.language||'GITHUB PROJECT')}</span><a href="${esc(r.html_url)}" target="_blank" rel="noreferrer" aria-label="Open ${esc(r.name)} repository">↗</a></div></article>`).join('');
  countLabel.textContent=`${repos.length} PUBLIC REPOSITORIES`;
  note.textContent='Showing public repositories from github.com/'+username+'. Select any project card arrow to open it on GitHub.';
  updateCarousel();
}
function visibleCards(){return window.innerWidth<=650?1:window.innerWidth<=900?2:3}
function updateCarousel(){
  const card=track.querySelector('.repo-card');if(!card)return;
  const gap=13,step=card.getBoundingClientRect().width+gap;
  const max=Math.max(0,repos.length-visibleCards());
  index=Math.min(index,max);
  track.style.transform=`translateX(${-index*step}px)`;
  progress.style.width=`${max===0?100:((index+1)/(max+1))*100}%`;
}
function move(dir){
  const max=Math.max(0,repos.length-visibleCards());
  index=(index+dir+max+1)%(max+1||1);updateCarousel();
}
document.getElementById('repo-prev').addEventListener('click',()=>{move(-1);restartTimer()});
document.getElementById('repo-next').addEventListener('click',()=>{move(1);restartTimer()});
window.addEventListener('resize',updateCarousel);
const shell=document.querySelector('.repo-shell');
shell.addEventListener('mouseenter',()=>{paused=true});
shell.addEventListener('mouseleave',()=>{paused=false});
function restartTimer(){clearInterval(timer);timer=setInterval(()=>{if(!paused&&repos.length>visibleCards())move(1)},3400)}
async function loadRepos(){
 try{
  const response=await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated&type=owner`);
  if(!response.ok)throw new Error(response.status===403?'GitHub API rate limit reached. Please refresh later.':'Could not load GitHub repositories.');
  const data=await response.json();
  repos=data.filter(r=>!r.private).sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at));
  if(!repos.length)throw new Error('No public repositories were found.');
  renderRepos();restartTimer();
 }catch(error){
  countLabel.textContent='REPOSITORIES UNAVAILABLE';
  track.innerHTML=`<div class="repo-loading">${esc(error.message)} &nbsp; <a style="color:#d7b98a" href="https://github.com/${username}?tab=repositories" target="_blank" rel="noreferrer">Open GitHub ↗</a></div>`;
  note.textContent='The live repository feed needs an internet connection and GitHub public API access.';
 }
}
loadRepos();
