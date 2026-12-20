// Tarot de 78 cartes, illustrations vectorielles dans l'esprit des tarots gravés sur bois :
// papier crème, contours noirs épais, aplats rouge, bleu, jaune, chair et vert.
const R='#c8323b',B='#2d5aa6',Y='#f0c23a',F='#f2c6a0',G='#3f8f5a',K='#1a1a1a',C='#f3e6c8',S='#a9cbe8',W='#fbf6ea',Br='#8a5a2b',Gy='#b9c3cc',N='#24427a';
const st=(w=1.4)=>`stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const P=(d,f,w)=>`<path d="${d}" fill="${f||'none'}" ${st(w)}/>`;
const Ci=(x,y,r,f,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" ${st(w)}/>`;
const Re=(x,y,w,h,f,sw)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||'none'}" ${st(sw)}/>`;
const Ln=(x1,y1,x2,y2,c=K,w=1.4)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const thick=(x1,y1,x2,y2,c,w=3.4)=>Ln(x1,y1,x2,y2,K,w+2)+Ln(x1,y1,x2,y2,c,w);
function star(cx,cy,R1,r1,n,f,rot=0,w=1.2){let d='';for(let i=0;i<2*n;i++){const a=rot-Math.PI/2+i*Math.PI/n,rr=i%2?r1:R1;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}return P(d+'Z',f,w)}
function rays(cx,cy,r1,r2,n,f,f2){let s='';for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=Math.PI/n*.55,col=i%2&&f2?f2:f,L=i%2&&f2?r2*.86:r2;
  s+=P(`M${(cx+r1*Math.cos(a-b)).toFixed(1)} ${(cy+r1*Math.sin(a-b)).toFixed(1)} L${(cx+L*Math.cos(a)).toFixed(1)} ${(cy+L*Math.sin(a)).toFixed(1)} L${(cx+r1*Math.cos(a+b)).toFixed(1)} ${(cy+r1*Math.sin(a+b)).toFixed(1)}Z`,col,1)}return s}
const heart=(x,y,s,f)=>P(`M${x} ${y+9*s}C${x-12*s} ${y}${' '}${x-10*s} ${y-9*s} ${x} ${y-4*s}C${x+10*s} ${y-9*s} ${x+12*s} ${y} ${x} ${y+9*s}Z`,f);
const lem=(cx,cy,w,c=Y)=>{const d=`M${cx} ${cy}C${cx+w*.3} ${cy-w*.45} ${cx+w} ${cy-w*.45} ${cx+w} ${cy}C${cx+w} ${cy+w*.45} ${cx+w*.3} ${cy+w*.45} ${cx} ${cy}C${cx-w*.3} ${cy-w*.45} ${cx-w} ${cy-w*.45} ${cx-w} ${cy}C${cx-w} ${cy+w*.45} ${cx-w*.3} ${cy+w*.45} ${cx} ${cy}Z`;
  return`<path d="${d}" fill="none" stroke="${K}" stroke-width="5"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>`};
const drop=(x,y,s,f)=>P(`M${x} ${y-5*s}Q${x+4*s} ${y+1*s} ${x} ${y+3*s}Q${x-4*s} ${y+1*s} ${x} ${y-5*s}Z`,f,1);
const crown=(x,y,s,f=Y)=>P(`M${x-12*s} ${y+6*s}L${x-14*s} ${y-6*s}L${x-6*s} ${y}L${x} ${y-9*s}L${x+6*s} ${y}L${x+14*s} ${y-6*s}L${x+12*s} ${y+6*s}Z`,f)+Ci(x,y+2*s,1.8*s,R,1);
const ground=(f=G)=>P('M5 128Q30 120 50 126T95 124V149H5Z',f);
const sky=f=>`<rect x="5" y="21" width="90" height="128" fill="${f}"/>`;
const hatch=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#tx)"/>`;

