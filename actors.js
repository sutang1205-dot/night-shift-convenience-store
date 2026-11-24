const PIXEL_SPRITES={
 clerk:['....HHHH....','...HHHHHH...','...HSSSSH...','...HSESSH...','....SSSS....','....CSSC....','...CCACCC...','..SCCACCCS..','..SAAAAAAS..','..SAAAAAAS..','...AAAAAA...','...AAAAAA...','...PPPPPP...','...PP.PPP...','...PP.PP....','...PP.PP....','...BB.BB....','..BBB.BBB...'],
 thief:['....HHHH....','...HHHHHH...','...HSSSSH...','...HSESSH...','....SSSS....','...CCCCCC...','...CCCCCC...','..SCCCCCCS..','..SCCCCCCS..','..SCCCCCCS..','...CCCCCC...','...CCCCCC...','...PPPPPP...','...PP.PPP...','...PP.PP....','...PP.PP....','...BB.BB....','..BBB.BBB...'],
 guard:['....GGGG....','...GGYGGG...','..GGGGGGG...','...HSSSSH...','...HSESSH...','....SSSS....','...UUVUUU...','..UUUVUUUU..','..SUUVUUUS..','..SUUUUUUS..','..SUUUUUUS..','...UUUUUU...','...PPPPPP...','...PP.PPP...','...PP.PP....','...PP.PP....','...BB.BB....','..BBB.BBB...'],
 fence:['....HHHH....','...HHHHHH...','...HSSSSH...','...HGGGSH...','....SSSS....','...TTVTTT...','...TTVTTT...','..TTTVTTTT..','..STTVTTTS..','..STTTTTTS..','..STTTTTTS..','...TTTTTT...','...TTTTTT...','...PP.PPP...','...PP.PP....','...PP.PP....','...BB.BB....','..BBB.BBB...']
};
PIXEL_SPRITES.courier=PIXEL_SPRITES.guard;
PIXEL_SPRITES.student=PIXEL_SPRITES.clerk;
PIXEL_SPRITES.landlord=PIXEL_SPRITES.clerk;
PIXEL_SPRITES.sister=PIXEL_SPRITES.clerk;
function paintPortrait(host,id){
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=36;canvas.style.cssText='width:100%;height:100%;object-fit:contain;image-rendering:pixelated';host.replaceChildren(canvas);
 const c=canvas.getContext('2d'),r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const styles={sister:['#474438','#6e886d'],guard:['#77786a','#536f68'],courier:['#443d30','#ae8b56'],student:['#3a3f37','#8b7c6b'],landlord:['#827e69','#8c9574'],fence:['#363c35','#3d5148']};const [hair,coat]=styles[id]||styles.sister;
 r(0,0,32,36,'#afb99e');r(2,2,28,32,'#c2c8af');r(5,27,23,9,coat);r(9,24,15,8,coat);r(13,22,7,5,'#b79d7d');r(9,6,15,17,hair);r(11,10,11,14,'#cdb18b');r(10,8,13,5,hair);r(11,13,2,6,hair);r(14,15,2,1,'#425044');r(20,15,2,1,'#425044');r(18,17,1,3,'#a5896e');r(16,21,4,1,'#a5896e');r(12,27,3,6,'#c8c4a7');r(21,27,2,7,'#c8c4a7');
 if(id==='guard'){r(8,7,17,4,'#4e685f');r(7,11,19,2,'#394f47');r(16,8,3,2,'#b9ad7b');r(21,28,3,2,'#b9ad7b');}
 if(id==='courier'){r(8,7,17,5,'#ac8954');r(8,11,20,2,'#806c48');r(7,28,2,8,'#655d43');}
 if(id==='sister'){r(8,12,3,13,hair);r(22,12,3,15,hair);}
 if(id==='student'){r(12,14,6,4,'#69705d');r(19,14,5,4,'#69705d');r(13,15,4,2,'#b5b99c');r(20,15,3,2,'#b5b99c');r(17,15,2,1,'#69705d');}
 if(id==='landlord'){r(7,5,8,7,hair);r(21,7,4,8,hair);r(12,18,3,1,'#b39679');r(20,18,3,1,'#b39679');}
 if(id==='fence'){r(12,14,12,3,'#46534a');r(15,27,4,8,'#303f37');}
}
