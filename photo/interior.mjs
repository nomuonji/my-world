// Photo-local observations: pixel crops are never represented as new camera positions.
export const interiors={
 club:{name:'貸し役の共同利用室',room:'共用室',zones:[
 {id:'reception',label:'受付',x:.25,y:.74,zoom:2.05,note:'参加券を渡す受付。会費と貸し役の入口。'},
 {id:'craft',label:'制作机',x:.38,y:.45,zoom:2.3,note:'小道具を調整している制作机。'},
 {id:'trial',label:'鳥型衣装の試演',x:.79,y:.34,zoom:1.9,note:'大きな鳥型衣装の試演区画。'}]}
};
export function cropRect(w,h,x=.5,y=.5,zoom=1){if(!(w>0&&h>0&&zoom>=1&&Number.isFinite(x)&&Number.isFinite(y)))throw Error('Invalid crop');const cw=w/zoom,ch=h/zoom;return {x:Math.max(0,Math.min(w-cw,x*w-cw/2)),y:Math.max(0,Math.min(h-ch,y*h-ch/2)),w:cw,h:ch};}