// ---------- les 22 arcanes majeurs ----------
const MAJ=[
 ['','Le Mat','Liberté, départ, spontanéité','Errance, imprudence',()=>sky(S)+ground()+rays(78,40,9,15,12,Y)+Ci(78,40,9,Y)
   +thick(28,140,64,54,Br,3)+P('M58 47Q66 36 77 46Q81 58 66 60Q55 58 58 47Z',R)
   +P('M30 106C28 90 22 82 13 80C26 76 34 84 38 92C40 80 44 72 46 64C48 72 52 80 54 92C58 84 66 76 79 80C70 82 64 90 62 106Z',R)+P('M38 92C40 80 44 72 46 64C48 72 52 80 54 92L52 106H40Z',B)
   +Re(28,104,36,8,Y)+Ci(13,80,3.5,Y)+Ci(46,63,3.5,Y)+Ci(79,80,3.5,Y)+Ci(18,138,4,W)+Ci(18,138,1.6,R,1)],
 ['I','Le Bateleur','Début, habileté, initiative','Manipulation, hésitation',()=>lem(50,40,15)+thick(62,74,80,46,Y,3)+Ci(81,44,2.6,R)
   +Re(20,106,6,36,Br)+Re(74,106,6,36,Br)+Re(12,96,76,10,R)+P('M16 106H84V118Q50 126 16 118Z',B)
   +P('M26 82H38Q37 90 32 91Q27 90 26 82Z',Y)+Re(31,91,2,4,Y,1)+P('M27 96Q32 93 37 96Z',Y,1)+Ci(50,91,5,Y)+Ci(50,91,2.4,R,1)
   +Re(41,88,6,6,W,1)+`<circle cx="44" cy="91" r=".9" fill="${K}"/>`+P('M60 94L74 84L76 86L62 96Z',Gy,1)+Re(58,93,5,3,R,1)],
 ['II','La Papesse','Savoir, secret, intuition','Repli, non-dit',()=>Re(11,40,14,108,K)+Re(75,40,14,108,W)+Re(9,34,18,6,Y)+Re(73,34,18,6,Y)
   +`<text x="18" y="96" font-size="9" font-family="Cinzel,serif" font-weight="700" fill="${W}" text-anchor="middle">B</text><text x="82" y="96" font-size="9" font-family="Cinzel,serif" font-weight="700" fill="${K}" text-anchor="middle">J</text>`
   +P('M27 36H73V140H27Z',B)+[[36,52],[56,48],[64,66],[40,74],[58,86],[34,96],[66,104]].map(([x,y])=>Ci(x,y,2.6,R,1)).join('')
   +P('M42 36Q50 20 58 36Z',Y)+P('M30 98L50 103L70 98V122L50 127L30 122Z',W)+Ln(50,103,50,127)+[106,110,114,118].map(y=>Ln(34,y,46,y+2,K,.8)+Ln(54,y+2,66,y,K,.8)).join('')
   +P('M42 132A10 10 0 1 0 58 132A8 8 0 1 1 42 132Z',Y)],
 ['III','L’Impératrice','Créativité, communication, fécondité','Superficialité, blocage',()=>Array.from({length:12},(_,i)=>{const a=Math.PI+i*Math.PI/11;return star(50+24*Math.cos(a),50+16*Math.sin(a),3,1.3,5,Y,0,.8)}).join('')
   +crown(50,46,1.1)+P('M32 66H68V94Q68 112 50 122Q32 112 32 94Z',B)+P('M50 74L55 84L68 82L57 91L60 107L50 98L40 107L43 91L32 82L45 84Z',Y)
   +thick(80,62,80,142,Y,2.6)+Ci(80,58,5,Y)+Ln(80,50,80,54)+Ln(78,52,82,52)
   +thick(20,142,22,84,G,2)+[88,96,104,112].map(y=>P(`M22 ${y}q-6-2-6-7q6 1 6 7zM22 ${y}q6-2 6-7q-6 1-6 7z`,Y,1)).join('')],
 ['IV','L’Empereur','Pouvoir, stabilité, structure','Rigidité, domination',()=>crown(50,36,1.2)+Ci(50,72,10,Y)+Ln(40,72,60,72)+Ln(50,62,50,82)+Ln(50,62,50,54,K,2)+Ln(46,57,54,57,K,2)
   +P('M50 92L74 102L50 112L26 102Z',Y)+P('M26 102L50 112L50 142L26 132Z',R)+P('M50 112L74 102L74 132L50 142Z',B)
   +P('M34 118a5 5 0 1 1 6 6a3 3 0 1 1-4-3',null,1.6)+P('M60 118a5 5 0 1 0-6 6a3 3 0 1 0 4-3',null,1.6)
   +thick(80,40,84,96,Y,2.6)+P('M80 40q-5-5 0-10q5 5 0 10z',R,1)+P('M80 40q-6 0-8-4q5-1 8 4zM80 40q6 0 8-4q-5-1-8 4z',R,1)],
 ['V','Le Pape','Conseil, enseignement, foi','Dogmatisme, mauvais conseil',()=>rays(50,64,26,34,16,Y)
   +P('M33 98H67L63 86H37Z',Y)+P('M37 86H63L60 74H40Z',Y)+P('M40 74H60Q59 60 50 55Q41 60 40 74Z',Y)+Ln(35,92,65,92,R,2)+Ln(38,80,62,80,R,2)+Ln(41,68,59,68,R,2)
   +Ln(50,55,50,44,K,2)+Ln(45,48,55,48,K,2)
   +`<g transform="rotate(-38 50 122)">${thick(30,122,70,122,Y,3)+Ci(28,122,5,Y)+Re(64,122,3,7,Y,1)+Re(69,122,3,5,Y,1)}</g><g transform="rotate(38 50 122)">${thick(30,122,70,122,Gy,3)+Ci(28,122,5,Gy)+Re(64,122,3,7,Gy,1)+Re(69,122,3,5,Gy,1)}</g>`],
 ['VI','L’Amoureux','Choix, union, sentiments','Indécision, désaccord',()=>rays(50,38,10,17,14,Y,R)+Ci(50,38,10,Y)
   +P('M36 56Q50 70 64 56',null,2.2)+Ln(36,56,64,56,K,.8)+thick(50,52,50,94,Br,1.6)+P('M45 92L50 102L55 92Z',R)+P('M46 50L50 44L54 50Z',W,1)
   +heart(42,112,1.4,R)+heart(58,112,1.4,F)+ground()+[[16,136],[30,140],[72,138],[86,134]].map(([x,y])=>Ci(x,y,2.4,Y,1)).join('')],
 ['VII','Le Chariot','Victoire, progression, volonté','Dispersion, échec',()=>star(50,30,6,2.6,5,Y)+Re(20,38,60,9,R)+[28,38,50,62,72].map(x=>star(x,42.5,2.4,1,5,Y,0,.6)).join('')
   +thick(24,47,24,94,Y,2.4)+thick(76,47,76,94,Y,2.4)+Ci(22,128,13,R)+Ci(78,128,13,R)+[0,1,2,3].map(i=>{const a=i*Math.PI/4;return Ln(22-12*Math.cos(a),128-12*Math.sin(a),22+12*Math.cos(a),128+12*Math.sin(a))+Ln(78-12*Math.cos(a),128-12*Math.sin(a),78+12*Math.cos(a),128+12*Math.sin(a))}).join('')
   +Ci(22,128,3,Y)+Ci(78,128,3,Y)+Re(18,90,64,32,B)+hatch(18,90,64,32)+P('M42 98H58V108Q58 116 50 118Q42 116 42 108Z',Y)+star(50,107,4,1.8,6,R,0,.8)
   +P('M30 64Q50 56 70 64L70 90H30Z',F)+Ln(30,76,70,76,K,1)],
 ['VIII','La Justice','Équilibre, droit, décision','Injustice, déséquilibre',()=>Re(10,30,10,118,C)+Re(80,30,10,118,C)+P('M47.5 36L50 26L52.5 36V104H47.5Z',Gy)+Ln(50,36,50,102,W,.8)
   +Re(37,104,26,5,Y)+Re(48,109,4,14,R)+Ci(50,126,3.5,Y)+thick(20,60,80,60,Y,2.4)+Ci(50,60,3,R)
   +Ln(20,60,13,86)+Ln(20,60,27,86)+P('M11 86Q20 96 29 86Z',R)+Ln(80,60,73,86)+Ln(80,60,87,86)+P('M71 86Q80 96 89 86Z',R)],
 ['IX','L’Hermite','Sagesse, recherche, patience','Isolement, lenteur',()=>sky(N)+[[14,30],[30,40],[86,32],[74,46],[20,60],[88,64]].map(([x,y])=>star(x,y,2.2,.9,4,W,0,.5)).join('')
   +P('M5 149L30 104L44 120L62 92L95 140V149Z',Gy)+P('M30 104L35 113L40 108L44 120',null,1)+`<circle cx="44" cy="76" r="20" fill="${Y}" opacity=".28"/>`
   +thick(66,48,76,146,Br,3)+Ln(66,52,50,58,K,1.4)+P('M38 62H50L52 66V88L50 92H38L36 88V66Z',Y)+P('M39.5 67H48.5V87H39.5Z',W,1)+star(44,77,6,3,6,R,0,.8)+P('M40 62Q44 56 48 62Z',Y,1)],
 ['X','La Roue de Fortune','Changement, cycle, chance','Revers, stagnation',()=>thick(50,84,28,142,Br,3.4)+thick(50,84,72,142,Br,3.4)+Re(20,138,60,8,Br)
   +Ci(50,84,31,R)+Ci(50,84,24,C)+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return Ln(50+6*Math.cos(a),84+6*Math.sin(a),50+24*Math.cos(a),84+24*Math.sin(a),K,2.2)}).join('')+Ci(50,84,6,Y)
   +['T','A','R','O'].map((t,i)=>{const a=-Math.PI/2+i*Math.PI/2;return`<text x="${50+27.5*Math.cos(a)}" y="${84+27.5*Math.sin(a)+2.2}" font-size="6.5" font-family="Cinzel,serif" font-weight="700" fill="${W}" text-anchor="middle">${t}</text>`}).join('')
   +thick(81,84,88,84,Y,2)+thick(88,84,88,92,Y,2)+star(50,40,5,2,5,Y)],
 ['XI','La Force','Courage, maîtrise, énergie','Impulsivité, faiblesse',()=>lem(50,42,16)+star(50,94,33,24,18,Y,0,1.2)+Ci(50,94,17,F)
   +Ci(37,80,4,F)+Ci(63,80,4,F)+`<circle cx="44" cy="90" r="2" fill="${K}"/><circle cx="56" cy="90" r="2" fill="${K}"/>`+P('M46 98H54L50 103Z',Br,1)+P('M50 103V106M44 107Q50 112 56 107',null,1.2)+P('M42 112Q50 118 58 112L56 116Q50 120 44 116Z',R,1)],
 ['XII','Le Pendu','Pause, sacrifice, autre regard','Blocage, attente vaine',()=>Re(16,38,9,111,G)+Re(75,38,9,111,G)+[52,70,90,112].map(y=>Re(11,y,5,3,R,1)+Re(84,y+6,5,3,R,1)).join('')+Re(14,30,72,9,Y)
   +Ln(50,39,50,54,K,1.6)+thick(50,54,50,88,B,5)+P('M50 62L40 72L50 80',null,7)+P('M50 62L40 72L50 80',R,4.6)+P('M41 86H59L61 114H39Z',R)+P('M41 86H50V114H39Z',B)+Re(38,84,24,4,Y,1)
   +Ci(50,122,8,F)+P('M42 124Q44 136 50 138Q56 136 58 124Q50 130 42 124Z',Y)+`<circle cx="47" cy="121" r="1" fill="${K}"/><circle cx="53" cy="121" r="1" fill="${K}"/>`],
 ['XIII','','Transformation, fin, renouveau','Résistance au changement',()=>P('M5 128H95V149H5Z',K)+[14,26,40,62,76,88].map(x=>P(`M${x} 128q-3-8 0-12q3 4 0 12z`,G,1)+P(`M${x} 128q4-6 8-6q-2 5-8 6z`,G,1)).join('')
   +thick(24,142,74,38,Br,3)+P('M74 38Q46 28 24 52Q48 40 72 46Z',Gy)+Ln(30,48,70,40,W,.8)
   +Ci(50,104,13,W)+Re(44,113,12,8,W)+`<circle cx="45" cy="103" r="3.2" fill="${K}"/><circle cx="55" cy="103" r="3.2" fill="${K}"/>`+P('M50 107L48 111H52Z',K,1)+Ln(47,113,47,121,K,1)+Ln(50,113,50,121,K,1)+Ln(53,113,53,121,K,1)
   +Ci(80,72,4,W)+Ci(80,72,1.6,Y,1)],
 ['XIV','Tempérance','Harmonie, patience, guérison','Excès, impatience',()=>P('M50 60Q22 34 10 76Q26 70 24 92Q38 78 50 86Z',B)+P('M50 60Q78 34 90 76Q74 70 76 92Q62 78 50 86Z',R)
   +star(50,36,7,3,5,Y)+P('M64 80Q50 96 36 108',null,6.4)+P('M64 80Q50 96 36 108',S,4)
   +P('M60 70H74L72 82Q67 86 62 82Z',R)+Re(65,82,4,4,R,1)+P('M26 104H40L38 116Q33 120 28 116Z',B)+Re(31,116,4,4,B,1)
   +ground()+P('M50 128q-4-10 0-14q4 4 0 14z',Y,1)],
 ['XV','Le Diable','Passion, désir, emprise','Libération, dépendance',()=>P('M50 66Q30 44 8 54Q16 62 12 74Q22 70 24 80Q32 74 50 84Z',B)+P('M50 66Q70 44 92 54Q84 62 88 74Q78 70 76 80Q68 74 50 84Z',B)
   +P('M41 60Q30 48 33 34Q40 50 46 58Z',Y)+P('M59 60Q70 48 67 34Q60 50 54 58Z',Y)+P('M38 60Q38 92 50 96Q62 92 62 60Q50 66 38 60Z',R)
   +P('M42 72L48 70L47 75Z',W,1)+P('M58 72L52 70L53 75Z',W,1)+P('M44 84Q50 90 56 84',null,1.4)+star(50,64,3,1.3,5,Y,Math.PI,.6)
   +Re(38,104,24,22,R)+hatch(38,104,24,22)+Array.from({length:9},(_,i)=>`<ellipse cx="${16+i*8.5}" cy="${132+((i%2)?1:-1)}" rx="${i%2?3:4.5}" ry="${i%2?4.5:3}" fill="none" stroke="${K}" stroke-width="2.6"/><ellipse cx="${16+i*8.5}" cy="${132+((i%2)?1:-1)}" rx="${i%2?3:4.5}" ry="${i%2?4.5:3}" fill="none" stroke="${Gy}" stroke-width="1.2"/>`).join('')
   +thick(80,90,76,124,Br,2.6)+P('M80 90Q72 80 80 70Q84 78 86 74Q88 84 80 90Z',Y)+P('M80 88Q77 82 80 77Q83 82 80 88Z',R,1)],
 ['XVI','La Maison Dieu','Bouleversement, révélation','Crise évitée de justesse',()=>ground()+Re(34,64,32,80,F)+[72,80,88,96,104,112,120,128,136].map((y,i)=>Ln(34,y,66,y,K,.7)+Ln(i%2?42:50,y,i%2?42:50,y+8,K,.7)+Ln(i%2?58:58,y,58,y+8,K,.7)).join('')
   +Re(30,56,40,10,Y)+[33,45,57].map(x=>Re(x,51,6,5,Y,1)).join('')+Re(46,98,8,12,B)+Re(38,78,6,8,B)+Re(56,78,6,8,B)+P('M46 136V126Q50 120 54 126V136Z',K)
   +`<g transform="rotate(28 68 40)">${crown(68,40,.9)}</g>`+P('M95 22L76 34L82 36L62 56L72 40L66 38L84 24Z',Y)+P('M90 25L79 33',R,1)
   +[[20,48,R],[26,70,B],[16,90,Y],[80,62,R],[86,84,Y],[24,110,B],[82,104,R]].map(([x,y,c])=>Ci(x,y,2.6,c,1)).join('')],
 ['XVII','L’Étoile','Espoir, inspiration, chance','Désillusion',()=>sky(N)+star(50,48,22,8,8,R,Math.PI/8)+star(50,48,20,8,8,Y)
   +[[20,30],[80,30],[16,56],[84,56],[26,76],[74,76],[50,22]].map(([x,y],i)=>star(x,y,5,2,8,i%2?Y:W,0,.8)).join('')
   +P('M5 122Q50 114 95 122V149H5Z',S)+[128,134,140].map(y=>P(`M12 ${y}q6-3 12 0t12 0t12 0t12 0t12 0t12 0`,null,.8)).join('')
   +P('M5 108Q20 104 30 112V122H5Z',G)+P('M30 92Q22 92 22 102Q24 110 32 108L36 96Z',R)+P('M34 96Q40 104 44 124',S,3)+P('M70 92Q78 92 78 102Q76 110 68 108L64 96Z',B)+P('M66 96Q60 106 58 124',S,3)],
 ['XVIII','La Lune','Rêve, intuition, illusions','Confusion, peur',()=>rays(50,44,15,22,16,Y,R)+Ci(50,44,14,Y)+P('M52 30A14 14 0 0 1 52 58A11 11 0 0 0 52 30Z',B)+`<circle cx="45" cy="42" r="1.4" fill="${K}"/>`+P('M43 50Q45 52 47 50',null,1)
   +[[30,68],[40,72],[60,72],[70,68],[50,76]].map(([x,y],i)=>drop(x,y,1,[R,Y,B][i%3])).join('')
   +Re(10,78,16,44,Y)+Re(8,72,20,6,Y)+[10,16,22].map(x=>Re(x,68,3.5,4,Y,1)).join('')+Re(74,78,16,44,Y)+Re(72,72,20,6,Y)+[74,80,86].map(x=>Re(x,68,3.5,4,Y,1)).join('')+Re(15,90,6,10,K)+Re(79,90,6,10,K)
   +P('M5 122Q30 110 50 112Q70 110 95 122V149H5Z',G)+P('M44 128Q48 112 52 100Q54 112 58 128Z',F,1)
   +P('M5 130H95V149H5Z',S)+P('M44 140Q50 132 56 140Q50 146 44 140Z',N)+P('M44 138Q38 132 40 128M56 138Q62 132 60 128',null,1.6)+Ln(50,140,50,146,K,1.2)],
 ['XIX','Le Soleil','Joie, réussite, clarté','Orgueil, réussite retardée',()=>rays(50,52,17,32,16,Y,R)+Ci(50,52,17,Y)
   +`<circle cx="44" cy="49" r="1.6" fill="${K}"/><circle cx="56" cy="49" r="1.6" fill="${K}"/>`+P('M50 50V57H48M44 61Q50 65 56 61',null,1.2)+P('M41 46Q44 44 46 46M54 46Q56 44 59 46',null,1)
   +[[22,84],[34,92],[50,96],[66,92],[78,84]].map(([x,y],i)=>drop(x,y,1.1,[R,B,Y,G,R][i])).join('')
   +ground()+Re(8,110,84,18,Y)+[116,122].map((y,i)=>Ln(8,y,92,y,K,.8)).join('')+[16,30,44,58,72,86].map((x,i)=>Ln(x+(i%2)*7,110,x+(i%2)*7,116,K,.8)+Ln(x,116,x,122,K,.8)+Ln(x+7,122,x+7,128,K,.8)).join('')],
 ['XX','Le Jugement','Renaissance, appel, révélation','Doute, regret',()=>Array.from({length:9},(_,i)=>Ln(50,40,10+i*10,96,Y,1.4)).join('')
   +P('M5 22H95V40Q88 48 80 42Q74 50 66 44Q58 52 50 44Q42 52 34 44Q26 50 20 42Q12 48 5 40Z',B)+P('M5 36Q12 44 20 38Q26 46 34 40Q42 48 50 40Q58 48 66 40Q74 46 80 38Q88 44 95 36',null,1)
   +thick(46,42,28,78,Y,2.6)+P('M30 74L20 90L36 82Z',Y)+P('M38 58L60 62L58 78L36 74Z',W)+Ln(48,60,47,76,R,2.4)+Ln(37,66,59,70,R,2.4)
   +ground()+P('M30 116H70V140H30Z',G)+P('M28 116L46 104L74 112L70 116Z',G)+P('M40 124h20v14h-20z',K,1)],
 ['XXI','Le Monde','Accomplissement, réussite','Inachevé, retard',()=>`<ellipse cx="50" cy="85" rx="23" ry="36" fill="none" stroke="${K}" stroke-width="8"/><ellipse cx="50" cy="85" rx="23" ry="36" fill="none" stroke="${G}" stroke-width="5.4"/>`
   +Array.from({length:22},(_,i)=>{const a=i*2*Math.PI/22,x=50+23*Math.cos(a),y=85+36*Math.sin(a);return`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="1.4" ry="3.2" transform="rotate(${(a*180/Math.PI+90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#2c6b42"/>`}).join('')
   +P('M44 45L56 53M56 45L44 53',null,4)+P('M44 45L56 53M56 45L44 53',R,2.4)+P('M44 117L56 125M56 117L44 125',null,4)+P('M44 117L56 125M56 117L44 125',R,2.4)
   +Ci(50,85,11,B)+P('M43 80Q47 76 50 80T57 82M42 88Q48 92 56 88',Y,1.2)+star(50,85,5,2,8,Y,0,.6)
   +Ci(16,34,8,W)+Ci(16,31,3,F,1)+P('M11 36Q16 42 21 36',Y,1)+Ci(84,34,8,Y)+P('M79 34L84 30L89 34L84 40Z',Br,1)
   +Ci(16,138,8,Br)+P('M11 134Q12 129 14 133M21 134Q20 129 18 133',null,1.2)+`<circle cx="14" cy="138" r=".9" fill="${K}"/><circle cx="18" cy="138" r=".9" fill="${K}"/>`
   +Ci(84,138,8,Y)+star(84,138,7,4.5,10,'#d89a2b',0,.6)+Ci(84,138,3.6,F,.8)]];

