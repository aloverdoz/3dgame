// Original side elevations for the quartermaster and equipment grid.
const steel='#a6bbc4',edge='#edf5ee',dark='#354854',gold='#ffbd48',green='#88a88c',rust='#c77c46'
const box=(x,y,w,h,c=steel,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const path=(d,c=steel)=>`<path d="${d}" fill="${c}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=s=>'<svg width="384" height="144" viewBox="0 0 160 60" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function rifle(i){
 const wood=[0,4,7,9].includes(i),small=[3,14].includes(i),pistol=[12,13].includes(i),bull=[6,15].includes(i)
 const c=wood?rust:[1,8,10].includes(i)?'#d8b27f':steel
 if(pistol)return box(49,12,i===12?65:55,14,steel)+box(50,13,51,2,edge)+path('M55 25H75L68 52H48Z',dark)+box(69,26,17,10,steel)+box(73,26,10,7,dark)+repeat(4,j=>box(54+j*3,15,1,9,dark))
 const end=small?127:156,mag=bull?39:73
 return box(36,21,end-40,5,'#879aaa')+box(end-12,19,12,8,steel)+box(end-26,12,3,11,steel)+
 path(bull?'M6 17H60V34H23L7 40Z':'M6 19H47V27H37L8 39Z',c)+box(5,18,4,22,steel)+
 path('M53 29H64L59 46H48Z',dark)+box(60,31,13,7,steel)+box(62,31,8,5,dark)+
 (i===8?box(67,28,23,22,green):i===10?'':path(`M${mag} 30h12l${wood?4:0} 13 5 7 -12 4 -7 -12Z`,steel))+
 box(43,16,44,16,'#647888')+box(43,16,44,3,edge)+box(51,22,25,3,dark)+box(73,21,5,4,steel)+
 box(87,17,small?14:i===10?36:25,13,c)+repeat(small?3:5,j=>box(89+j*4,19,2,6,dark))+
 ([9,10,6].includes(i)?box(53,5,39,7,steel)+box(80,3,13,11,edge)+box(58,11,18,6,dark):[2,5,15].includes(i)?path('M49 16L55 7H83L88 16H81L79 11H58L55 16Z',steel):box(48,12,6,6,steel))+
 (i===7||i===8?path('M119 25L130 47H126L116 25Z',steel):'')
}
const emblem=box(76,19,8,24,edge)+box(68,27,24,8,edge)
const icons={mag:path('M63 6H84L87 29 99 46 79 55 67 34Z',steel)+repeat(3,j=>path(`M${67+j*6} 12h2l4 19 9 15h-2l-9 -15Z`,dark)),
 bandage:box(55,14,50,33,edge,10)+circle(92,30,16,steel)+circle(92,30,8,dark)+box(64,14,8,33,gold),
 med:box(67,4,26,12,steel)+box(52,11,56,41,'#cd534a',6)+emblem,
 frag:box(73,4,18,14,steel)+circle(80,34,21,green)+repeat(3,j=>box(62,23+j*10,36,3,dark))+box(78,14,4,40,dark)+path('M84 4L102 9 113 35 108 36 96 14 84 11Z',edge),
 bomb:repeat(4,j=>box(53+j*14,10,13,41,rust))+box(50,18,60,7,dark)+box(50,37,60,7,dark)+box(70,18,22,22,steel)+box(73,21,16,10,dark),
 hammer:'<g transform="rotate(32 80 30)">'+box(76,8,8,50,rust)+box(54,4,49,15,steel)+box(95,2,10,19,edge)+'</g>',
 kit:box(55,21,53,32,green)+box(58,2,3,23,edge)+box(64,27,36,15,dark)+repeat(5,j=>box(68+j*6,37-j*2,3,4+j*2,gold)),
 armor:path('M57 5H70L80 16 90 5H103V23L109 29 102 55H58L51 29 57 23Z',green)+box(63,18,34,30,dark)+repeat(4,j=>box(65,21+j*7,30,3,steel)),
 pack:box(69,2,22,8,steel)+box(58,7,44,49,green,8)+box(50,28,60,23,dark,5)+box(61,24,38,27,green,5)+box(61,31,38,3,dark)+box(73,12,14,7,gold),
 grip:box(64,4,32,8,edge)+box(72,10,16,43,steel)+repeat(5,j=>box(72,20+j*6,16,2,dark)),
 silencer:box(33,22,94,17,steel)+repeat(7,j=>box(39+j*4,22,2,17,dark))+box(117,22,6,17,dark),
 optic:box(49,21,64,17,steel)+box(94,16,20,27,edge)+box(67,14,14,31,dark)+box(61,41,29,6,steel),
 camo:path('M62 7L77 3 94 7 117 44 99 49 95 39 95 55H63V38L56 49 40 44Z',green)+repeat(7,j=>box(61+(j*13)%31,10+j*6,10,5,dark)),
 cargo:box(49,10,62,42,rust)+box(57,10,6,42,edge)+box(96,10,6,42,edge)+box(49,25,62,7,dark)}
for(let i=0;i<16;i++)icons['gun'+i]=rifle(i)
for(let i=0;i<3;i++)icons['ammo'+i]=repeat(5,j=>box(53+12*j,20,9,30,'#dcab58')+box(52+12*j,48,11,4,edge)+path(`M${53+12*j} 21l4 -15 5 15Z`,[edge,dark,'#fe6947'][i]))
for(const [k,c] of Object.entries({wood:rust,iron:steel,stone:'#b5b6b3'}))icons[k]=repeat(3,j=>box(46-j*4,9+j*15,76,13,c)+box(47-j*4,10+j*15,14,11,dark)+(k==='iron'?box(49-j*4,13+j*15,10,5,steel):''))
for(const k of ['heli','fast'])icons[k]=box(36,6,103,3,edge)+box(84,7,5,14,steel)+path('M14 12H20L27 25 77 19H108Q128 24 129 40L110 44H70L57 31 16 30Z',k==='fast'?gold:green)+box(100,23,17,12,dark)+box(66,48,59,3,steel)+box(17,8,3,30,edge)
export default Object.fromEntries(Object.entries(icons).map(([k,v])=>[k,svg(v)]))
