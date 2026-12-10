/* En-tête commun des animations : petites fonctions utiles (voir LISEZMOI.md).
   Inclure : <script src="../commun/entete.js"></script>  (avant le script de l'animation) */
window.AE={
 /* Icônes (traits arrondis, couleur du texte) */
 icones:{
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.6" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.6" fill="currentColor"/></svg>',
  lecture:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg>',
  recommencer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4.6h4.6"/></svg>'},
 /* Bouton Pause rond : en marche = icône pause, arrêté = icône lecture (même couleur) */
 pause(btn,enMarche){btn.innerHTML=enMarche?AE.icones.pause:AE.icones.lecture;const t=enMarche?'Pause (barre d\'espace)':'Lecture (barre d\'espace)';btn.title=t;btn.setAttribute('aria-label',t);btn.setAttribute('aria-pressed',!enMarche)},
 /* Barre d'espace = Pause (sauf dans un champ ou sur un bouton) */
 espace(fn){document.addEventListener('keydown',e=>{if(e.code==='Space'&&!/^(INPUT|BUTTON|A|SELECT|TEXTAREA)$/.test(e.target.tagName)){e.preventDefault();fn()}})},
 /* Segments : un seul bouton aria-pressed=true dans le groupe */
 choisir(groupe,btn){groupe.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))},
 /* Hauteur de la case de l'animation (règle de Julien, 2026-12-09) :
    - rien en dessous : la case prend tout l'écran disponible (reserve ≈ 16 px);
    - du contenu en dessous : on en laisse voir un bout (reserve ≈ 90 px) pour que l'élève sache qu'il peut défiler.
    el = la case; o = {reserve, min, actif:()=>bool (sinon la hauteur CSS normale s'applique)} */
 hauteur(el,o={}){const r=o.reserve??90,mn=o.min??320,f=()=>{if(o.actif&&!o.actif()){el.style.height='';return}
  const t=el.getBoundingClientRect().top+scrollY;el.style.height=Math.max(mn,innerHeight-t-r)+'px'};
  addEventListener('resize',()=>requestAnimationFrame(f));f();requestAnimationFrame(f);return f},
 /* Légende : el = .ae-legende ; c = {titre, couleur(v)→css, min, max, reperes:[…], format(v), gauche, droite, note} */
 legende(el,c){const st=Array.from({length:13},(_,i)=>c.couleur(c.min+(c.max-c.min)*i/12)).join(',');
  el.innerHTML=`<span class="lt">Couleur = ${c.titre}</span>${c.gauche?`<span class="le">${c.gauche}</span>`:''}<div class="lgbar" style="background:linear-gradient(90deg,${st})">${(c.reperes||[]).map(v=>`<span style="left:${(v-c.min)/(c.max-c.min)*100}%">${c.format?c.format(v):v}</span>`).join('')}</div>${c.droite?`<span class="le">${c.droite}</span>`:''}${c.note?`<span class="note">${c.note}</span>`:''}`}
};
/* Boutons à remplir d'une icône : <button data-ae-icone="recommencer"> */
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-ae-icone]').forEach(b=>{if(!b.innerHTML.trim())b.innerHTML=AE.icones[b.dataset.aeIcone]||''}));
/* Outils + bulle de temps : regroupés à droite, et passent ensemble à la ligne s'il manque de place */
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.ae-actions').forEach(a=>{const t=a.querySelector(':scope>.ae-temps');const o=[...a.querySelectorAll(':scope>.ae-outils')];if(!t||!o.length)return;const d=document.createElement('div');d.className='ae-droite';a.insertBefore(d,o[0]);o.forEach(x=>d.appendChild(x));d.appendChild(t)}));
/* Petit x pâle en haut à gauche d'une question de départ : passe la question sans verdict (Julien, 2026-12-10). AE.fermer(boite, fn) */
AE.fermer=(boite,fn)=>{if(!boite||boite.querySelector(':scope>.ae-fermer'))return;if(getComputedStyle(boite).position==='static')boite.style.position='relative';const b=document.createElement('button');b.type='button';b.className='ae-fermer';b.title=b.ariaLabel='Passer la question';b.setAttribute('aria-label','Passer la question');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';b.addEventListener('click',e=>{e.stopPropagation();fn&&fn()});boite.prepend(b);return b};
