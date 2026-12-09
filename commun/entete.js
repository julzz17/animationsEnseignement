/* En-tête commun des animations : petites fonctions utiles (voir LISEZMOI.md).
   Inclure : <script src="../commun/entete.js"></script>  (avant le script de l'animation) */
window.AE={
 /* Bouton Pause : en marche = « ❚❚ Pause », arrêté = « ▶ Lecture » (vert) */
 pause(btn,enMarche){btn.textContent=enMarche?'❚❚ Pause':'▶ Lecture';btn.setAttribute('aria-pressed',!enMarche)},
 /* Barre d'espace = Pause (sauf dans un champ ou sur un bouton) */
 espace(fn){document.addEventListener('keydown',e=>{if(e.code==='Space'&&!/^(INPUT|BUTTON|A|SELECT|TEXTAREA)$/.test(e.target.tagName)){e.preventDefault();fn()}})},
 /* Segments : un seul bouton aria-pressed=true dans le groupe */
 choisir(groupe,btn){groupe.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))},
 /* Légende : el = .ae-legende ; c = {titre, couleur(v)→css, min, max, reperes:[…], format(v), gauche, droite, note} */
 legende(el,c){const st=Array.from({length:13},(_,i)=>c.couleur(c.min+(c.max-c.min)*i/12)).join(',');
  el.innerHTML=`<span class="lt">Couleur = ${c.titre}</span>${c.gauche?`<span class="le">${c.gauche}</span>`:''}<div class="lgbar" style="background:linear-gradient(90deg,${st})">${(c.reperes||[]).map(v=>`<span style="left:${(v-c.min)/(c.max-c.min)*100}%">${c.format?c.format(v):v}</span>`).join('')}</div>${c.droite?`<span class="le">${c.droite}</span>`:''}${c.note?`<span class="note">${c.note}</span>`:''}`}
};