// ---------- arcanes mineurs ----------
const SUITS={C:['Coupe','Coupes','Émotions, amour, relations'],D:['Denier','Deniers','Argent, travail, biens'],E:['Épée','Épées','Conflits, décisions, pensée'],B:['Bâton','Bâtons','Action, énergie, projets']};
const RANKS=['As','II','III','IV','V','VI','VII','VIII','IX','X','Valet','Cavalier','Reine','Roi'];
const RK=['commencement, potentiel','dualité, choix','création, croissance','stabilité, fondations','épreuve, remise en cause','harmonie, échange','réflexion, défi','mouvement, ordre','aboutissement','accomplissement, transition','nouvelle, apprentissage','mouvement, quête','intuition, maîtrise','autorité, réalisation'];
function suitSym(s,x,y,k,rot=0){const g=inner=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inner}</g>`;
  if(s==='C')return g(P('M-7-9H7Q7 2 0 4Q-7 2-7-9Z',Y,1.2)+Ln(-6.6,-5,6.6,-5,R,1.6)+Re(-1.3,4,2.6,6,Y,1)+P('M-6 12.5Q0 8 6 12.5Z',Y,1.1));
  if(s==='D')return g(Ci(0,0,9,Y,1.2)+Ci(0,0,6,null,.7)+P('M0-5Q2-2 0 0Q-2-2 0-5ZM0 5Q2 2 0 0Q-2 2 0 5ZM-5 0Q-2 2 0 0Q-2-2-5 0ZM5 0Q2 2 0 0Q2-2 5 0Z',R,.6)+Ci(0,0,1.3,B,.5));
  if(s==='E')return g(P('M-1.8-11L0-15L1.8-11V6H-1.8Z',Gy,1)+Ln(0,-11,0,5,W,.6)+Re(-6.5,6,13,2.6,Y,1)+Re(-1.3,8.6,2.6,5,R,1)+Ci(0,15,1.9,Y,.9));
  return g(P('M-2-14H2L2.8 14H-2.8Z',G,1.1)+Ln(-2.2,-6,2.3,-6,K,.8)+Ln(-2.5,4,2.6,4,K,.8)+P('M2-10q5-3 6 0q-4 2-6 0Z',Y,.7)+P('M-2.4 0q-5-3-6 0q4 2 6 0Z',Y,.7)+P('M-2-14L0-17L2-14Z',R,.8))}
const PIPS={2:[[50,0],[50,100]],3:[[50,0],[50,50],[50,100]],4:[[0,0],[100,0],[0,100],[100,100]],5:[[0,0],[100,0],[50,50],[0,100],[100,100]],6:[[0,0],[100,0],[0,50],[100,50],[0,100],[100,100]],7:[[0,0],[100,0],[50,25],[0,50],[100,50],[0,100],[100,100]],8:[[0,0],[100,0],[50,25],[0,50],[100,50],[50,75],[0,100],[100,100]],9:[[0,0],[100,0],[0,33.3],[100,33.3],[50,50],[0,66.7],[100,66.7],[0,100],[100,100]],10:[[0,0],[100,0],[50,16.7],[0,33.3],[100,33.3],[0,66.7],[100,66.7],[50,83.3],[0,100],[100,100]]};
const HEAD={11:()=>`<g transform="translate(0 4)">${P('M36 58Q38 42 50 40Q62 42 64 58Z',G)+Re(34,56,32,6,Y)+P('M60 44Q72 28 84 32Q74 38 66 50Z',R)}</g>`,
  12:()=>`<g transform="translate(50 66) scale(1.25) translate(-50 -56)">`+P('M34 66L30 56Q34 44 44 40L52 34L54 40Q64 44 66 54L60 56L54 50Q48 56 50 66Z',W)+P('M44 40L52 34L54 40Q48 42 44 40Z',Br)+`<circle cx="56" cy="46" r="1.4" fill="${K}"/>`+P('M44 42Q38 50 40 62',Br,1.6)+'</g>',
  13:()=>`<g transform="translate(50 61) scale(.75) translate(-50 -61)">${P('M34 62L32 46L40 52L46 40L50 48L54 40L60 52L68 46L66 62Z',Y)+[40,50,60].map(x=>Ci(x,57,2,R,.8)).join('')+Ci(50,40,2.4,W,.8)}</g>`,
  14:()=>crown(50,56,1)+Ln(50,47,50,40,K,2)+Ln(46.5,43,53.5,43,K,2)};
const TINT={11:'#d9ead5',12:'#d6e1f2',13:'#f4d6d4',14:'#f6e6b4'};
const flower=(x,y,k=1,c=R)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M0-4Q2-1 0 0Q-2-1 0-4ZM0 4Q2 1 0 0Q-2 1 0 4ZM-4 0Q-1 2 0 0Q-1-2-4 0ZM4 0Q1 2 0 0Q1-2 4 0Z',c,.6)}${Ci(0,0,1.2,Y,.5)}</g>`;
const vine=()=>P('M50 30Q44 46 50 62T50 94T50 126T50 140',null,.8)+[44,70,100,124].map((y,i)=>P(`M50 ${y}q${i%2?6:-6}-4 ${i%2?9:-9} 0q${i%2?-4:4} 3 ${i%2?-9:9} 0z`,G,.6)).join('');
const ROBE={11:G,13:R,14:B};
function minorArt(s,r){
  const frame=`<rect x="10" y="26" width="80" height="118" rx="4" fill="none" ${st(.6)}/>`+[[14,30],[86,30],[14,140],[86,140]].map(([x,y],i)=>flower(x,y,.9,i%2?B:R)).join('');
  if(r===1)return frame+rays(50,84,18,40,24,Y,'#e4a52e')+Ci(50,84,18,W,1.2)+suitSym(s,50,84,2.4)+flower(50,128,1.3)+flower(50,40,1.3,B);
  if(r<=10){const k=r<=4?1.25:r<=7?1.05:.92,tilt=s==='E'||s==='B';
    return frame+(r%2===0&&r<=6?vine():'')+PIPS[r].map(([px,py],i)=>suitSym(s,30+px*.4,40+py*.88,k,tilt?(px===50?0:px===0?-18:18):0)).join('')}
  let fig='';
  if(r!==12){const robe=ROBE[r];fig=P('M28 140Q30 92 50 84Q70 92 72 140Z',robe)+hatch(28,96,44,44)+P('M40 86Q50 94 60 86L58 82H42Z',Y,1)
    +(r===13?P('M40 66Q38 84 34 92Q42 90 44 80ZM60 66Q62 84 66 92Q58 90 56 80Z',Y,1):'')
    +Ci(50,70,10,F)+`<circle cx="46.5" cy="69" r="1.2" fill="${K}"/><circle cx="53.5" cy="69" r="1.2" fill="${K}"/>`+P('M50 70V74H48.6M47 77Q50 79 53 77',null,.9)
    +(r===14?P('M42 74Q44 86 50 88Q56 86 58 74Q54 80 50 80Q46 80 42 74Z',Br,1):'')}
  else fig=P('M30 140Q34 104 50 98Q66 104 70 140Z',Br)+hatch(30,104,40,36);
  return`<rect x="12" y="30" width="76" height="110" rx="6" fill="${TINT[r]}" ${st(1)}/>`+fig+HEAD[r]()+suitSym(s,50,116,1.6)}

