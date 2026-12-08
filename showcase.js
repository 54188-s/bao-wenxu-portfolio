"use strict";
const viewer=document.getElementById('viewer');let imageTrigger;
document.querySelectorAll('[data-image]').forEach(button=>button.onclick=()=>{imageTrigger=button;const image=document.getElementById('viewerImage');image.src=button.dataset.image;image.alt=button.dataset.caption;document.getElementById('viewerCaption').textContent=button.dataset.caption;viewer.showModal();});
document.getElementById('viewerClose').onclick=()=>viewer.close();viewer.addEventListener('close',()=>imageTrigger?.focus());
viewer.addEventListener('click',event=>{if(event.target===viewer){const rect=viewer.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)viewer.close();}});
document.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();})));
// Preserve existing résumé and README hash URLs from the previous site.
function handleLegacyHash(){if(location.hash.startsWith('#/')){
 const previous=location.hash.slice(1);
 const destinations={'/works':'#selected','/about':'#about','/project/fitfuel-pro':'cases/fitfuel.html','/project/standing-on-the-core':'cases/core.html','/project/cyber-xian':'cases/cyber.html','/project/apple-universe':'demos/apple/index.html','/project/green-glazed-dog':'#gallery','/project/poster-studies':'#gallery'};
 location.replace(destinations[previous]||'#selected');
}}
window.addEventListener('hashchange',handleLegacyHash);handleLegacyHash();
