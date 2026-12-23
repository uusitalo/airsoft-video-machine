// What a computer player can see and hear. Eyes: the same for everyone, sharp in front, only movement at the side, nothing behind.
// Ears: running, walking and shots carry a certain distance and only tell roughly where. Nobody knows anything else.
const SENSE=(()=>{const RAD=Math.PI/180,
 EYES=u=>u.kind==1?160:u.gi==6?145:125, // metres; a scope helps
 // how well he looks towards angle d (0 is straight ahead); at the side only movement catches the eye
 front=(d,mv,L)=>{const a=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))/RAD;return a<30?1:a<55?.75:a<100?(mv>1?.40:.10)*(1-(a-55)/70):L<1.8?.6:0},
 // the head turns while walking and while watching
 head=(u,t)=>(u.sp||0)>.6?Math.sin(t*1.15+(u.ph0??(u.ph0=Math.random()*6)))*.75:0,
 speed=e=>e.sp??Math.hypot(e.vx||0,e.vz||0),
 low=e=>e.human?[1,.6,.28][e.crouch||0]*(e.vis??1):e.p=='prone'?.28:e.p=='kneel'?.6:1,
 move=e=>{const v=speed(e);return v>3?1.75:v>1.5?1.25:v>.4?.75:.42},
 // chance per second to notice; one second in the open at 28 m, several at 100 m
 rate=(u,e,L,t)=>{const mv=move(e),d=Math.atan2(e.z-u.z,e.x-u.x)+u.yaw+head(u,t),f=front(d,mv,L);if(!f)return 0;const shot=e.loud>0||e.trT>0?2.6:1,busy=(u.sup>0?.5:1)*((u.sp||0)>3?.65:1);return Math.min(7,f*low(e)*mv*shot*busy*(u.vf??1)*Math.pow(28/Math.max(L,3),1.3))},
 // how far a sound carries. Spring and gas guns are quiet, running through the woods is not
 carry=e=>{const v=speed(e),s=e.human?e.crouch>0:e.p=='prone'||e.p=='kneel',step=v>3.6?24:v>1.7?13:v>.5?5:0,g=e.human?-1:e.gi,shot=e.loud>0?(g==1?28:g==5?75:g==8?30:55):0;return Math.max(s?step*.45:step,shot)},
 // heard: a place that is a little wrong, more so further away. Someone who runs or shoots himself hears badly
 hear=(u,e,L)=>{const R=carry(e)*((u.sp||0)>3?.55:1)*(u.loud>0?.5:1);if(!R||L>R)return null;const w=1.2+L*.13,a=Math.random()*6.283,r=Math.sqrt(Math.random())*w;return[e.x+Math.cos(a)*r,e.z+Math.sin(a)*r]};
 return{EYES,rate,hear,carry,front,TELL:1.3}})();