// ---------- API ----------
export function tarotIds(majorsOnly){const ids=MAJ.map((_,i)=>'M'+i);if(!majorsOnly)for(const s of'CDEB')for(let r=1;r<=14;r++)ids.push(s+r);return ids}
export function tarotName(id){if(id[0]==='M'){const i=+id.slice(1);return i===13?'L’Arcane sans nom':MAJ[i][1]}const s=id[0],r=+id.slice(1),su=SUITS[s];
  return r===1?`As ${s==='E'?'d’':'de '}${su[0]}`:`${r<=10?r:RANKS[r-1]} ${s==='E'?'d’':'de '}${r<=10?su[1]:su[0]}`}
export function tarotMeaning(id,rev){if(id[0]==='M'){const m=MAJ[+id.slice(1)];return rev?m[3]:m[2]}const s=id[0],r=+id.slice(1);
  return`${SUITS[s][2]} : ${RK[r-1]}${rev?' (contrarié, retardé ou bloqué)':''}`}
const DEFS=`<defs><pattern id="tx" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#000" stroke-opacity=".16" stroke-width=".7"/></pattern></defs>`;
export function tarotSVG(id){
  let num,name,art;
  if(id[0]==='M'){const i=+id.slice(1),m=MAJ[i];num=m[0];name=m[1].toUpperCase();art=m[4]()}
  else{const s=id[0],r=+id.slice(1);num=r<=10?RANKS[r-1].toUpperCase():'';name=r<=10?SUITS[s][1].toUpperCase():`${RANKS[r-1]} ${s==='E'?'D’':'DE '}${SUITS[s][0]}`.toUpperCase();art=minorArt(s,r)}
  const fs=name.length>16?6:name.length>12?7:8;
  return`<svg viewBox="0 0 100 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${DEFS}<rect width="100" height="170" rx="6" fill="${C}"/>
<rect x="5" y="21" width="90" height="128" fill="${C}"/><g>${art}</g>
<rect x="5" y="5" width="90" height="16" fill="${C}" ${st(1.4)}/><rect x="5" y="149" width="90" height="16" fill="${C}" ${st(1.4)}/>
<rect x="5" y="5" width="90" height="160" rx="2" fill="none" ${st(2)}/><rect x="2" y="2" width="96" height="166" rx="5" fill="none" stroke="${K}" stroke-width=".8"/>
<text x="50" y="16.5" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="9" fill="${K}">${num}</text>
<text x="50" y="160" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="${fs}" fill="${K}" letter-spacing=".3">${name}</text></svg>`}
export function tarotBackSVG(){
  const pts=[];for(let y=0;y<6;y++)for(let x=0;x<4;x++)pts.push([20+x*20+(y%2)*10,22+y*25]);
  return`<svg viewBox="0 0 100 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="170" rx="6" fill="#1d2f5e"/>
<rect x="5" y="5" width="90" height="160" rx="3" fill="none" stroke="${Y}" stroke-width="1.4"/><rect x="8" y="8" width="84" height="154" rx="2" fill="none" stroke="${Y}" stroke-width=".6"/>
${pts.map(([x,y])=>`<path d="M${x} ${y-4}L${x+1.2} ${y-1.2}L${x+4} ${y}L${x+1.2} ${y+1.2}L${x} ${y+4}L${x-1.2} ${y+1.2}L${x-4} ${y}L${x-1.2} ${y-1.2}Z" fill="${Y}" opacity=".55"/>`).join('')}
<circle cx="50" cy="85" r="20" fill="#1d2f5e" stroke="${Y}" stroke-width="1.4"/>${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return`<line x1="${50+13*Math.cos(a)}" y1="${85+13*Math.sin(a)}" x2="${50+(i%2?16:18.5)*Math.cos(a)}" y2="${85+(i%2?16:18.5)*Math.sin(a)}" stroke="${Y}" stroke-width="1.2"/>`}).join('')}
<circle cx="50" cy="85" r="11" fill="${Y}"/><path d="M50 78A7 7 0 1 0 50 92A5.5 5.5 0 1 1 50 78Z" fill="#1d2f5e"/></svg>`}
