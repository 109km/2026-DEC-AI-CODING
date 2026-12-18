var Ah=Object.defineProperty;var Ch=(n,e,t)=>e in n?Ah(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var $=(n,e,t)=>Ch(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=t(r);fetch(r.href,s)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Eo="174",Rh=0,Jo=1,Ph=2,lc=1,Lh=2,An=3,qn=0,Ot=1,dn=2,Xn=0,Ri=1,Ma=2,Qo=3,el=4,cc=5,ri=100,Ih=101,Dh=102,Uh=103,Nh=104,Fh=200,hc=201,Oh=202,Bh=203,Ea=204,ms=205,kh=206,zh=207,Hh=208,Gh=209,Vh=210,Wh=211,Xh=212,qh=213,Yh=214,ba=0,Ta=1,wa=2,Di=3,Aa=4,Ca=5,Ra=6,Pa=7,uc=0,Kh=1,$h=2,Dn=0,Zh=1,jh=2,Jh=3,Qh=4,eu=5,tu=6,nu=7,dc=300,Ui=301,Ni=302,La=303,Ia=304,As=306,Da=1e3,ai=1001,Ua=1002,an=1003,iu=1004,Dr=1005,vt=1006,Fs=1007,Pn=1008,jt=1009,fc=1010,pc=1011,mr=1012,bo=1013,oi=1014,Ln=1015,li=1016,To=1017,wo=1018,Fi=1020,mc=35902,gc=1021,vc=1022,Ft=1023,_c=1024,yc=1025,Pi=1026,Oi=1027,xc=1028,Ao=1029,Sc=1030,Co=1031,Ro=1033,as=33776,os=33777,ls=33778,cs=33779,Na=35840,Fa=35841,Oa=35842,Ba=35843,ka=36196,za=37492,Ha=37496,Ga=37808,Va=37809,Wa=37810,Xa=37811,qa=37812,Ya=37813,Ka=37814,$a=37815,Za=37816,ja=37817,Ja=37818,Qa=37819,eo=37820,to=37821,hs=36492,no=36494,io=36495,Mc=36283,ro=36284,so=36285,ao=36286,ru=3200,su=3201,Ec=0,au=1,Vn="",It="srgb",Bi="srgb-linear",gs="linear",st="srgb",ui=7680,tl=519,ou=512,lu=513,cu=514,bc=515,hu=516,uu=517,du=518,fu=519,nl=35044,il="300 es",In=2e3,vs=2001;class Gi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const r=i[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const Pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Os=Math.PI/180,oo=180/Math.PI;function Vi(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Pt[n&255]+Pt[n>>8&255]+Pt[n>>16&255]+Pt[n>>24&255]+"-"+Pt[e&255]+Pt[e>>8&255]+"-"+Pt[e>>16&15|64]+Pt[e>>24&255]+"-"+Pt[t&63|128]+Pt[t>>8&255]+"-"+Pt[t>>16&255]+Pt[t>>24&255]+Pt[i&255]+Pt[i>>8&255]+Pt[i>>16&255]+Pt[i>>24&255]).toLowerCase()}function ze(n,e,t){return Math.max(e,Math.min(t,n))}function pu(n,e){return(n%e+e)%e}function Bs(n,e,t){return(1-t)*n+t*e}function Yi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Ht(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class se{constructor(e=0,t=0){se.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Oe{constructor(e,t,i,r,s,a,o,l,c){Oe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c)}set(e,t,i,r,s,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=r,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],p=i[5],g=i[8],v=r[0],m=r[3],d=r[6],M=r[1],E=r[4],_=r[7],P=r[2],w=r[5],A=r[8];return s[0]=a*v+o*M+l*P,s[3]=a*m+o*E+l*w,s[6]=a*d+o*_+l*A,s[1]=c*v+h*M+u*P,s[4]=c*m+h*E+u*w,s[7]=c*d+h*_+u*A,s[2]=f*v+p*M+g*P,s[5]=f*m+p*E+g*w,s[8]=f*d+p*_+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*s*h+i*o*l+r*s*c-r*a*l}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*s,p=c*s-a*l,g=t*u+i*f+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(r*c-h*i)*v,e[2]=(o*i-r*a)*v,e[3]=f*v,e[4]=(h*t-r*l)*v,e[5]=(r*s-o*t)*v,e[6]=p*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ks.makeScale(e,t)),this}rotate(e){return this.premultiply(ks.makeRotation(-e)),this}translate(e,t){return this.premultiply(ks.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const ks=new Oe;function Tc(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function _s(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function mu(){const n=_s("canvas");return n.style.display="block",n}const rl={};function ti(n){n in rl||(rl[n]=!0,console.warn(n))}function gu(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}function vu(n){const e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function _u(n){const e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const sl=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),al=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function yu(){const n={enabled:!0,workingColorSpace:Bi,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===st&&(r.r=Un(r.r),r.g=Un(r.g),r.b=Un(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===st&&(r.r=Li(r.r),r.g=Li(r.g),r.b=Li(r.b))),r},fromWorkingColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},toWorkingColorSpace:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Vn?gs:this.spaces[r].transfer},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Bi]:{primaries:e,whitePoint:i,transfer:gs,toXYZ:sl,fromXYZ:al,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:i,transfer:st,toXYZ:sl,fromXYZ:al,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),n}const je=yu();function Un(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Li(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let di;class xu{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{di===void 0&&(di=_s("canvas")),di.width=e.width,di.height=e.height;const i=di.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=di}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=_s("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Un(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Un(t[i]/255)*255):t[i]=Un(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Su=0;class Po{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=Vi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(zs(r[a].image)):s.push(zs(r[a]))}else s=zs(r);i.url=s}return t||(e.images[this.uuid]=i),i}}function zs(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?xu.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Mu=0;class Bt extends Gi{constructor(e=Bt.DEFAULT_IMAGE,t=Bt.DEFAULT_MAPPING,i=ai,r=ai,s=vt,a=Pn,o=Ft,l=jt,c=Bt.DEFAULT_ANISOTROPY,h=Vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=Vi(),this.name="",this.source=new Po(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new se(0,0),this.repeat=new se(1,1),this.center=new se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==dc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Da:e.x=e.x-Math.floor(e.x);break;case ai:e.x=e.x<0?0:1;break;case Ua:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Da:e.y=e.y-Math.floor(e.y);break;case ai:e.y=e.y<0?0:1;break;case Ua:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Bt.DEFAULT_IMAGE=null;Bt.DEFAULT_MAPPING=dc;Bt.DEFAULT_ANISOTROPY=1;class gt{constructor(e=0,t=0,i=0,r=1){gt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s;const l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],p=l[5],g=l[9],v=l[2],m=l[6],d=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(c+1)/2,_=(p+1)/2,P=(d+1)/2,w=(h+f)/4,A=(u+v)/4,L=(g+m)/4;return E>_&&E>P?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=w/i,s=A/i):_>P?_<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(_),i=w/r,s=L/r):P<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(P),i=A/s,r=L/s),this.set(i,r,s,t),this}let M=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(u-v)/M,this.z=(f-h)/M,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this.w=ze(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this.w=ze(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Eu extends Gi{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t);const r={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Bt(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new Po(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Jt extends Eu{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class wc extends Bt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=an,this.minFilter=an,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class bu extends Bt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=an,this.minFilter=an,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Tr{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let l=i[r+0],c=i[r+1],h=i[r+2],u=i[r+3];const f=s[a+0],p=s[a+1],g=s[a+2],v=s[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=v;return}if(u!==v||l!==f||c!==p||h!==g){let m=1-o;const d=l*f+c*p+h*g+u*v,M=d>=0?1:-1,E=1-d*d;if(E>Number.EPSILON){const P=Math.sqrt(E),w=Math.atan2(P,d*M);m=Math.sin(m*w)/P,o=Math.sin(o*w)/P}const _=o*M;if(l=l*m+f*_,c=c*m+p*_,h=h*m+g*_,u=u*m+v*_,m===1-o){const P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],h=i[r+3],u=s[a],f=s[a+1],p=s[a+2],g=s[a+3];return e[t]=o*g+h*u+l*p-c*f,e[t+1]=l*g+h*f+c*u-o*p,e[t+2]=c*g+h*p+o*f-l*u,e[t+3]=h*g-o*u-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(r/2),u=o(s/2),f=l(i/2),p=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=f*h*u+c*p*g,this._y=c*p*u-f*h*g,this._z=c*h*g+f*p*u,this._w=c*h*u-f*p*g;break;case"YXZ":this._x=f*h*u+c*p*g,this._y=c*p*u-f*h*g,this._z=c*h*g-f*p*u,this._w=c*h*u+f*p*g;break;case"ZXY":this._x=f*h*u-c*p*g,this._y=c*p*u+f*h*g,this._z=c*h*g+f*p*u,this._w=c*h*u-f*p*g;break;case"ZYX":this._x=f*h*u-c*p*g,this._y=c*p*u+f*h*g,this._z=c*h*g-f*p*u,this._w=c*h*u+f*p*g;break;case"YZX":this._x=f*h*u+c*p*g,this._y=c*p*u+f*h*g,this._z=c*h*g-f*p*u,this._w=c*h*u-f*p*g;break;case"XZY":this._x=f*h*u-c*p*g,this._y=c*p*u-f*h*g,this._z=c*h*g+f*p*u,this._w=c*h*u+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(s-c)*p,this._z=(a-r)*p}else if(i>o&&i>u){const p=2*Math.sqrt(1+i-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+c)/p}else if(o>u){const p=2*Math.sqrt(1+o-i-u);this._w=(s-c)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+u-i-o);this._w=(a-r)/p,this._x=(s+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ze(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+r*c-s*l,this._y=r*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-r*o,this._w=a*h-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*e._w+i*e._x+r*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-t;return this._w=p*a+t*this._w,this._x=p*i+t*this._x,this._y=p*r+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=a*u+this._w*f,this._x=i*u+this._x*f,this._y=r*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(e=0,t=0,i=0){I.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ol.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ol.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*i),h=2*(o*t-s*r),u=2*(s*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-s*u,this.z=r+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Hs.copy(this).projectOnVector(e),this.sub(Hs)}reflect(e){return this.sub(Hs.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Hs=new I,ol=new Tr;class wr{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,tn):tn.fromBufferAttribute(s,a),tn.applyMatrix4(e.matrixWorld),this.expandByPoint(tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ur.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ur.copy(i.boundingBox)),Ur.applyMatrix4(e.matrixWorld),this.union(Ur)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,tn),tn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ki),Nr.subVectors(this.max,Ki),fi.subVectors(e.a,Ki),pi.subVectors(e.b,Ki),mi.subVectors(e.c,Ki),On.subVectors(pi,fi),Bn.subVectors(mi,pi),$n.subVectors(fi,mi);let t=[0,-On.z,On.y,0,-Bn.z,Bn.y,0,-$n.z,$n.y,On.z,0,-On.x,Bn.z,0,-Bn.x,$n.z,0,-$n.x,-On.y,On.x,0,-Bn.y,Bn.x,0,-$n.y,$n.x,0];return!Gs(t,fi,pi,mi,Nr)||(t=[1,0,0,0,1,0,0,0,1],!Gs(t,fi,pi,mi,Nr))?!1:(Fr.crossVectors(On,Bn),t=[Fr.x,Fr.y,Fr.z],Gs(t,fi,pi,mi,Nr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const yn=[new I,new I,new I,new I,new I,new I,new I,new I],tn=new I,Ur=new wr,fi=new I,pi=new I,mi=new I,On=new I,Bn=new I,$n=new I,Ki=new I,Nr=new I,Fr=new I,Zn=new I;function Gs(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){Zn.fromArray(n,s);const o=r.x*Math.abs(Zn.x)+r.y*Math.abs(Zn.y)+r.z*Math.abs(Zn.z),l=e.dot(Zn),c=t.dot(Zn),h=i.dot(Zn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Tu=new wr,$i=new I,Vs=new I;class Lo{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Tu.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;$i.subVectors(e,this.center);const t=$i.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector($i,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint($i.copy(e.center).add(Vs)),this.expandByPoint($i.copy(e.center).sub(Vs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const xn=new I,Ws=new I,Or=new I,kn=new I,Xs=new I,Br=new I,qs=new I;class Ac{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=xn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xn.copy(this.origin).addScaledVector(this.direction,t),xn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Ws.copy(e).add(t).multiplyScalar(.5),Or.copy(t).sub(e).normalize(),kn.copy(this.origin).sub(Ws);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Or),o=kn.dot(this.direction),l=-kn.dot(Or),c=kn.lengthSq(),h=Math.abs(1-a*a);let u,f,p,g;if(h>0)if(u=a*l-o,f=a*o-l,g=s*h,u>=0)if(f>=-g)if(f<=g){const v=1/h;u*=v,f*=v,p=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f=-s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*s+o)),f=u>0?-s:Math.min(Math.max(-s,-l),s),p=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-s,-l),s),p=f*(f+2*l)+c):(u=Math.max(0,-(a*s+o)),f=u>0?s:Math.min(Math.max(-s,-l),s),p=-u*u+f*(f+2*l)+c);else f=a>0?-s:s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Ws).addScaledVector(Or,f),p}intersectSphere(e,t){xn.subVectors(e.center,this.origin);const i=xn.dot(this.direction),r=xn.dot(xn)-i*i,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,r=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,r=(e.min.x-f.x)*c),h>=0?(s=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(s=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,xn)!==null}intersectTriangle(e,t,i,r,s){Xs.subVectors(t,e),Br.subVectors(i,e),qs.crossVectors(Xs,Br);let a=this.direction.dot(qs),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;kn.subVectors(this.origin,e);const l=o*this.direction.dot(Br.crossVectors(kn,Br));if(l<0)return null;const c=o*this.direction.dot(Xs.cross(kn));if(c<0||l+c>a)return null;const h=-o*kn.dot(qs);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class dt{constructor(e,t,i,r,s,a,o,l,c,h,u,f,p,g,v,m){dt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c,h,u,f,p,g,v,m)}set(e,t,i,r,s,a,o,l,c,h,u,f,p,g,v,m){const d=this.elements;return d[0]=e,d[4]=t,d[8]=i,d[12]=r,d[1]=s,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=g,d[11]=v,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,r=1/gi.setFromMatrixColumn(e,0).length(),s=1/gi.setFromMatrixColumn(e,1).length(),a=1/gi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){const f=a*h,p=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=p+g*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){const f=l*h,p=l*u,g=c*h,v=c*u;t[0]=f+v*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=p*o-g,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){const f=l*h,p=l*u,g=c*h,v=c*u;t[0]=f-v*o,t[4]=-a*u,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*h,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const f=a*h,p=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=g*c-p,t[8]=f*c+v,t[1]=l*u,t[5]=v*c+f,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const f=a*l,p=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-f*u,t[8]=g*u+p,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=p*u+g,t[10]=f-v*u}else if(e.order==="XZY"){const f=a*l,p=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+v,t[5]=a*h,t[9]=p*u-g,t[2]=g*u-p,t[6]=o*h,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(wu,e,Au)}lookAt(e,t,i){const r=this.elements;return Wt.subVectors(e,t),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),zn.crossVectors(i,Wt),zn.lengthSq()===0&&(Math.abs(i.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),zn.crossVectors(i,Wt)),zn.normalize(),kr.crossVectors(Wt,zn),r[0]=zn.x,r[4]=kr.x,r[8]=Wt.x,r[1]=zn.y,r[5]=kr.y,r[9]=Wt.y,r[2]=zn.z,r[6]=kr.z,r[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],p=i[13],g=i[2],v=i[6],m=i[10],d=i[14],M=i[3],E=i[7],_=i[11],P=i[15],w=r[0],A=r[4],L=r[8],b=r[12],S=r[1],C=r[5],z=r[9],O=r[13],W=r[2],Y=r[6],V=r[10],J=r[14],H=r[3],ae=r[7],fe=r[11],xe=r[15];return s[0]=a*w+o*S+l*W+c*H,s[4]=a*A+o*C+l*Y+c*ae,s[8]=a*L+o*z+l*V+c*fe,s[12]=a*b+o*O+l*J+c*xe,s[1]=h*w+u*S+f*W+p*H,s[5]=h*A+u*C+f*Y+p*ae,s[9]=h*L+u*z+f*V+p*fe,s[13]=h*b+u*O+f*J+p*xe,s[2]=g*w+v*S+m*W+d*H,s[6]=g*A+v*C+m*Y+d*ae,s[10]=g*L+v*z+m*V+d*fe,s[14]=g*b+v*O+m*J+d*xe,s[3]=M*w+E*S+_*W+P*H,s[7]=M*A+E*C+_*Y+P*ae,s[11]=M*L+E*z+_*V+P*fe,s[15]=M*b+E*O+_*J+P*xe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],p=e[14],g=e[3],v=e[7],m=e[11],d=e[15];return g*(+s*l*u-r*c*u-s*o*f+i*c*f+r*o*p-i*l*p)+v*(+t*l*p-t*c*f+s*a*f-r*a*p+r*c*h-s*l*h)+m*(+t*c*u-t*o*p-s*a*u+i*a*p+s*o*h-i*c*h)+d*(-r*o*h-t*l*u+t*o*f+r*a*u-i*a*f+i*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],p=e[11],g=e[12],v=e[13],m=e[14],d=e[15],M=u*m*c-v*f*c+v*l*p-o*m*p-u*l*d+o*f*d,E=g*f*c-h*m*c-g*l*p+a*m*p+h*l*d-a*f*d,_=h*v*c-g*u*c+g*o*p-a*v*p-h*o*d+a*u*d,P=g*u*l-h*v*l-g*o*f+a*v*f+h*o*m-a*u*m,w=t*M+i*E+r*_+s*P;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/w;return e[0]=M*A,e[1]=(v*f*s-u*m*s-v*r*p+i*m*p+u*r*d-i*f*d)*A,e[2]=(o*m*s-v*l*s+v*r*c-i*m*c-o*r*d+i*l*d)*A,e[3]=(u*l*s-o*f*s-u*r*c+i*f*c+o*r*p-i*l*p)*A,e[4]=E*A,e[5]=(h*m*s-g*f*s+g*r*p-t*m*p-h*r*d+t*f*d)*A,e[6]=(g*l*s-a*m*s-g*r*c+t*m*c+a*r*d-t*l*d)*A,e[7]=(a*f*s-h*l*s+h*r*c-t*f*c-a*r*p+t*l*p)*A,e[8]=_*A,e[9]=(g*u*s-h*v*s-g*i*p+t*v*p+h*i*d-t*u*d)*A,e[10]=(a*v*s-g*o*s+g*i*c-t*v*c-a*i*d+t*o*d)*A,e[11]=(h*o*s-a*u*s-h*i*c+t*u*c+a*i*p-t*o*p)*A,e[12]=P*A,e[13]=(h*v*r-g*u*r+g*i*f-t*v*f-h*i*m+t*u*m)*A,e[14]=(g*o*r-a*v*r-g*i*l+t*v*l+a*i*m-t*o*m)*A,e[15]=(a*u*r-h*o*r+h*i*l-t*u*l-a*i*f+t*o*f)*A,this}scale(e){const t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+i,h*l-r*a,0,c*l-r*o,h*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){const r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,f=s*c,p=s*h,g=s*u,v=a*h,m=a*u,d=o*u,M=l*c,E=l*h,_=l*u,P=i.x,w=i.y,A=i.z;return r[0]=(1-(v+d))*P,r[1]=(p+_)*P,r[2]=(g-E)*P,r[3]=0,r[4]=(p-_)*w,r[5]=(1-(f+d))*w,r[6]=(m+M)*w,r[7]=0,r[8]=(g+E)*A,r[9]=(m-M)*A,r[10]=(1-(f+v))*A,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){const r=this.elements;let s=gi.set(r[0],r[1],r[2]).length();const a=gi.set(r[4],r[5],r[6]).length(),o=gi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],nn.copy(this);const c=1/s,h=1/a,u=1/o;return nn.elements[0]*=c,nn.elements[1]*=c,nn.elements[2]*=c,nn.elements[4]*=h,nn.elements[5]*=h,nn.elements[6]*=h,nn.elements[8]*=u,nn.elements[9]*=u,nn.elements[10]*=u,t.setFromRotationMatrix(nn),i.x=s,i.y=a,i.z=o,this}makePerspective(e,t,i,r,s,a,o=In){const l=this.elements,c=2*s/(t-e),h=2*s/(i-r),u=(t+e)/(t-e),f=(i+r)/(i-r);let p,g;if(o===In)p=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===vs)p=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=In){const l=this.elements,c=1/(t-e),h=1/(i-r),u=1/(a-s),f=(t+e)*c,p=(i+r)*h;let g,v;if(o===In)g=(a+s)*u,v=-2*u;else if(o===vs)g=s*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const gi=new I,nn=new dt,wu=new I(0,0,0),Au=new I(1,1,1),zn=new I,kr=new I,Wt=new I,ll=new dt,cl=new Tr;class gn{constructor(e=0,t=0,i=0,r=gn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],h=r[9],u=r[2],f=r[6],p=r[10];switch(t){case"XYZ":this._y=Math.asin(ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(ze(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-ze(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ze(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return ll.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ll,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return cl.setFromEuler(this),this.setFromQuaternion(cl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}gn.DEFAULT_ORDER="XYZ";class Io{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Cu=0;const hl=new I,vi=new Tr,Sn=new dt,zr=new I,Zi=new I,Ru=new I,Pu=new Tr,ul=new I(1,0,0),dl=new I(0,1,0),fl=new I(0,0,1),pl={type:"added"},Lu={type:"removed"},_i={type:"childadded",child:null},Ys={type:"childremoved",child:null};class At extends Gi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=Vi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=At.DEFAULT_UP.clone();const e=new I,t=new gn,i=new Tr,r=new I(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new dt},normalMatrix:{value:new Oe}}),this.matrix=new dt,this.matrixWorld=new dt,this.matrixAutoUpdate=At.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Io,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.multiply(vi),this}rotateOnWorldAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.premultiply(vi),this}rotateX(e){return this.rotateOnAxis(ul,e)}rotateY(e){return this.rotateOnAxis(dl,e)}rotateZ(e){return this.rotateOnAxis(fl,e)}translateOnAxis(e,t){return hl.copy(e).applyQuaternion(this.quaternion),this.position.add(hl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ul,e)}translateY(e){return this.translateOnAxis(dl,e)}translateZ(e){return this.translateOnAxis(fl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Sn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?zr.copy(e):zr.set(e,t,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Zi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Sn.lookAt(Zi,zr,this.up):Sn.lookAt(zr,Zi,this.up),this.quaternion.setFromRotationMatrix(Sn),r&&(Sn.extractRotation(r.matrixWorld),vi.setFromRotationMatrix(Sn),this.quaternion.premultiply(vi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pl),_i.child=e,this.dispatchEvent(_i),_i.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Lu),Ys.child=e,this.dispatchEvent(Ys),Ys.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Sn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Sn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Sn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pl),_i.child=e,this.dispatchEvent(_i),_i.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,e,Ru),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,Pu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const r=e.children[i];this.add(r.clone())}return this}}At.DEFAULT_UP=new I(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const rn=new I,Mn=new I,Ks=new I,En=new I,yi=new I,xi=new I,ml=new I,$s=new I,Zs=new I,js=new I,Js=new gt,Qs=new gt,ea=new gt;class sn{constructor(e=new I,t=new I,i=new I){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),rn.subVectors(e,t),r.cross(rn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){rn.subVectors(r,t),Mn.subVectors(i,t),Ks.subVectors(e,t);const a=rn.dot(rn),o=rn.dot(Mn),l=rn.dot(Ks),c=Mn.dot(Mn),h=Mn.dot(Ks),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;const f=1/u,p=(c*l-o*h)*f,g=(a*h-o*l)*f;return s.set(1-p-g,g,p)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(e,t,i,r,s,a,o,l){return this.getBarycoord(e,t,i,r,En)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,En.x),l.addScaledVector(a,En.y),l.addScaledVector(o,En.z),l)}static getInterpolatedAttribute(e,t,i,r,s,a){return Js.setScalar(0),Qs.setScalar(0),ea.setScalar(0),Js.fromBufferAttribute(e,t),Qs.fromBufferAttribute(e,i),ea.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Js,s.x),a.addScaledVector(Qs,s.y),a.addScaledVector(ea,s.z),a}static isFrontFacing(e,t,i,r){return rn.subVectors(i,t),Mn.subVectors(e,t),rn.cross(Mn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return rn.subVectors(this.c,this.b),Mn.subVectors(this.a,this.b),rn.cross(Mn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return sn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return sn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return sn.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return sn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return sn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,r=this.b,s=this.c;let a,o;yi.subVectors(r,i),xi.subVectors(s,i),$s.subVectors(e,i);const l=yi.dot($s),c=xi.dot($s);if(l<=0&&c<=0)return t.copy(i);Zs.subVectors(e,r);const h=yi.dot(Zs),u=xi.dot(Zs);if(h>=0&&u<=h)return t.copy(r);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(yi,a);js.subVectors(e,s);const p=yi.dot(js),g=xi.dot(js);if(g>=0&&p<=g)return t.copy(s);const v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(xi,o);const m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return ml.subVectors(s,r),o=(u-h)/(u-h+(p-g)),t.copy(r).addScaledVector(ml,o);const d=1/(m+v+f);return a=v*d,o=f*d,t.copy(i).addScaledVector(yi,a).addScaledVector(xi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Cc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hn={h:0,s:0,l:0},Hr={h:0,s:0,l:0};function ta(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Me{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.toWorkingColorSpace(this,t),this}setRGB(e,t,i,r=je.workingColorSpace){return this.r=e,this.g=t,this.b=i,je.toWorkingColorSpace(this,r),this}setHSL(e,t,i,r=je.workingColorSpace){if(e=pu(e,1),t=ze(t,0,1),i=ze(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=ta(a,s,e+1/3),this.g=ta(a,s,e),this.b=ta(a,s,e-1/3)}return je.toWorkingColorSpace(this,r),this}setStyle(e,t=It){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){const i=Cc[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Un(e.r),this.g=Un(e.g),this.b=Un(e.b),this}copyLinearToSRGB(e){return this.r=Li(e.r),this.g=Li(e.g),this.b=Li(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return je.fromWorkingColorSpace(Lt.copy(this),e),Math.round(ze(Lt.r*255,0,255))*65536+Math.round(ze(Lt.g*255,0,255))*256+Math.round(ze(Lt.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.fromWorkingColorSpace(Lt.copy(this),t);const i=Lt.r,r=Lt.g,s=Lt.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-i)/u+2;break;case s:l=(i-r)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=je.workingColorSpace){return je.fromWorkingColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=It){je.fromWorkingColorSpace(Lt.copy(this),e);const t=Lt.r,i=Lt.g,r=Lt.b;return e!==It?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Hn),this.setHSL(Hn.h+e,Hn.s+t,Hn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Hn),e.getHSL(Hr);const i=Bs(Hn.h,Hr.h,t),r=Bs(Hn.s,Hr.s,t),s=Bs(Hn.l,Hr.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Lt=new Me;Me.NAMES=Cc;let Iu=0;class Ar extends Gi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Iu++}),this.uuid=Vi(),this.name="",this.type="Material",this.blending=Ri,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ea,this.blendDst=ms,this.blendEquation=ri,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Me(0,0,0),this.blendAlpha=0,this.depthFunc=Di,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ri&&(i.blending=this.blending),this.side!==qn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Ea&&(i.blendSrc=this.blendSrc),this.blendDst!==ms&&(i.blendDst=this.blendDst),this.blendEquation!==ri&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Di&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==tl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Rc extends Ar{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=uc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const yt=new I,Gr=new se;let Du=0;class at{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Du++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=nl,this.updateRanges=[],this.gpuType=Ln,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Gr.fromBufferAttribute(this,t),Gr.applyMatrix3(e),this.setXY(t,Gr.x,Gr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix3(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix4(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)yt.fromBufferAttribute(this,t),yt.applyNormalMatrix(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)yt.fromBufferAttribute(this,t),yt.transformDirection(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Yi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Yi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Yi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Yi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Yi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ht(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array),r=Ht(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=Ht(t,this.array),i=Ht(i,this.array),r=Ht(r,this.array),s=Ht(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==nl&&(e.usage=this.usage),e}}class Pc extends at{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Lc extends at{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class St extends at{constructor(e,t,i){super(new Float32Array(e),t,i)}}let Uu=0;const Kt=new dt,na=new At,Si=new I,Xt=new wr,ji=new wr,Tt=new I;class Gt extends Gi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=Vi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Tc(e)?Lc:Pc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Oe().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Kt.makeRotationFromQuaternion(e),this.applyMatrix4(Kt),this}rotateX(e){return Kt.makeRotationX(e),this.applyMatrix4(Kt),this}rotateY(e){return Kt.makeRotationY(e),this.applyMatrix4(Kt),this}rotateZ(e){return Kt.makeRotationZ(e),this.applyMatrix4(Kt),this}translate(e,t,i){return Kt.makeTranslation(e,t,i),this.applyMatrix4(Kt),this}scale(e,t,i){return Kt.makeScale(e,t,i),this.applyMatrix4(Kt),this}lookAt(e){return na.lookAt(e),na.updateMatrix(),this.applyMatrix4(na.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Si).negate(),this.translate(Si.x,Si.y,Si.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new St(i,3))}else{const i=Math.min(e.length,t.count);for(let r=0;r<i;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){const s=t[i];Xt.setFromBufferAttribute(s),this.morphTargetsRelative?(Tt.addVectors(this.boundingBox.min,Xt.min),this.boundingBox.expandByPoint(Tt),Tt.addVectors(this.boundingBox.max,Xt.max),this.boundingBox.expandByPoint(Tt)):(this.boundingBox.expandByPoint(Xt.min),this.boundingBox.expandByPoint(Xt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Lo);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){const i=this.boundingSphere.center;if(Xt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];ji.setFromBufferAttribute(o),this.morphTargetsRelative?(Tt.addVectors(Xt.min,ji.min),Xt.expandByPoint(Tt),Tt.addVectors(Xt.max,ji.max),Xt.expandByPoint(Tt)):(Xt.expandByPoint(ji.min),Xt.expandByPoint(ji.max))}Xt.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)Tt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Tt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Tt.fromBufferAttribute(o,c),l&&(Si.fromBufferAttribute(e,c),Tt.add(Si)),r=Math.max(r,i.distanceToSquared(Tt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new at(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let L=0;L<i.count;L++)o[L]=new I,l[L]=new I;const c=new I,h=new I,u=new I,f=new se,p=new se,g=new se,v=new I,m=new I;function d(L,b,S){c.fromBufferAttribute(i,L),h.fromBufferAttribute(i,b),u.fromBufferAttribute(i,S),f.fromBufferAttribute(s,L),p.fromBufferAttribute(s,b),g.fromBufferAttribute(s,S),h.sub(c),u.sub(c),p.sub(f),g.sub(f);const C=1/(p.x*g.y-g.x*p.y);isFinite(C)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(C),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(C),o[L].add(v),o[b].add(v),o[S].add(v),l[L].add(m),l[b].add(m),l[S].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let L=0,b=M.length;L<b;++L){const S=M[L],C=S.start,z=S.count;for(let O=C,W=C+z;O<W;O+=3)d(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const E=new I,_=new I,P=new I,w=new I;function A(L){P.fromBufferAttribute(r,L),w.copy(P);const b=o[L];E.copy(b),E.sub(P.multiplyScalar(P.dot(b))).normalize(),_.crossVectors(w,b);const C=_.dot(l[L])<0?-1:1;a.setXYZW(L,E.x,E.y,E.z,C)}for(let L=0,b=M.length;L<b;++L){const S=M[L],C=S.start,z=S.count;for(let O=C,W=C+z;O<W;O+=3)A(e.getX(O+0)),A(e.getX(O+1)),A(e.getX(O+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new at(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);const r=new I,s=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(e)for(let f=0,p=e.count;f<p;f+=3){const g=e.getX(f+0),v=e.getX(f+1),m=e.getX(f+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)r.fromBufferAttribute(t,f+0),s.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Tt.fromBufferAttribute(e,t),Tt.normalize(),e.setXYZ(t,Tt.x,Tt.y,Tt.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let p=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let d=0;d<h;d++)f[g++]=c[p++]}return new at(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Gt,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=e(l,i);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const p=c[u];h.push(p.toJSON(e.data))}h.length>0&&(r[l]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const r=e.attributes;for(const c in r){const h=r[c];this.setAttribute(c,h.clone(t))}const s=e.morphAttributes;for(const c in s){const h=[],u=s[c];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const gl=new dt,jn=new Ac,Vr=new Lo,vl=new I,Wr=new I,Xr=new I,qr=new I,ia=new I,Yr=new I,_l=new I,Kr=new I;class nt extends At{constructor(e=new Gt,t=new Rc){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){Yr.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const h=o[l],u=s[l];h!==0&&(ia.fromBufferAttribute(u,e),a?Yr.addScaledVector(ia,h):Yr.addScaledVector(ia.sub(t),h))}t.add(Yr)}return t}raycast(e,t){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Vr.copy(i.boundingSphere),Vr.applyMatrix4(s),jn.copy(e.ray).recast(e.near),!(Vr.containsPoint(jn.origin)===!1&&(jn.intersectSphere(Vr,vl)===null||jn.origin.distanceToSquared(vl)>(e.far-e.near)**2))&&(gl.copy(s).invert(),jn.copy(e.ray).applyMatrix4(gl),!(i.boundingBox!==null&&jn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,jn)))}_computeIntersections(e,t,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const m=f[g],d=a[m.materialIndex],M=Math.max(m.start,p.start),E=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let _=M,P=E;_<P;_+=3){const w=o.getX(_),A=o.getX(_+1),L=o.getX(_+2);r=$r(this,d,e,i,c,h,u,w,A,L),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let m=g,d=v;m<d;m+=3){const M=o.getX(m),E=o.getX(m+1),_=o.getX(m+2);r=$r(this,a,e,i,c,h,u,M,E,_),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const m=f[g],d=a[m.materialIndex],M=Math.max(m.start,p.start),E=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let _=M,P=E;_<P;_+=3){const w=_,A=_+1,L=_+2;r=$r(this,d,e,i,c,h,u,w,A,L),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let m=g,d=v;m<d;m+=3){const M=m,E=m+1,_=m+2;r=$r(this,a,e,i,c,h,u,M,E,_),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}}function Nu(n,e,t,i,r,s,a,o){let l;if(e.side===Ot?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,e.side===qn,o),l===null)return null;Kr.copy(o),Kr.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Kr);return c<t.near||c>t.far?null:{distance:c,point:Kr.clone(),object:n}}function $r(n,e,t,i,r,s,a,o,l,c){n.getVertexPosition(o,Wr),n.getVertexPosition(l,Xr),n.getVertexPosition(c,qr);const h=Nu(n,e,t,i,Wr,Xr,qr,_l);if(h){const u=new I;sn.getBarycoord(_l,Wr,Xr,qr,u),r&&(h.uv=sn.getInterpolatedAttribute(r,o,l,c,u,new se)),s&&(h.uv1=sn.getInterpolatedAttribute(s,o,l,c,u,new se)),a&&(h.normal=sn.getInterpolatedAttribute(a,o,l,c,u,new I),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new I,materialIndex:0};sn.getNormal(Wr,Xr,qr,f.normal),h.face=f,h.barycoord=u}return h}class fn extends Gt{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,p=0;g("z","y","x",-1,-1,i,t,e,a,s,0),g("z","y","x",1,-1,i,t,-e,a,s,1),g("x","z","y",1,1,e,i,t,r,a,2),g("x","z","y",1,-1,e,i,-t,r,a,3),g("x","y","z",1,-1,e,t,i,r,s,4),g("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new St(c,3)),this.setAttribute("normal",new St(h,3)),this.setAttribute("uv",new St(u,2));function g(v,m,d,M,E,_,P,w,A,L,b){const S=_/A,C=P/L,z=_/2,O=P/2,W=w/2,Y=A+1,V=L+1;let J=0,H=0;const ae=new I;for(let fe=0;fe<V;fe++){const xe=fe*C-O;for(let Ne=0;Ne<Y;Ne++){const We=Ne*S-z;ae[v]=We*M,ae[m]=xe*E,ae[d]=W,c.push(ae.x,ae.y,ae.z),ae[v]=0,ae[m]=0,ae[d]=w>0?1:-1,h.push(ae.x,ae.y,ae.z),u.push(Ne/A),u.push(1-fe/L),J+=1}}for(let fe=0;fe<L;fe++)for(let xe=0;xe<A;xe++){const Ne=f+xe+Y*fe,We=f+xe+Y*(fe+1),X=f+(xe+1)+Y*(fe+1),re=f+(xe+1)+Y*fe;l.push(Ne,We,re),l.push(We,X,re),H+=6}o.addGroup(p,H,b),p+=H,f+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ki(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const r=n[t][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone():Array.isArray(r)?e[t][i]=r.slice():e[t][i]=r}}return e}function Ut(n){const e={};for(let t=0;t<n.length;t++){const i=ki(n[t]);for(const r in i)e[r]=i[r]}return e}function Fu(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Ic(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}const Ou={clone:ki,merge:Ut};var Bu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ku=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class wt extends Ar{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Bu,this.fragmentShader=ku,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ki(e.uniforms),this.uniformsGroups=Fu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class Dc extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new dt,this.projectionMatrix=new dt,this.projectionMatrixInverse=new dt,this.coordinateSystem=In}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Gn=new I,yl=new se,xl=new se;class $t extends Dc{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=oo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Os*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oo*2*Math.atan(Math.tan(Os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Gn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z),Gn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z)}getViewSize(e,t){return this.getViewBounds(e,yl,xl),t.subVectors(xl,yl)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Os*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Mi=-90,Ei=1;class zu extends At{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new $t(Mi,Ei,e,t);r.layers=this.layers,this.add(r);const s=new $t(Mi,Ei,e,t);s.layers=this.layers,this.add(s);const a=new $t(Mi,Ei,e,t);a.layers=this.layers,this.add(a);const o=new $t(Mi,Ei,e,t);o.layers=this.layers,this.add(o);const l=new $t(Mi,Ei,e,t);l.layers=this.layers,this.add(l);const c=new $t(Mi,Ei,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===In)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===vs)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,r),e.render(t,s),e.setRenderTarget(i,1,r),e.render(t,a),e.setRenderTarget(i,2,r),e.render(t,o),e.setRenderTarget(i,3,r),e.render(t,l),e.setRenderTarget(i,4,r),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,r),e.render(t,h),e.setRenderTarget(u,f,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Uc extends Bt{constructor(e,t,i,r,s,a,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:Ui,super(e,t,i,r,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Hu extends Jt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new Uc(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:vt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new fn(5,5,5),s=new wt({name:"CubemapFromEquirect",uniforms:ki(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ot,blending:Xn});s.uniforms.tEquirect.value=t;const a=new nt(r,s),o=t.minFilter;return t.minFilter===Pn&&(t.minFilter=vt),new zu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,i,r){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}}class ar extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Gu={type:"move"};class ra{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ar,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ar,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ar,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const m=t.getJointPose(v,i),d=this._getHandJoint(c,v);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&f>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Gu)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ar;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class Cr extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const sa=new I,Vu=new I,Wu=new Oe;class ni{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const r=sa.subVectors(i,t).cross(Vu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(sa),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Wu.getNormalMatrix(e),r=this.coplanarPoint(sa).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Jn=new Lo,Zr=new I;class Do{constructor(e=new ni,t=new ni,i=new ni,r=new ni,s=new ni,a=new ni){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=In){const i=this.planes,r=e.elements,s=r[0],a=r[1],o=r[2],l=r[3],c=r[4],h=r[5],u=r[6],f=r[7],p=r[8],g=r[9],v=r[10],m=r[11],d=r[12],M=r[13],E=r[14],_=r[15];if(i[0].setComponents(l-s,f-c,m-p,_-d).normalize(),i[1].setComponents(l+s,f+c,m+p,_+d).normalize(),i[2].setComponents(l+a,f+h,m+g,_+M).normalize(),i[3].setComponents(l-a,f-h,m-g,_-M).normalize(),i[4].setComponents(l-o,f-u,m-v,_-E).normalize(),t===In)i[5].setComponents(l+o,f+u,m+v,_+E).normalize();else if(t===vs)i[5].setComponents(o,u,v,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Jn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Jn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Jn)}intersectsSprite(e){return Jn.center.set(0,0,0),Jn.radius=.7071067811865476,Jn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Jn)}intersectsSphere(e){const t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const r=t[i];if(Zr.x=r.normal.x>0?e.max.x:e.min.x,Zr.y=r.normal.y>0?e.max.y:e.min.y,Zr.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Zr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Nc extends Bt{constructor(e,t,i,r,s,a,o,l,c){super(e,t,i,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Fc extends Bt{constructor(e,t,i,r,s,a,o,l,c,h=Pi){if(h!==Pi&&h!==Oi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Pi&&(i=oi),i===void 0&&h===Oi&&(i=Fi),super(null,r,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:an,this.minFilter=l!==void 0?l:an,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Po(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class vn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,r=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),s+=i.distanceTo(r),t.push(s),r=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let r=0;const s=i.length;let a;t?a=t:a=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=i[r]-a,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===a)return r/(s-1);const h=i[r],f=i[r+1]-h,p=(a-h)/f;return(r+p)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),l=t||(a.isVector2?new se:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new I,r=[],s=[],a=[],o=new I,l=new dt;for(let p=0;p<=e;p++){const g=p/e;r[p]=this.getTangentAt(g,new I)}s[0]=new I,a[0]=new I;let c=Number.MAX_VALUE;const h=Math.abs(r[0].x),u=Math.abs(r[0].y),f=Math.abs(r[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let p=1;p<=e;p++){if(s[p]=s[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(r[p-1],r[p]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(ze(r[p-1].dot(r[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(r[p],s[p])}if(t===!0){let p=Math.acos(ze(s[0].dot(s[e]),-1,1));p/=e,r[0].dot(o.crossVectors(s[0],s[e]))>0&&(p=-p);for(let g=1;g<=e;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],p*g)),a[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Uo extends vn{constructor(e=0,t=0,i=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new se){const i=t,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*h-p*u+this.aX,c=f*u+p*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Xu extends Uo{constructor(e,t,i,r,s,a){super(e,t,i,i,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function No(){let n=0,e=0,t=0,i=0;function r(s,a,o,l){n=s,e=o,t=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let f=(a-s)/c-(o-s)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,p*=h,r(a,o,f,p)},calc:function(s){const a=s*s,o=a*s;return n+e*s+t*a+i*o}}}const jr=new I,aa=new No,oa=new No,la=new No;class qu extends vn{constructor(e=[],t=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=r}getPoint(e,t=new I){const i=t,r=this.points,s=r.length,a=(s-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=r[(o-1)%s]:(jr.subVectors(r[0],r[1]).add(r[0]),c=jr);const u=r[o%s],f=r[(o+1)%s];if(this.closed||o+2<s?h=r[(o+2)%s]:(jr.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=jr),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),p),v=Math.pow(u.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),aa.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,v,m),oa.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,v,m),la.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(aa.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),oa.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),la.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(aa.calc(l),oa.calc(l),la.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new I().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Sl(n,e,t,i,r){const s=(i-e)*.5,a=(r-t)*.5,o=n*n,l=n*o;return(2*t-2*i+s+a)*l+(-3*t+3*i-2*s-a)*o+s*n+t}function Yu(n,e){const t=1-n;return t*t*e}function Ku(n,e){return 2*(1-n)*n*e}function $u(n,e){return n*n*e}function hr(n,e,t,i){return Yu(n,e)+Ku(n,t)+$u(n,i)}function Zu(n,e){const t=1-n;return t*t*t*e}function ju(n,e){const t=1-n;return 3*t*t*n*e}function Ju(n,e){return 3*(1-n)*n*n*e}function Qu(n,e){return n*n*n*e}function ur(n,e,t,i,r){return Zu(n,e)+ju(n,t)+Ju(n,i)+Qu(n,r)}class Oc extends vn{constructor(e=new se,t=new se,i=new se,r=new se){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new se){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(ur(e,r.x,s.x,a.x,o.x),ur(e,r.y,s.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class ed extends vn{constructor(e=new I,t=new I,i=new I,r=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new I){const i=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(ur(e,r.x,s.x,a.x,o.x),ur(e,r.y,s.y,a.y,o.y),ur(e,r.z,s.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Bc extends vn{constructor(e=new se,t=new se){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new se){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new se){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class td extends vn{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class kc extends vn{constructor(e=new se,t=new se,i=new se){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new se){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(hr(e,r.x,s.x,a.x),hr(e,r.y,s.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class nd extends vn{constructor(e=new I,t=new I,i=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new I){const i=t,r=this.v0,s=this.v1,a=this.v2;return i.set(hr(e,r.x,s.x,a.x),hr(e,r.y,s.y,a.y),hr(e,r.z,s.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class zc extends vn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new se){const i=t,r=this.points,s=(r.length-1)*e,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],h=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return i.set(Sl(o,l.x,c.x,h.x,u.x),Sl(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const r=e.points[t];this.points.push(new se().fromArray(r))}return this}}var Ml=Object.freeze({__proto__:null,ArcCurve:Xu,CatmullRomCurve3:qu,CubicBezierCurve:Oc,CubicBezierCurve3:ed,EllipseCurve:Uo,LineCurve:Bc,LineCurve3:td,QuadraticBezierCurve:kc,QuadraticBezierCurve3:nd,SplineCurve:zc});class id extends vn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ml[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=i){const a=r[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,r=this.curves.length;i<r;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let r=0,s=this.curves;r<s.length;r++){const a=s[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const r=e.curves[t];this.curves.push(new Ml[r.type]().fromJSON(r))}return this}}class gr extends id{constructor(e){super(),this.type="Path",this.currentPoint=new se,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new Bc(this.currentPoint.clone(),new se(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,r){const s=new kc(this.currentPoint.clone(),new se(e,t),new se(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(e,t,i,r,s,a){const o=new Oc(this.currentPoint.clone(),new se(e,t),new se(i,r),new se(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new zc(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,r,s,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,r,s,a),this}absarc(e,t,i,r,s,a){return this.absellipse(e,t,i,i,r,s,a),this}ellipse(e,t,i,r,s,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,r,s,a,o,l),this}absellipse(e,t,i,r,s,a,o,l){const c=new Uo(e,t,i,r,s,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Cs extends Gt{constructor(e=[new se(0,-.5),new se(.5,0),new se(0,.5)],t=12,i=0,r=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:r},t=Math.floor(t),r=ze(r,0,Math.PI*2);const s=[],a=[],o=[],l=[],c=[],h=1/t,u=new I,f=new se,p=new I,g=new I,v=new I;let m=0,d=0;for(let M=0;M<=e.length-1;M++)switch(M){case 0:m=e[M+1].x-e[M].x,d=e[M+1].y-e[M].y,p.x=d*1,p.y=-m,p.z=d*0,v.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:m=e[M+1].x-e[M].x,d=e[M+1].y-e[M].y,p.x=d*1,p.y=-m,p.z=d*0,g.copy(p),p.x+=v.x,p.y+=v.y,p.z+=v.z,p.normalize(),l.push(p.x,p.y,p.z),v.copy(g)}for(let M=0;M<=t;M++){const E=i+M*h*r,_=Math.sin(E),P=Math.cos(E);for(let w=0;w<=e.length-1;w++){u.x=e[w].x*_,u.y=e[w].y,u.z=e[w].x*P,a.push(u.x,u.y,u.z),f.x=M/t,f.y=w/(e.length-1),o.push(f.x,f.y);const A=l[3*w+0]*_,L=l[3*w+1],b=l[3*w+0]*P;c.push(A,L,b)}}for(let M=0;M<t;M++)for(let E=0;E<e.length-1;E++){const _=E+M*e.length,P=_,w=_+e.length,A=_+e.length+1,L=_+1;s.push(P,w,L),s.push(A,L,w)}this.setIndex(s),this.setAttribute("position",new St(a,3)),this.setAttribute("uv",new St(o,2)),this.setAttribute("normal",new St(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Cs(e.points,e.segments,e.phiStart,e.phiLength)}}class dr extends Gt{constructor(e=1,t=1,i=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const h=[],u=[],f=[],p=[];let g=0;const v=[],m=i/2;let d=0;M(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new St(u,3)),this.setAttribute("normal",new St(f,3)),this.setAttribute("uv",new St(p,2));function M(){const _=new I,P=new I;let w=0;const A=(t-e)/i;for(let L=0;L<=s;L++){const b=[],S=L/s,C=S*(t-e)+e;for(let z=0;z<=r;z++){const O=z/r,W=O*l+o,Y=Math.sin(W),V=Math.cos(W);P.x=C*Y,P.y=-S*i+m,P.z=C*V,u.push(P.x,P.y,P.z),_.set(Y,A,V).normalize(),f.push(_.x,_.y,_.z),p.push(O,1-S),b.push(g++)}v.push(b)}for(let L=0;L<r;L++)for(let b=0;b<s;b++){const S=v[b][L],C=v[b+1][L],z=v[b+1][L+1],O=v[b][L+1];(e>0||b!==0)&&(h.push(S,C,O),w+=3),(t>0||b!==s-1)&&(h.push(C,z,O),w+=3)}c.addGroup(d,w,0),d+=w}function E(_){const P=g,w=new se,A=new I;let L=0;const b=_===!0?e:t,S=_===!0?1:-1;for(let z=1;z<=r;z++)u.push(0,m*S,0),f.push(0,S,0),p.push(.5,.5),g++;const C=g;for(let z=0;z<=r;z++){const W=z/r*l+o,Y=Math.cos(W),V=Math.sin(W);A.x=b*V,A.y=m*S,A.z=b*Y,u.push(A.x,A.y,A.z),f.push(0,S,0),w.x=Y*.5+.5,w.y=V*.5*S+.5,p.push(w.x,w.y),g++}for(let z=0;z<r;z++){const O=P+z,W=C+z;_===!0?h.push(W,W+1,O):h.push(W+1,W,O),L+=3}c.addGroup(d,L,_===!0?1:2),d+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new dr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Rr extends gr{constructor(e){super(e),this.uuid=Vi(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,r=this.holes.length;i<r;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const r=e.holes[t];this.holes.push(new gr().fromJSON(r))}return this}}class rd{static triangulate(e,t,i=2){const r=t&&t.length,s=r?t[0]*i:e.length;let a=Hc(e,0,s,i,!0);const o=[];if(!a||a.next===a.prev)return o;let l,c,h,u,f,p,g;if(r&&(a=cd(e,t,a,i)),e.length>80*i){l=h=e[0],c=u=e[1];for(let v=i;v<s;v+=i)f=e[v],p=e[v+1],f<l&&(l=f),p<c&&(c=p),f>h&&(h=f),p>u&&(u=p);g=Math.max(h-l,u-c),g=g!==0?32767/g:0}return vr(a,o,i,l,c,g,0),o}}function Hc(n,e,t,i,r){let s,a;if(r===xd(n,e,t,i)>0)for(s=e;s<t;s+=i)a=El(s,n[s],n[s+1],a);else for(s=t-i;s>=e;s-=i)a=El(s,n[s],n[s+1],a);return a&&Rs(a,a.next)&&(yr(a),a=a.next),a}function ci(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Rs(t,t.next)||ft(t.prev,t,t.next)===0)){if(yr(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function vr(n,e,t,i,r,s,a){if(!n)return;!a&&s&&pd(n,i,r,s);let o=n,l,c;for(;n.prev!==n.next;){if(l=n.prev,c=n.next,s?ad(n,i,r,s):sd(n)){e.push(l.i/t|0),e.push(n.i/t|0),e.push(c.i/t|0),yr(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=od(ci(n),e,t),vr(n,e,t,i,r,s,2)):a===2&&ld(n,e,t,i,r,s):vr(ci(n),e,t,i,r,s,1);break}}}function sd(n){const e=n.prev,t=n,i=n.next;if(ft(e,t,i)>=0)return!1;const r=e.x,s=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=r<s?r<a?r:a:s<a?s:a,u=o<l?o<c?o:c:l<c?l:c,f=r>s?r>a?r:a:s>a?s:a,p=o>l?o>c?o:c:l>c?l:c;let g=i.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=p&&Ai(r,o,s,l,a,c,g.x,g.y)&&ft(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function ad(n,e,t,i){const r=n.prev,s=n,a=n.next;if(ft(r,s,a)>=0)return!1;const o=r.x,l=s.x,c=a.x,h=r.y,u=s.y,f=a.y,p=o<l?o<c?o:c:l<c?l:c,g=h<u?h<f?h:f:u<f?u:f,v=o>l?o>c?o:c:l>c?l:c,m=h>u?h>f?h:f:u>f?u:f,d=lo(p,g,e,t,i),M=lo(v,m,e,t,i);let E=n.prevZ,_=n.nextZ;for(;E&&E.z>=d&&_&&_.z<=M;){if(E.x>=p&&E.x<=v&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&Ai(o,h,l,u,c,f,E.x,E.y)&&ft(E.prev,E,E.next)>=0||(E=E.prevZ,_.x>=p&&_.x<=v&&_.y>=g&&_.y<=m&&_!==r&&_!==a&&Ai(o,h,l,u,c,f,_.x,_.y)&&ft(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;E&&E.z>=d;){if(E.x>=p&&E.x<=v&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&Ai(o,h,l,u,c,f,E.x,E.y)&&ft(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;_&&_.z<=M;){if(_.x>=p&&_.x<=v&&_.y>=g&&_.y<=m&&_!==r&&_!==a&&Ai(o,h,l,u,c,f,_.x,_.y)&&ft(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function od(n,e,t){let i=n;do{const r=i.prev,s=i.next.next;!Rs(r,s)&&Gc(r,i,i.next,s)&&_r(r,s)&&_r(s,r)&&(e.push(r.i/t|0),e.push(i.i/t|0),e.push(s.i/t|0),yr(i),yr(i.next),i=n=s),i=i.next}while(i!==n);return ci(i)}function ld(n,e,t,i,r,s){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&vd(a,o)){let l=Vc(a,o);a=ci(a,a.next),l=ci(l,l.next),vr(a,e,t,i,r,s,0),vr(l,e,t,i,r,s,0);return}o=o.next}a=a.next}while(a!==n)}function cd(n,e,t,i){const r=[];let s,a,o,l,c;for(s=0,a=e.length;s<a;s++)o=e[s]*i,l=s<a-1?e[s+1]*i:n.length,c=Hc(n,o,l,i,!1),c===c.next&&(c.steiner=!0),r.push(gd(c));for(r.sort(hd),s=0;s<r.length;s++)t=ud(r[s],t);return t}function hd(n,e){return n.x-e.x}function ud(n,e){const t=dd(n,e);if(!t)return e;const i=Vc(t,n);return ci(i,i.next),ci(t,t.next)}function dd(n,e){let t=e,i=-1/0,r;const s=n.x,a=n.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const f=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(f<=s&&f>i&&(i=f,r=t.x<t.next.x?t:t.next,f===s))return r}t=t.next}while(t!==e);if(!r)return null;const o=r,l=r.x,c=r.y;let h=1/0,u;t=r;do s>=t.x&&t.x>=l&&s!==t.x&&Ai(a<c?s:i,a,l,c,a<c?i:s,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(s-t.x),_r(t,n)&&(u<h||u===h&&(t.x>r.x||t.x===r.x&&fd(r,t)))&&(r=t,h=u)),t=t.next;while(t!==o);return r}function fd(n,e){return ft(n.prev,n,e.prev)<0&&ft(e.next,n,n.next)<0}function pd(n,e,t,i){let r=n;do r.z===0&&(r.z=lo(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,md(r)}function md(n){let e,t,i,r,s,a,o,l,c=1;do{for(t=n,n=null,s=null,a=0;t;){for(a++,i=t,o=0,e=0;e<c&&(o++,i=i.nextZ,!!i);e++);for(l=c;o>0||l>0&&i;)o!==0&&(l===0||!i||t.z<=i.z)?(r=t,t=t.nextZ,o--):(r=i,i=i.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;t=i}s.nextZ=null,c*=2}while(a>1);return n}function lo(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function gd(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Ai(n,e,t,i,r,s,a,o){return(r-a)*(e-o)>=(n-a)*(s-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(r-a)*(i-o)}function vd(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!_d(n,e)&&(_r(n,e)&&_r(e,n)&&yd(n,e)&&(ft(n.prev,n,e.prev)||ft(n,e.prev,e))||Rs(n,e)&&ft(n.prev,n,n.next)>0&&ft(e.prev,e,e.next)>0)}function ft(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Rs(n,e){return n.x===e.x&&n.y===e.y}function Gc(n,e,t,i){const r=Qr(ft(n,e,t)),s=Qr(ft(n,e,i)),a=Qr(ft(t,i,n)),o=Qr(ft(t,i,e));return!!(r!==s&&a!==o||r===0&&Jr(n,t,e)||s===0&&Jr(n,i,e)||a===0&&Jr(t,n,i)||o===0&&Jr(t,e,i))}function Jr(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Qr(n){return n>0?1:n<0?-1:0}function _d(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Gc(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function _r(n,e){return ft(n.prev,n,n.next)<0?ft(n,e,n.next)>=0&&ft(n,n.prev,e)>=0:ft(n,e,n.prev)<0||ft(n,n.next,e)<0}function yd(n,e){let t=n,i=!1;const r=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Vc(n,e){const t=new co(n.i,n.x,n.y),i=new co(e.i,e.x,e.y),r=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function El(n,e,t,i){const r=new co(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function yr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function co(n,e,t){this.i=n,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function xd(n,e,t,i){let r=0;for(let s=e,a=t-i;s<t;s+=i)r+=(n[a]-n[s])*(n[s+1]+n[a+1]),a=s;return r}class fr{static area(e){const t=e.length;let i=0;for(let r=t-1,s=0;s<t;r=s++)i+=e[r].x*e[s].y-e[s].x*e[r].y;return i*.5}static isClockWise(e){return fr.area(e)<0}static triangulateShape(e,t){const i=[],r=[],s=[];bl(e),Tl(i,e);let a=e.length;t.forEach(bl);for(let l=0;l<t.length;l++)r.push(a),a+=t[l].length,Tl(i,t[l]);const o=rd.triangulate(i,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function bl(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Tl(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Nn extends Gt{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(r),c=o+1,h=l+1,u=e/o,f=t/l,p=[],g=[],v=[],m=[];for(let d=0;d<h;d++){const M=d*f-a;for(let E=0;E<c;E++){const _=E*u-s;g.push(_,-M,0),v.push(0,0,1),m.push(E/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let M=0;M<o;M++){const E=M+c*d,_=M+c*(d+1),P=M+1+c*(d+1),w=M+1+c*d;p.push(E,_,w),p.push(_,P,w)}this.setIndex(p),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(v,3)),this.setAttribute("uv",new St(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Nn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Wi extends Gt{constructor(e=new Rr([new se(0,.5),new se(-.5,-.5),new se(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const i=[],r=[],s=[],a=[];let o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new St(r,3)),this.setAttribute("normal",new St(s,3)),this.setAttribute("uv",new St(a,2));function c(h){const u=r.length/3,f=h.extractPoints(t);let p=f.shape;const g=f.holes;fr.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,d=g.length;m<d;m++){const M=g[m];fr.isClockWise(M)===!0&&(g[m]=M.reverse())}const v=fr.triangulateShape(p,g);for(let m=0,d=g.length;m<d;m++){const M=g[m];p=p.concat(M)}for(let m=0,d=p.length;m<d;m++){const M=p[m];r.push(M.x,M.y,0),s.push(0,0,1),a.push(M.x,M.y)}for(let m=0,d=v.length;m<d;m++){const M=v[m],E=M[0]+u,_=M[1]+u,P=M[2]+u;i.push(E,_,P),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return Sd(t,e)}static fromJSON(e,t){const i=[];for(let r=0,s=e.shapes.length;r<s;r++){const a=t[e.shapes[r]];i.push(a)}return new Wi(i,e.curveSegments)}}function Sd(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){const r=n[t];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e}class Fo extends Gt{constructor(e=1,t=32,i=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new I,f=new I,p=[],g=[],v=[],m=[];for(let d=0;d<=i;d++){const M=[],E=d/i;let _=0;d===0&&a===0?_=.5/t:d===i&&l===Math.PI&&(_=-.5/t);for(let P=0;P<=t;P++){const w=P/t;u.x=-e*Math.cos(r+w*s)*Math.sin(a+E*o),u.y=e*Math.cos(a+E*o),u.z=e*Math.sin(r+w*s)*Math.sin(a+E*o),g.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),m.push(w+_,1-E),M.push(c++)}h.push(M)}for(let d=0;d<i;d++)for(let M=0;M<t;M++){const E=h[d][M+1],_=h[d][M],P=h[d+1][M],w=h[d+1][M+1];(d!==0||a>0)&&p.push(E,_,w),(d!==i-1||l<Math.PI)&&p.push(_,P,w)}this.setIndex(p),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(v,3)),this.setAttribute("uv",new St(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fo(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class or extends Ar{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Me(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Me(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ec,this.normalScale=new se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ji extends or{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new se(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ze(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Me(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Me(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Me(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Wc extends Ar{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ru,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Md extends Ar{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Ed extends At{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Me(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}const ca=new dt,wl=new I,Al=new I;class bd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new se(512,512),this.map=null,this.mapPass=null,this.matrix=new dt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Do,this._frameExtents=new se(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;wl.setFromMatrixPosition(e.matrixWorld),t.position.copy(wl),Al.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Al),t.updateMatrixWorld(),ca.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ca),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(ca)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class zi extends Dc{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-e,a=i+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Td extends bd{constructor(){super(new zi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Xc extends Ed{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Td}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class wd extends $t{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const Cl=new dt;class Ad{constructor(e,t,i=0,r=1/0){this.ray=new Ac(e,t),this.near=i,this.far=r,this.camera=null,this.layers=new Io,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Cl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Cl),this}intersectObject(e,t=!0,i=[]){return ho(e,this,i,t),i.sort(Rl),i}intersectObjects(e,t=!0,i=[]){for(let r=0,s=e.length;r<s;r++)ho(e[r],this,i,t);return i.sort(Rl),i}}function Rl(n,e){return n.distance-e.distance}function ho(n,e,t,i){let r=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)ho(s[a],e,t,!0)}}function Pl(n,e,t,i){const r=Cd(i);switch(t){case gc:return n*e;case _c:return n*e;case yc:return n*e*2;case xc:return n*e/r.components*r.byteLength;case Ao:return n*e/r.components*r.byteLength;case Sc:return n*e*2/r.components*r.byteLength;case Co:return n*e*2/r.components*r.byteLength;case vc:return n*e*3/r.components*r.byteLength;case Ft:return n*e*4/r.components*r.byteLength;case Ro:return n*e*4/r.components*r.byteLength;case as:case os:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ls:case cs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Fa:case Ba:return Math.max(n,16)*Math.max(e,8)/4;case Na:case Oa:return Math.max(n,8)*Math.max(e,8)/2;case ka:case za:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ha:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ga:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Va:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Wa:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Xa:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case qa:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ya:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ka:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case $a:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Za:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case ja:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ja:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Qa:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case eo:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case to:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case hs:case no:case io:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Mc:case ro:return Math.ceil(n/4)*Math.ceil(e/4)*8;case so:case ao:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Cd(n){switch(n){case jt:case fc:return{byteLength:1,components:1};case mr:case pc:case li:return{byteLength:2,components:1};case To:case wo:return{byteLength:2,components:4};case oi:case bo:case Ln:return{byteLength:4,components:1};case mc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Eo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Eo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function qc(){let n=null,e=!1,t=null,i=null;function r(s,a){t(s,a),i=n.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Rd(n){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<u.length;p++){const g=u[f],v=u[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let p=0,g=u.length;p<g;p++){const v=u[p];n.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var Pd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ld=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Id=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ud=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Nd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Fd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Od=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,kd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Hd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Gd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Vd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Wd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Xd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,qd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Yd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Kd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$d=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Zd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,jd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Jd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Qd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ef=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,tf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,nf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,rf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,af=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,of="gl_FragColor = linearToOutputTexel( gl_FragColor );",lf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,hf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,uf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,df=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ff=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,pf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,vf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_f=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,yf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Sf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Ef=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,bf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Af=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Cf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Rf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Pf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Lf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,If=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Df=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Uf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Nf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ff=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Of=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Bf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,kf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,zf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Gf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Yf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Kf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,$f=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Qf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ep=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,tp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,np=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ip=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ap=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,op=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,hp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,up=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,dp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,fp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,mp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,gp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,_p=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,yp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Sp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ep=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,bp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Tp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ap=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Rp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Pp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Lp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ip=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Up=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Np=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Op=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Bp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,kp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Hp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Wp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Xp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,$p=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,jp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Jp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,em=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,tm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,im=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,sm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,am=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,om=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,lm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ke={alphahash_fragment:Pd,alphahash_pars_fragment:Ld,alphamap_fragment:Id,alphamap_pars_fragment:Dd,alphatest_fragment:Ud,alphatest_pars_fragment:Nd,aomap_fragment:Fd,aomap_pars_fragment:Od,batching_pars_vertex:Bd,batching_vertex:kd,begin_vertex:zd,beginnormal_vertex:Hd,bsdfs:Gd,iridescence_fragment:Vd,bumpmap_pars_fragment:Wd,clipping_planes_fragment:Xd,clipping_planes_pars_fragment:qd,clipping_planes_pars_vertex:Yd,clipping_planes_vertex:Kd,color_fragment:$d,color_pars_fragment:Zd,color_pars_vertex:jd,color_vertex:Jd,common:Qd,cube_uv_reflection_fragment:ef,defaultnormal_vertex:tf,displacementmap_pars_vertex:nf,displacementmap_vertex:rf,emissivemap_fragment:sf,emissivemap_pars_fragment:af,colorspace_fragment:of,colorspace_pars_fragment:lf,envmap_fragment:cf,envmap_common_pars_fragment:hf,envmap_pars_fragment:uf,envmap_pars_vertex:df,envmap_physical_pars_fragment:Ef,envmap_vertex:ff,fog_vertex:pf,fog_pars_vertex:mf,fog_fragment:gf,fog_pars_fragment:vf,gradientmap_pars_fragment:_f,lightmap_pars_fragment:yf,lights_lambert_fragment:xf,lights_lambert_pars_fragment:Sf,lights_pars_begin:Mf,lights_toon_fragment:bf,lights_toon_pars_fragment:Tf,lights_phong_fragment:wf,lights_phong_pars_fragment:Af,lights_physical_fragment:Cf,lights_physical_pars_fragment:Rf,lights_fragment_begin:Pf,lights_fragment_maps:Lf,lights_fragment_end:If,logdepthbuf_fragment:Df,logdepthbuf_pars_fragment:Uf,logdepthbuf_pars_vertex:Nf,logdepthbuf_vertex:Ff,map_fragment:Of,map_pars_fragment:Bf,map_particle_fragment:kf,map_particle_pars_fragment:zf,metalnessmap_fragment:Hf,metalnessmap_pars_fragment:Gf,morphinstance_vertex:Vf,morphcolor_vertex:Wf,morphnormal_vertex:Xf,morphtarget_pars_vertex:qf,morphtarget_vertex:Yf,normal_fragment_begin:Kf,normal_fragment_maps:$f,normal_pars_fragment:Zf,normal_pars_vertex:jf,normal_vertex:Jf,normalmap_pars_fragment:Qf,clearcoat_normal_fragment_begin:ep,clearcoat_normal_fragment_maps:tp,clearcoat_pars_fragment:np,iridescence_pars_fragment:ip,opaque_fragment:rp,packing:sp,premultiplied_alpha_fragment:ap,project_vertex:op,dithering_fragment:lp,dithering_pars_fragment:cp,roughnessmap_fragment:hp,roughnessmap_pars_fragment:up,shadowmap_pars_fragment:dp,shadowmap_pars_vertex:fp,shadowmap_vertex:pp,shadowmask_pars_fragment:mp,skinbase_vertex:gp,skinning_pars_vertex:vp,skinning_vertex:_p,skinnormal_vertex:yp,specularmap_fragment:xp,specularmap_pars_fragment:Sp,tonemapping_fragment:Mp,tonemapping_pars_fragment:Ep,transmission_fragment:bp,transmission_pars_fragment:Tp,uv_pars_fragment:wp,uv_pars_vertex:Ap,uv_vertex:Cp,worldpos_vertex:Rp,background_vert:Pp,background_frag:Lp,backgroundCube_vert:Ip,backgroundCube_frag:Dp,cube_vert:Up,cube_frag:Np,depth_vert:Fp,depth_frag:Op,distanceRGBA_vert:Bp,distanceRGBA_frag:kp,equirect_vert:zp,equirect_frag:Hp,linedashed_vert:Gp,linedashed_frag:Vp,meshbasic_vert:Wp,meshbasic_frag:Xp,meshlambert_vert:qp,meshlambert_frag:Yp,meshmatcap_vert:Kp,meshmatcap_frag:$p,meshnormal_vert:Zp,meshnormal_frag:jp,meshphong_vert:Jp,meshphong_frag:Qp,meshphysical_vert:em,meshphysical_frag:tm,meshtoon_vert:nm,meshtoon_frag:im,points_vert:rm,points_frag:sm,shadow_vert:am,shadow_frag:om,sprite_vert:lm,sprite_frag:cm},oe={common:{diffuse:{value:new Me(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Me(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Me(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new Me(16777215)},opacity:{value:1},center:{value:new se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},hn={basic:{uniforms:Ut([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:Ut([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Me(0)}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:Ut([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Me(0)},specular:{value:new Me(1118481)},shininess:{value:30}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:Ut([oe.common,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.roughnessmap,oe.metalnessmap,oe.fog,oe.lights,{emissive:{value:new Me(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:Ut([oe.common,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.gradientmap,oe.fog,oe.lights,{emissive:{value:new Me(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:Ut([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:Ut([oe.points,oe.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:Ut([oe.common,oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:Ut([oe.common,oe.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:Ut([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:Ut([oe.sprite,oe.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distanceRGBA:{uniforms:Ut([oe.common,oe.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distanceRGBA_vert,fragmentShader:ke.distanceRGBA_frag},shadow:{uniforms:Ut([oe.lights,oe.fog,{color:{value:new Me(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};hn.physical={uniforms:Ut([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new Me(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new Me(0)},specularColor:{value:new Me(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};const es={r:0,b:0,g:0},Qn=new gn,hm=new dt;function um(n,e,t,i,r,s,a){const o=new Me(0);let l=s===!0?0:1,c,h,u=null,f=0,p=null;function g(E){let _=E.isScene===!0?E.background:null;return _&&_.isTexture&&(_=(E.backgroundBlurriness>0?t:e).get(_)),_}function v(E){let _=!1;const P=g(E);P===null?d(o,l):P&&P.isColor&&(d(P,1),_=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(E,_){const P=g(_);P&&(P.isCubeTexture||P.mapping===As)?(h===void 0&&(h=new nt(new fn(1,1,1),new wt({name:"BackgroundCubeMaterial",uniforms:ki(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,A,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),Qn.copy(_.backgroundRotation),Qn.x*=-1,Qn.y*=-1,Qn.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(Qn.y*=-1,Qn.z*=-1),h.material.uniforms.envMap.value=P,h.material.uniforms.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(hm.makeRotationFromEuler(Qn)),h.material.toneMapped=je.getTransfer(P.colorSpace)!==st,(u!==P||f!==P.version||p!==n.toneMapping)&&(h.material.needsUpdate=!0,u=P,f=P.version,p=n.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):P&&P.isTexture&&(c===void 0&&(c=new nt(new Nn(2,2),new wt({name:"BackgroundMaterial",uniforms:ki(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=P,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=je.getTransfer(P.colorSpace)!==st,P.matrixAutoUpdate===!0&&P.updateMatrix(),c.material.uniforms.uvTransform.value.copy(P.matrix),(u!==P||f!==P.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,u=P,f=P.version,p=n.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function d(E,_){E.getRGB(es,Ic(n)),i.buffers.color.setClear(es.r,es.g,es.b,_,a)}function M(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(E,_=1){o.set(E),l=_,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(E){l=E,d(o,l)},render:v,addToRenderList:m,dispose:M}}function dm(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=f(null);let s=r,a=!1;function o(S,C,z,O,W){let Y=!1;const V=u(O,z,C);s!==V&&(s=V,c(s.object)),Y=p(S,O,z,W),Y&&g(S,O,z,W),W!==null&&e.update(W,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,_(S,C,z,O),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return n.createVertexArray()}function c(S){return n.bindVertexArray(S)}function h(S){return n.deleteVertexArray(S)}function u(S,C,z){const O=z.wireframe===!0;let W=i[S.id];W===void 0&&(W={},i[S.id]=W);let Y=W[C.id];Y===void 0&&(Y={},W[C.id]=Y);let V=Y[O];return V===void 0&&(V=f(l()),Y[O]=V),V}function f(S){const C=[],z=[],O=[];for(let W=0;W<t;W++)C[W]=0,z[W]=0,O[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:z,attributeDivisors:O,object:S,attributes:{},index:null}}function p(S,C,z,O){const W=s.attributes,Y=C.attributes;let V=0;const J=z.getAttributes();for(const H in J)if(J[H].location>=0){const fe=W[H];let xe=Y[H];if(xe===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(xe=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(xe=S.instanceColor)),fe===void 0||fe.attribute!==xe||xe&&fe.data!==xe.data)return!0;V++}return s.attributesNum!==V||s.index!==O}function g(S,C,z,O){const W={},Y=C.attributes;let V=0;const J=z.getAttributes();for(const H in J)if(J[H].location>=0){let fe=Y[H];fe===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(fe=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(fe=S.instanceColor));const xe={};xe.attribute=fe,fe&&fe.data&&(xe.data=fe.data),W[H]=xe,V++}s.attributes=W,s.attributesNum=V,s.index=O}function v(){const S=s.newAttributes;for(let C=0,z=S.length;C<z;C++)S[C]=0}function m(S){d(S,0)}function d(S,C){const z=s.newAttributes,O=s.enabledAttributes,W=s.attributeDivisors;z[S]=1,O[S]===0&&(n.enableVertexAttribArray(S),O[S]=1),W[S]!==C&&(n.vertexAttribDivisor(S,C),W[S]=C)}function M(){const S=s.newAttributes,C=s.enabledAttributes;for(let z=0,O=C.length;z<O;z++)C[z]!==S[z]&&(n.disableVertexAttribArray(z),C[z]=0)}function E(S,C,z,O,W,Y,V){V===!0?n.vertexAttribIPointer(S,C,z,W,Y):n.vertexAttribPointer(S,C,z,O,W,Y)}function _(S,C,z,O){v();const W=O.attributes,Y=z.getAttributes(),V=C.defaultAttributeValues;for(const J in Y){const H=Y[J];if(H.location>=0){let ae=W[J];if(ae===void 0&&(J==="instanceMatrix"&&S.instanceMatrix&&(ae=S.instanceMatrix),J==="instanceColor"&&S.instanceColor&&(ae=S.instanceColor)),ae!==void 0){const fe=ae.normalized,xe=ae.itemSize,Ne=e.get(ae);if(Ne===void 0)continue;const We=Ne.buffer,X=Ne.type,re=Ne.bytesPerElement,ne=X===n.INT||X===n.UNSIGNED_INT||ae.gpuType===bo;if(ae.isInterleavedBufferAttribute){const te=ae.data,ye=te.stride,Ue=ae.offset;if(te.isInstancedInterleavedBuffer){for(let be=0;be<H.locationSize;be++)d(H.location+be,te.meshPerAttribute);S.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let be=0;be<H.locationSize;be++)m(H.location+be);n.bindBuffer(n.ARRAY_BUFFER,We);for(let be=0;be<H.locationSize;be++)E(H.location+be,xe/H.locationSize,X,fe,ye*re,(Ue+xe/H.locationSize*be)*re,ne)}else{if(ae.isInstancedBufferAttribute){for(let te=0;te<H.locationSize;te++)d(H.location+te,ae.meshPerAttribute);S.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let te=0;te<H.locationSize;te++)m(H.location+te);n.bindBuffer(n.ARRAY_BUFFER,We);for(let te=0;te<H.locationSize;te++)E(H.location+te,xe/H.locationSize,X,fe,xe*re,xe/H.locationSize*te*re,ne)}}else if(V!==void 0){const fe=V[J];if(fe!==void 0)switch(fe.length){case 2:n.vertexAttrib2fv(H.location,fe);break;case 3:n.vertexAttrib3fv(H.location,fe);break;case 4:n.vertexAttrib4fv(H.location,fe);break;default:n.vertexAttrib1fv(H.location,fe)}}}}M()}function P(){L();for(const S in i){const C=i[S];for(const z in C){const O=C[z];for(const W in O)h(O[W].object),delete O[W];delete C[z]}delete i[S]}}function w(S){if(i[S.id]===void 0)return;const C=i[S.id];for(const z in C){const O=C[z];for(const W in O)h(O[W].object),delete O[W];delete C[z]}delete i[S.id]}function A(S){for(const C in i){const z=i[C];if(z[S.id]===void 0)continue;const O=z[S.id];for(const W in O)h(O[W].object),delete O[W];delete z[S.id]}}function L(){b(),a=!0,s!==r&&(s=r,c(s.object))}function b(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:L,resetDefaultState:b,dispose:P,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:m,disableUnusedAttributes:M}}function fm(n,e,t){let i;function r(c){i=c}function s(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function a(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];t.update(p,i,1)}function l(c,h,u,f){if(u===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*f[v];t.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function pm(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(A){return!(A!==Ft&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const L=A===li&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==jt&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Ln&&!L)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),_=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,w=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:_,vertexTextures:P,maxSamples:w}}function mm(n){const e=this;let t=null,i=0,r=!1,s=!1;const a=new ni,o=new Oe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const p=u.length!==0||f||i!==0||r;return r=f,i=u.length,p},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,p){const g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,d=n.get(u);if(!r||g===null||g.length===0||s&&!m)s?h(null):c();else{const M=s?0:i,E=M*4;let _=d.clippingState||null;l.value=_,_=h(g,f,E,p);for(let P=0;P!==E;++P)_[P]=t[P];d.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,p,g){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const d=p+v*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<d)&&(m=new Float32Array(d));for(let E=0,_=p;E!==v;++E,_+=4)a.copy(u[E]).applyMatrix4(M,o),a.normal.toArray(m,_),m[_+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function gm(n){let e=new WeakMap;function t(a,o){return o===La?a.mapping=Ui:o===Ia&&(a.mapping=Ni),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===La||o===Ia)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Hu(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",r),t(c.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}const Ci=4,Ll=[.125,.215,.35,.446,.526,.582],si=20,ha=new zi,Il=new Me;let ua=null,da=0,fa=0,pa=!1;const ii=(1+Math.sqrt(5))/2,bi=1/ii,Dl=[new I(-ii,bi,0),new I(ii,bi,0),new I(-bi,0,ii),new I(bi,0,ii),new I(0,ii,-bi),new I(0,ii,bi),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],vm=new I;class uo{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,r=100,s={}){const{size:a=256,position:o=vm}=s;ua=this._renderer.getRenderTarget(),da=this._renderer.getActiveCubeFace(),fa=this._renderer.getActiveMipmapLevel(),pa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,r,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Nl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ua,da,fa),this._renderer.xr.enabled=pa,e.scissorTest=!1,ts(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ui||e.mapping===Ni?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ua=this._renderer.getRenderTarget(),da=this._renderer.getActiveCubeFace(),fa=this._renderer.getActiveMipmapLevel(),pa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:vt,minFilter:vt,generateMipmaps:!1,type:li,format:Ft,colorSpace:Bi,depthBuffer:!1},r=Ul(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ul(e,t,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=_m(s)),this._blurMaterial=ym(s,e,t)}return r}_compileMaterial(e){const t=new nt(this._lodPlanes[0],e);this._renderer.compile(t,ha)}_sceneToCubeUV(e,t,i,r,s){const l=new $t(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,p=u.toneMapping;u.getClearColor(Il),u.toneMapping=Dn,u.autoClear=!1;const g=new Rc({name:"PMREM.Background",side:Ot,depthWrite:!1,depthTest:!1}),v=new nt(new fn,g);let m=!1;const d=e.background;d?d.isColor&&(g.color.copy(d),e.background=null,m=!0):(g.color.copy(Il),m=!0);for(let M=0;M<6;M++){const E=M%3;E===0?(l.up.set(0,c[M],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+h[M],s.y,s.z)):E===1?(l.up.set(0,0,c[M]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+h[M],s.z)):(l.up.set(0,c[M],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+h[M]));const _=this._cubeSize;ts(r,E*_,M>2?_:0,_,_),u.setRenderTarget(r),m&&u.render(v,l),u.render(e,l)}v.geometry.dispose(),v.material.dispose(),u.toneMapping=p,u.autoClear=f,e.background=d}_textureToCubeUV(e,t){const i=this._renderer,r=e.mapping===Ui||e.mapping===Ni;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Nl());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new nt(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const l=this._cubeSize;ts(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,ha)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Dl[(r-s-1)%Dl.length];this._blur(e,s-1,s,a,o)}t.autoClear=i}_blur(e,t,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,r,"latitudinal",s),this._halfBlur(a,e,i,i,r,"longitudinal",s)}_halfBlur(e,t,i,r,s,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new nt(this._lodPlanes[r],c),f=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*si-1),v=s/g,m=isFinite(s)?1+Math.floor(h*v):si;m>si&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${si}`);const d=[];let M=0;for(let A=0;A<si;++A){const L=A/v,b=Math.exp(-L*L/2);d.push(b),A===0?M+=b:A<m&&(M+=2*b)}for(let A=0;A<d.length;A++)d[A]=d[A]/M;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:E}=this;f.dTheta.value=g,f.mipInt.value=E-i;const _=this._sizeLods[r],P=3*_*(r>E-Ci?r-E+Ci:0),w=4*(this._cubeSize-_);ts(t,P,w,3*_,2*_),l.setRenderTarget(t),l.render(u,ha)}}function _m(n){const e=[],t=[],i=[];let r=n;const s=n-Ci+1+Ll.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);t.push(o);let l=1/o;a>n-Ci?l=Ll[a-n+Ci-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,v=3,m=2,d=1,M=new Float32Array(v*g*p),E=new Float32Array(m*g*p),_=new Float32Array(d*g*p);for(let w=0;w<p;w++){const A=w%3*2/3-1,L=w>2?0:-1,b=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];M.set(b,v*g*w),E.set(f,m*g*w);const S=[w,w,w,w,w,w];_.set(S,d*g*w)}const P=new Gt;P.setAttribute("position",new at(M,v)),P.setAttribute("uv",new at(E,m)),P.setAttribute("faceIndex",new at(_,d)),e.push(P),r>Ci&&r--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Ul(n,e,t){const i=new Jt(n,e,t);return i.texture.mapping=As,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ts(n,e,t,i,r){n.viewport.set(e,t,i,r),n.scissor.set(e,t,i,r)}function ym(n,e,t){const i=new Float32Array(si),r=new I(0,1,0);return new wt({name:"SphericalGaussianBlur",defines:{n:si,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Oo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function Nl(){return new wt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Oo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function Fl(){return new wt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Oo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function Oo(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xm(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===La||l===Ia,h=l===Ui||l===Ni;if(c||h){let u=e.get(o);const f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new uo(n)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const p=o.image;return c&&p&&p.height>0||h&&p&&r(p)?(t===null&&(t=new uo(n)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function r(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function s(o){const l=o.target;l.removeEventListener("dispose",s);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function Sm(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&ti("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function Mm(n,e,t,i){const r={},s=new WeakMap;function a(u){const f=u.target;f.index!==null&&e.remove(f.index);for(const g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete r[f.id];const p=s.get(f);p&&(e.remove(p),s.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return r[f.id]===!0||(f.addEventListener("dispose",a),r[f.id]=!0,t.memory.geometries++),f}function l(u){const f=u.attributes;for(const p in f)e.update(f[p],n.ARRAY_BUFFER)}function c(u){const f=[],p=u.index,g=u.attributes.position;let v=0;if(p!==null){const M=p.array;v=p.version;for(let E=0,_=M.length;E<_;E+=3){const P=M[E+0],w=M[E+1],A=M[E+2];f.push(P,w,w,A,A,P)}}else if(g!==void 0){const M=g.array;v=g.version;for(let E=0,_=M.length/3-1;E<_;E+=3){const P=E+0,w=E+1,A=E+2;f.push(P,w,w,A,A,P)}}else return;const m=new(Tc(f)?Lc:Pc)(f,1);m.version=v;const d=s.get(u);d&&e.remove(d),s.set(u,m)}function h(u){const f=s.get(u);if(f){const p=u.index;p!==null&&f.version<p.version&&c(u)}else c(u);return s.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Em(n,e,t){let i;function r(f){i=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function l(f,p){n.drawElements(i,p,s,f*a),t.update(p,i,1)}function c(f,p,g){g!==0&&(n.drawElementsInstanced(i,p,s,f*a,g),t.update(p,i,g))}function h(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,s,f,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];t.update(m,i,1)}function u(f,p,g,v){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<f.length;d++)c(f[d]/a,p[d],v[d]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,s,f,0,v,0,g);let d=0;for(let M=0;M<g;M++)d+=p[M]*v[M];t.update(d,i,1)}}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function bm(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Tm(n,e,t){const i=new WeakMap,r=new gt;function s(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==u){let S=function(){L.dispose(),i.delete(o),o.removeEventListener("dispose",S)};var p=S;f!==void 0&&f.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],E=o.morphAttributes.color||[];let _=0;g===!0&&(_=1),v===!0&&(_=2),m===!0&&(_=3);let P=o.attributes.position.count*_,w=1;P>e.maxTextureSize&&(w=Math.ceil(P/e.maxTextureSize),P=e.maxTextureSize);const A=new Float32Array(P*w*4*u),L=new wc(A,P,w,u);L.type=Ln,L.needsUpdate=!0;const b=_*4;for(let C=0;C<u;C++){const z=d[C],O=M[C],W=E[C],Y=P*w*4*C;for(let V=0;V<z.count;V++){const J=V*b;g===!0&&(r.fromBufferAttribute(z,V),A[Y+J+0]=r.x,A[Y+J+1]=r.y,A[Y+J+2]=r.z,A[Y+J+3]=0),v===!0&&(r.fromBufferAttribute(O,V),A[Y+J+4]=r.x,A[Y+J+5]=r.y,A[Y+J+6]=r.z,A[Y+J+7]=0),m===!0&&(r.fromBufferAttribute(W,V),A[Y+J+8]=r.x,A[Y+J+9]=r.y,A[Y+J+10]=r.z,A[Y+J+11]=W.itemSize===4?r.w:1)}}f={count:u,texture:L,size:new se(P,w)},i.set(o,f),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",v),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:s}}function wm(n,e,t,i){let r=new WeakMap;function s(l){const c=i.render.frame,h=l.geometry,u=e.get(l,h);if(r.get(u)!==c&&(e.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==c&&(f.update(),r.set(f,c))}return u}function a(){r=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:s,dispose:a}}const Yc=new Bt,Ol=new Fc(1,1),Kc=new wc,$c=new bu,Zc=new Uc,Bl=[],kl=[],zl=new Float32Array(16),Hl=new Float32Array(9),Gl=new Float32Array(4);function Xi(n,e,t){const i=n[0];if(i<=0||i>0)return n;const r=e*t;let s=Bl[r];if(s===void 0&&(s=new Float32Array(r),Bl[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function Mt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Et(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ps(n,e){let t=kl[e];t===void 0&&(t=new Int32Array(e),kl[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Am(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Cm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2fv(this.addr,e),Et(t,e)}}function Rm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;n.uniform3fv(this.addr,e),Et(t,e)}}function Pm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4fv(this.addr,e),Et(t,e)}}function Lm(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(Mt(t,i))return;Gl.set(i),n.uniformMatrix2fv(this.addr,!1,Gl),Et(t,i)}}function Im(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(Mt(t,i))return;Hl.set(i),n.uniformMatrix3fv(this.addr,!1,Hl),Et(t,i)}}function Dm(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(Mt(t,i))return;zl.set(i),n.uniformMatrix4fv(this.addr,!1,zl),Et(t,i)}}function Um(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Nm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2iv(this.addr,e),Et(t,e)}}function Fm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3iv(this.addr,e),Et(t,e)}}function Om(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4iv(this.addr,e),Et(t,e)}}function Bm(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function km(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2uiv(this.addr,e),Et(t,e)}}function zm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3uiv(this.addr,e),Et(t,e)}}function Hm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4uiv(this.addr,e),Et(t,e)}}function Gm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(Ol.compareFunction=bc,s=Ol):s=Yc,t.setTexture2D(e||s,r)}function Vm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||$c,r)}function Wm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(e||Zc,r)}function Xm(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Kc,r)}function qm(n){switch(n){case 5126:return Am;case 35664:return Cm;case 35665:return Rm;case 35666:return Pm;case 35674:return Lm;case 35675:return Im;case 35676:return Dm;case 5124:case 35670:return Um;case 35667:case 35671:return Nm;case 35668:case 35672:return Fm;case 35669:case 35673:return Om;case 5125:return Bm;case 36294:return km;case 36295:return zm;case 36296:return Hm;case 35678:case 36198:case 36298:case 36306:case 35682:return Gm;case 35679:case 36299:case 36307:return Vm;case 35680:case 36300:case 36308:case 36293:return Wm;case 36289:case 36303:case 36311:case 36292:return Xm}}function Ym(n,e){n.uniform1fv(this.addr,e)}function Km(n,e){const t=Xi(e,this.size,2);n.uniform2fv(this.addr,t)}function $m(n,e){const t=Xi(e,this.size,3);n.uniform3fv(this.addr,t)}function Zm(n,e){const t=Xi(e,this.size,4);n.uniform4fv(this.addr,t)}function jm(n,e){const t=Xi(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Jm(n,e){const t=Xi(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Qm(n,e){const t=Xi(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function e0(n,e){n.uniform1iv(this.addr,e)}function t0(n,e){n.uniform2iv(this.addr,e)}function n0(n,e){n.uniform3iv(this.addr,e)}function i0(n,e){n.uniform4iv(this.addr,e)}function r0(n,e){n.uniform1uiv(this.addr,e)}function s0(n,e){n.uniform2uiv(this.addr,e)}function a0(n,e){n.uniform3uiv(this.addr,e)}function o0(n,e){n.uniform4uiv(this.addr,e)}function l0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTexture2D(e[a]||Yc,s[a])}function c0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||$c,s[a])}function h0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTextureCube(e[a]||Zc,s[a])}function u0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Kc,s[a])}function d0(n){switch(n){case 5126:return Ym;case 35664:return Km;case 35665:return $m;case 35666:return Zm;case 35674:return jm;case 35675:return Jm;case 35676:return Qm;case 5124:case 35670:return e0;case 35667:case 35671:return t0;case 35668:case 35672:return n0;case 35669:case 35673:return i0;case 5125:return r0;case 36294:return s0;case 36295:return a0;case 36296:return o0;case 35678:case 36198:case 36298:case 36306:case 35682:return l0;case 35679:case 36299:case 36307:return c0;case 35680:case 36300:case 36308:case 36293:return h0;case 36289:case 36303:case 36311:case 36292:return u0}}class f0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=qm(t.type)}}class p0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=d0(t.type)}}class m0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],i)}}}const ma=/(\w+)(\])?(\[|\.)?/g;function Vl(n,e){n.seq.push(e),n.map[e.id]=e}function g0(n,e,t){const i=n.name,r=i.length;for(ma.lastIndex=0;;){const s=ma.exec(i),a=ma.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){Vl(t,c===void 0?new f0(o,n,e):new p0(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new m0(o),Vl(t,u)),t=u}}}class us{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=e.getActiveUniform(t,r),a=e.getUniformLocation(t,s.name);g0(s,a,this)}}setValue(e,t,i,r){const s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){const r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){const i=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&i.push(a)}return i}}function Wl(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const v0=37297;let _0=0;function y0(n,e){const t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const Xl=new Oe;function x0(n){je._getMatrix(Xl,je.workingColorSpace,n);const e=`mat3( ${Xl.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(n)){case gs:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function ql(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=n.getShaderInfoLog(e).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+y0(n.getShaderSource(e),a)}else return r}function S0(n,e){const t=x0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function M0(n,e){let t;switch(e){case Zh:t="Linear";break;case jh:t="Reinhard";break;case Jh:t="Cineon";break;case Qh:t="ACESFilmic";break;case tu:t="AgX";break;case nu:t="Neutral";break;case eu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const ns=new I;function E0(){je.getLuminanceCoefficients(ns);const n=ns.x.toFixed(4),e=ns.y.toFixed(4),t=ns.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(lr).join(`
`)}function T0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function w0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(e,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function lr(n){return n!==""}function Yl(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Kl(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const A0=/^[ \t]*#include +<([\w\d./]+)>/gm;function fo(n){return n.replace(A0,R0)}const C0=new Map;function R0(n,e){let t=ke[e];if(t===void 0){const i=C0.get(e);if(i!==void 0)t=ke[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return fo(t)}const P0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function $l(n){return n.replace(P0,L0)}function L0(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Zl(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function I0(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===lc?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Lh?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===An&&(e="SHADOWMAP_TYPE_VSM"),e}function D0(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Ui:case Ni:e="ENVMAP_TYPE_CUBE";break;case As:e="ENVMAP_TYPE_CUBE_UV";break}return e}function U0(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ni:e="ENVMAP_MODE_REFRACTION";break}return e}function N0(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case uc:e="ENVMAP_BLENDING_MULTIPLY";break;case Kh:e="ENVMAP_BLENDING_MIX";break;case $h:e="ENVMAP_BLENDING_ADD";break}return e}function F0(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function O0(n,e,t,i){const r=n.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=I0(t),c=D0(t),h=U0(t),u=N0(t),f=F0(t),p=b0(t),g=T0(s),v=r.createProgram();let m,d,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lr).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lr).join(`
`),d.length>0&&(d+=`
`)):(m=[Zl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(lr).join(`
`),d=[Zl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Dn?"#define TONE_MAPPING":"",t.toneMapping!==Dn?ke.tonemapping_pars_fragment:"",t.toneMapping!==Dn?M0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,S0("linearToOutputTexel",t.outputColorSpace),E0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(lr).join(`
`)),a=fo(a),a=Yl(a,t),a=Kl(a,t),o=fo(o),o=Yl(o,t),o=Kl(o,t),a=$l(a),o=$l(o),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===il?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===il?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const E=M+m+a,_=M+d+o,P=Wl(r,r.VERTEX_SHADER,E),w=Wl(r,r.FRAGMENT_SHADER,_);r.attachShader(v,P),r.attachShader(v,w),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function A(C){if(n.debug.checkShaderErrors){const z=r.getProgramInfoLog(v).trim(),O=r.getShaderInfoLog(P).trim(),W=r.getShaderInfoLog(w).trim();let Y=!0,V=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,v,P,w);else{const J=ql(r,P,"vertex"),H=ql(r,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+z+`
`+J+`
`+H)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(O===""||W==="")&&(V=!1);V&&(C.diagnostics={runnable:Y,programLog:z,vertexShader:{log:O,prefix:m},fragmentShader:{log:W,prefix:d}})}r.deleteShader(P),r.deleteShader(w),L=new us(r,v),b=w0(r,v)}let L;this.getUniforms=function(){return L===void 0&&A(this),L};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=r.getProgramParameter(v,v0)),S},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=_0++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=P,this.fragmentShader=w,this}let B0=0;class k0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new z0(e),t.set(e,i)),i}}class z0{constructor(e){this.id=B0++,this.code=e,this.usedTimes=0}}function H0(n,e,t,i,r,s,a){const o=new Io,l=new k0,c=new Set,h=[],u=r.logarithmicDepthBuffer,f=r.vertexTextures;let p=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,S,C,z,O){const W=z.fog,Y=O.geometry,V=b.isMeshStandardMaterial?z.environment:null,J=(b.isMeshStandardMaterial?t:e).get(b.envMap||V),H=J&&J.mapping===As?J.image.height:null,ae=g[b.type];b.precision!==null&&(p=r.getMaxPrecision(b.precision),p!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));const fe=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,xe=fe!==void 0?fe.length:0;let Ne=0;Y.morphAttributes.position!==void 0&&(Ne=1),Y.morphAttributes.normal!==void 0&&(Ne=2),Y.morphAttributes.color!==void 0&&(Ne=3);let We,X,re,ne;if(ae){const rt=hn[ae];We=rt.vertexShader,X=rt.fragmentShader}else We=b.vertexShader,X=b.fragmentShader,l.update(b),re=l.getVertexShaderID(b),ne=l.getFragmentShaderID(b);const te=n.getRenderTarget(),ye=n.state.buffers.depth.getReversed(),Ue=O.isInstancedMesh===!0,be=O.isBatchedMesh===!0,Qe=!!b.map,ct=!!b.matcap,He=!!J,R=!!b.aoMap,bt=!!b.lightMap,Ge=!!b.bumpMap,Xe=!!b.normalMap,we=!!b.displacementMap,ht=!!b.emissiveMap,Te=!!b.metalnessMap,T=!!b.roughnessMap,y=b.anisotropy>0,F=b.clearcoat>0,Z=b.dispersion>0,Q=b.iridescence>0,K=b.sheen>0,Ee=b.transmission>0,he=y&&!!b.anisotropyMap,me=F&&!!b.clearcoatMap,Ye=F&&!!b.clearcoatNormalMap,ie=F&&!!b.clearcoatRoughnessMap,ge=Q&&!!b.iridescenceMap,Pe=Q&&!!b.iridescenceThicknessMap,Le=K&&!!b.sheenColorMap,ve=K&&!!b.sheenRoughnessMap,qe=!!b.specularMap,Be=!!b.specularColorMap,ot=!!b.specularIntensityMap,D=Ee&&!!b.transmissionMap,le=Ee&&!!b.thicknessMap,G=!!b.gradientMap,j=!!b.alphaMap,de=b.alphaTest>0,ue=!!b.alphaHash,Fe=!!b.extensions;let pt=Dn;b.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(pt=n.toneMapping);const Rt={shaderID:ae,shaderType:b.type,shaderName:b.name,vertexShader:We,fragmentShader:X,defines:b.defines,customVertexShaderID:re,customFragmentShaderID:ne,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:be,batchingColor:be&&O._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&O.instanceColor!==null,instancingMorph:Ue&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:te===null?n.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Bi,alphaToCoverage:!!b.alphaToCoverage,map:Qe,matcap:ct,envMap:He,envMapMode:He&&J.mapping,envMapCubeUVHeight:H,aoMap:R,lightMap:bt,bumpMap:Ge,normalMap:Xe,displacementMap:f&&we,emissiveMap:ht,normalMapObjectSpace:Xe&&b.normalMapType===au,normalMapTangentSpace:Xe&&b.normalMapType===Ec,metalnessMap:Te,roughnessMap:T,anisotropy:y,anisotropyMap:he,clearcoat:F,clearcoatMap:me,clearcoatNormalMap:Ye,clearcoatRoughnessMap:ie,dispersion:Z,iridescence:Q,iridescenceMap:ge,iridescenceThicknessMap:Pe,sheen:K,sheenColorMap:Le,sheenRoughnessMap:ve,specularMap:qe,specularColorMap:Be,specularIntensityMap:ot,transmission:Ee,transmissionMap:D,thicknessMap:le,gradientMap:G,opaque:b.transparent===!1&&b.blending===Ri&&b.alphaToCoverage===!1,alphaMap:j,alphaTest:de,alphaHash:ue,combine:b.combine,mapUv:Qe&&v(b.map.channel),aoMapUv:R&&v(b.aoMap.channel),lightMapUv:bt&&v(b.lightMap.channel),bumpMapUv:Ge&&v(b.bumpMap.channel),normalMapUv:Xe&&v(b.normalMap.channel),displacementMapUv:we&&v(b.displacementMap.channel),emissiveMapUv:ht&&v(b.emissiveMap.channel),metalnessMapUv:Te&&v(b.metalnessMap.channel),roughnessMapUv:T&&v(b.roughnessMap.channel),anisotropyMapUv:he&&v(b.anisotropyMap.channel),clearcoatMapUv:me&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Ye&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ie&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:ge&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Pe&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:Le&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:ve&&v(b.sheenRoughnessMap.channel),specularMapUv:qe&&v(b.specularMap.channel),specularColorMapUv:Be&&v(b.specularColorMap.channel),specularIntensityMapUv:ot&&v(b.specularIntensityMap.channel),transmissionMapUv:D&&v(b.transmissionMap.channel),thicknessMapUv:le&&v(b.thicknessMap.channel),alphaMapUv:j&&v(b.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Xe||y),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Y.attributes.uv&&(Qe||j),fog:!!W,useFog:b.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ye,skinning:O.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Ne,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:pt,decodeVideoTexture:Qe&&b.map.isVideoTexture===!0&&je.getTransfer(b.map.colorSpace)===st,decodeVideoTextureEmissive:ht&&b.emissiveMap.isVideoTexture===!0&&je.getTransfer(b.emissiveMap.colorSpace)===st,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===dn,flipSided:b.side===Ot,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Fe&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&b.extensions.multiDraw===!0||be)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Rt.vertexUv1s=c.has(1),Rt.vertexUv2s=c.has(2),Rt.vertexUv3s=c.has(3),c.clear(),Rt}function d(b){const S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(const C in b.defines)S.push(C),S.push(b.defines[C]);return b.isRawShaderMaterial===!1&&(M(S,b),E(S,b),S.push(n.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function M(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function E(b,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reverseDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),b.push(o.mask)}function _(b){const S=g[b.type];let C;if(S){const z=hn[S];C=Ou.clone(z.uniforms)}else C=b.uniforms;return C}function P(b,S){let C;for(let z=0,O=h.length;z<O;z++){const W=h[z];if(W.cacheKey===S){C=W,++C.usedTimes;break}}return C===void 0&&(C=new O0(n,S,b,s),h.push(C)),C}function w(b){if(--b.usedTimes===0){const S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function A(b){l.remove(b)}function L(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:_,acquireProgram:P,releaseProgram:w,releaseShaderCache:A,programs:h,dispose:L}}function G0(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function V0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function jl(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Jl(){const n=[];let e=0;const t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(u,f,p,g,v,m){let d=n[e];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},n[e]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=v,d.group=m),e++,d}function o(u,f,p,g,v,m){const d=a(u,f,p,g,v,m);p.transmission>0?i.push(d):p.transparent===!0?r.push(d):t.push(d)}function l(u,f,p,g,v,m){const d=a(u,f,p,g,v,m);p.transmission>0?i.unshift(d):p.transparent===!0?r.unshift(d):t.unshift(d)}function c(u,f){t.length>1&&t.sort(u||V0),i.length>1&&i.sort(f||jl),r.length>1&&r.sort(f||jl)}function h(){for(let u=e,f=n.length;u<f;u++){const p=n[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:o,unshift:l,finish:h,sort:c}}function W0(){let n=new WeakMap;function e(i,r){const s=n.get(i);let a;return s===void 0?(a=new Jl,n.set(i,[a])):r>=s.length?(a=new Jl,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function X0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new I,color:new Me};break;case"SpotLight":t={position:new I,direction:new I,color:new Me,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new Me,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new Me,groundColor:new Me};break;case"RectAreaLight":t={color:new Me,position:new I,halfWidth:new I,halfHeight:new I};break}return n[e.id]=t,t}}}function q0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Y0=0;function K0(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function $0(n){const e=new X0,t=q0(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new I);const r=new I,s=new dt,a=new dt;function o(c){let h=0,u=0,f=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let p=0,g=0,v=0,m=0,d=0,M=0,E=0,_=0,P=0,w=0,A=0;c.sort(K0);for(let b=0,S=c.length;b<S;b++){const C=c[b],z=C.color,O=C.intensity,W=C.distance,Y=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=z.r*O,u+=z.g*O,f+=z.b*O;else if(C.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(C.sh.coefficients[V],O);A++}else if(C.isDirectionalLight){const V=e.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const J=C.shadow,H=t.get(C);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,i.directionalShadow[p]=H,i.directionalShadowMap[p]=Y,i.directionalShadowMatrix[p]=C.shadow.matrix,M++}i.directional[p]=V,p++}else if(C.isSpotLight){const V=e.get(C);V.position.setFromMatrixPosition(C.matrixWorld),V.color.copy(z).multiplyScalar(O),V.distance=W,V.coneCos=Math.cos(C.angle),V.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),V.decay=C.decay,i.spot[v]=V;const J=C.shadow;if(C.map&&(i.spotLightMap[P]=C.map,P++,J.updateMatrices(C),C.castShadow&&w++),i.spotLightMatrix[v]=J.matrix,C.castShadow){const H=t.get(C);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,i.spotShadow[v]=H,i.spotShadowMap[v]=Y,_++}v++}else if(C.isRectAreaLight){const V=e.get(C);V.color.copy(z).multiplyScalar(O),V.halfWidth.set(C.width*.5,0,0),V.halfHeight.set(0,C.height*.5,0),i.rectArea[m]=V,m++}else if(C.isPointLight){const V=e.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),V.distance=C.distance,V.decay=C.decay,C.castShadow){const J=C.shadow,H=t.get(C);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,H.shadowCameraNear=J.camera.near,H.shadowCameraFar=J.camera.far,i.pointShadow[g]=H,i.pointShadowMap[g]=Y,i.pointShadowMatrix[g]=C.shadow.matrix,E++}i.point[g]=V,g++}else if(C.isHemisphereLight){const V=e.get(C);V.skyColor.copy(C.color).multiplyScalar(O),V.groundColor.copy(C.groundColor).multiplyScalar(O),i.hemi[d]=V,d++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=oe.LTC_FLOAT_1,i.rectAreaLTC2=oe.LTC_FLOAT_2):(i.rectAreaLTC1=oe.LTC_HALF_1,i.rectAreaLTC2=oe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;const L=i.hash;(L.directionalLength!==p||L.pointLength!==g||L.spotLength!==v||L.rectAreaLength!==m||L.hemiLength!==d||L.numDirectionalShadows!==M||L.numPointShadows!==E||L.numSpotShadows!==_||L.numSpotMaps!==P||L.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=v,i.rectArea.length=m,i.point.length=g,i.hemi.length=d,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=_,i.spotShadowMap.length=_,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=_+P-w,i.spotLightMap.length=P,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=A,L.directionalLength=p,L.pointLength=g,L.spotLength=v,L.rectAreaLength=m,L.hemiLength=d,L.numDirectionalShadows=M,L.numPointShadows=E,L.numSpotShadows=_,L.numSpotMaps=P,L.numLightProbes=A,i.version=Y0++)}function l(c,h){let u=0,f=0,p=0,g=0,v=0;const m=h.matrixWorldInverse;for(let d=0,M=c.length;d<M;d++){const E=c[d];if(E.isDirectionalLight){const _=i.directional[u];_.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(m),u++}else if(E.isSpotLight){const _=i.spot[p];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(m),p++}else if(E.isRectAreaLight){const _=i.rectArea[g];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(m),a.identity(),s.copy(E.matrixWorld),s.premultiply(m),a.extractRotation(s),_.halfWidth.set(E.width*.5,0,0),_.halfHeight.set(0,E.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),g++}else if(E.isPointLight){const _=i.point[f];_.position.setFromMatrixPosition(E.matrixWorld),_.position.applyMatrix4(m),f++}else if(E.isHemisphereLight){const _=i.hemi[v];_.direction.setFromMatrixPosition(E.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:i}}function Ql(n){const e=new $0(n),t=[],i=[];function r(h){c.camera=h,t.length=0,i.length=0}function s(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:o,setupLightsView:l,pushLight:s,pushShadow:a}}function Z0(n){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new Ql(n),e.set(r,[o])):s>=a.length?(o=new Ql(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const j0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,J0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Q0(n,e,t){let i=new Do;const r=new se,s=new se,a=new gt,o=new Wc({depthPacking:su}),l=new Md,c={},h=t.maxTextureSize,u={[qn]:Ot,[Ot]:qn,[dn]:dn},f=new wt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new se},radius:{value:4}},vertexShader:j0,fragmentShader:J0}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const g=new Gt;g.setAttribute("position",new at(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new nt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=lc;let d=this.type;this.render=function(w,A,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const b=n.getRenderTarget(),S=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Xn),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const O=d!==An&&this.type===An,W=d===An&&this.type!==An;for(let Y=0,V=w.length;Y<V;Y++){const J=w[Y],H=J.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;r.copy(H.mapSize);const ae=H.getFrameExtents();if(r.multiply(ae),s.copy(H.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/ae.x),r.x=s.x*ae.x,H.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/ae.y),r.y=s.y*ae.y,H.mapSize.y=s.y)),H.map===null||O===!0||W===!0){const xe=this.type!==An?{minFilter:an,magFilter:an}:{};H.map!==null&&H.map.dispose(),H.map=new Jt(r.x,r.y,xe),H.map.texture.name=J.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const fe=H.getViewportCount();for(let xe=0;xe<fe;xe++){const Ne=H.getViewport(xe);a.set(s.x*Ne.x,s.y*Ne.y,s.x*Ne.z,s.y*Ne.w),z.viewport(a),H.updateMatrices(J,xe),i=H.getFrustum(),_(A,L,H.camera,J,this.type)}H.isPointLightShadow!==!0&&this.type===An&&M(H,L),H.needsUpdate=!1}d=this.type,m.needsUpdate=!1,n.setRenderTarget(b,S,C)};function M(w,A){const L=e.update(v);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Jt(r.x,r.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(A,null,L,f,v,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(A,null,L,p,v,null)}function E(w,A,L,b){let S=null;const C=L.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)S=C;else if(S=L.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const z=S.uuid,O=A.uuid;let W=c[z];W===void 0&&(W={},c[z]=W);let Y=W[O];Y===void 0&&(Y=S.clone(),W[O]=Y,A.addEventListener("dispose",P)),S=Y}if(S.visible=A.visible,S.wireframe=A.wireframe,b===An?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:u[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,L.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const z=n.properties.get(S);z.light=L}return S}function _(w,A,L,b,S){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&S===An)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,w.matrixWorld);const O=e.update(w),W=w.material;if(Array.isArray(W)){const Y=O.groups;for(let V=0,J=Y.length;V<J;V++){const H=Y[V],ae=W[H.materialIndex];if(ae&&ae.visible){const fe=E(w,ae,b,S);w.onBeforeShadow(n,w,A,L,O,fe,H),n.renderBufferDirect(L,null,O,fe,w,H),w.onAfterShadow(n,w,A,L,O,fe,H)}}}else if(W.visible){const Y=E(w,W,b,S);w.onBeforeShadow(n,w,A,L,O,Y,null),n.renderBufferDirect(L,null,O,Y,w,null),w.onAfterShadow(n,w,A,L,O,Y,null)}}const z=w.children;for(let O=0,W=z.length;O<W;O++)_(z[O],A,L,b,S)}function P(w){w.target.removeEventListener("dispose",P);for(const L in c){const b=c[L],S=w.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}const eg={[ba]:Ta,[wa]:Ra,[Aa]:Pa,[Di]:Ca,[Ta]:ba,[Ra]:wa,[Pa]:Aa,[Ca]:Di};function tg(n,e){function t(){let D=!1;const le=new gt;let G=null;const j=new gt(0,0,0,0);return{setMask:function(de){G!==de&&!D&&(n.colorMask(de,de,de,de),G=de)},setLocked:function(de){D=de},setClear:function(de,ue,Fe,pt,Rt){Rt===!0&&(de*=pt,ue*=pt,Fe*=pt),le.set(de,ue,Fe,pt),j.equals(le)===!1&&(n.clearColor(de,ue,Fe,pt),j.copy(le))},reset:function(){D=!1,G=null,j.set(-1,0,0,0)}}}function i(){let D=!1,le=!1,G=null,j=null,de=null;return{setReversed:function(ue){if(le!==ue){const Fe=e.get("EXT_clip_control");le?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT);const pt=de;de=null,this.setClear(pt)}le=ue},getReversed:function(){return le},setTest:function(ue){ue?te(n.DEPTH_TEST):ye(n.DEPTH_TEST)},setMask:function(ue){G!==ue&&!D&&(n.depthMask(ue),G=ue)},setFunc:function(ue){if(le&&(ue=eg[ue]),j!==ue){switch(ue){case ba:n.depthFunc(n.NEVER);break;case Ta:n.depthFunc(n.ALWAYS);break;case wa:n.depthFunc(n.LESS);break;case Di:n.depthFunc(n.LEQUAL);break;case Aa:n.depthFunc(n.EQUAL);break;case Ca:n.depthFunc(n.GEQUAL);break;case Ra:n.depthFunc(n.GREATER);break;case Pa:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}j=ue}},setLocked:function(ue){D=ue},setClear:function(ue){de!==ue&&(le&&(ue=1-ue),n.clearDepth(ue),de=ue)},reset:function(){D=!1,G=null,j=null,de=null,le=!1}}}function r(){let D=!1,le=null,G=null,j=null,de=null,ue=null,Fe=null,pt=null,Rt=null;return{setTest:function(rt){D||(rt?te(n.STENCIL_TEST):ye(n.STENCIL_TEST))},setMask:function(rt){le!==rt&&!D&&(n.stencilMask(rt),le=rt)},setFunc:function(rt,Qt,_n){(G!==rt||j!==Qt||de!==_n)&&(n.stencilFunc(rt,Qt,_n),G=rt,j=Qt,de=_n)},setOp:function(rt,Qt,_n){(ue!==rt||Fe!==Qt||pt!==_n)&&(n.stencilOp(rt,Qt,_n),ue=rt,Fe=Qt,pt=_n)},setLocked:function(rt){D=rt},setClear:function(rt){Rt!==rt&&(n.clearStencil(rt),Rt=rt)},reset:function(){D=!1,le=null,G=null,j=null,de=null,ue=null,Fe=null,pt=null,Rt=null}}}const s=new t,a=new i,o=new r,l=new WeakMap,c=new WeakMap;let h={},u={},f=new WeakMap,p=[],g=null,v=!1,m=null,d=null,M=null,E=null,_=null,P=null,w=null,A=new Me(0,0,0),L=0,b=!1,S=null,C=null,z=null,O=null,W=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,J=0;const H=n.getParameter(n.VERSION);H.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(H)[1]),V=J>=1):H.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),V=J>=2);let ae=null,fe={};const xe=n.getParameter(n.SCISSOR_BOX),Ne=n.getParameter(n.VIEWPORT),We=new gt().fromArray(xe),X=new gt().fromArray(Ne);function re(D,le,G,j){const de=new Uint8Array(4),ue=n.createTexture();n.bindTexture(D,ue),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Fe=0;Fe<G;Fe++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(le,0,n.RGBA,1,1,j,0,n.RGBA,n.UNSIGNED_BYTE,de):n.texImage2D(le+Fe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,de);return ue}const ne={};ne[n.TEXTURE_2D]=re(n.TEXTURE_2D,n.TEXTURE_2D,1),ne[n.TEXTURE_CUBE_MAP]=re(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[n.TEXTURE_2D_ARRAY]=re(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ne[n.TEXTURE_3D]=re(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),te(n.DEPTH_TEST),a.setFunc(Di),Ge(!1),Xe(Jo),te(n.CULL_FACE),R(Xn);function te(D){h[D]!==!0&&(n.enable(D),h[D]=!0)}function ye(D){h[D]!==!1&&(n.disable(D),h[D]=!1)}function Ue(D,le){return u[D]!==le?(n.bindFramebuffer(D,le),u[D]=le,D===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=le),D===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=le),!0):!1}function be(D,le){let G=p,j=!1;if(D){G=f.get(le),G===void 0&&(G=[],f.set(le,G));const de=D.textures;if(G.length!==de.length||G[0]!==n.COLOR_ATTACHMENT0){for(let ue=0,Fe=de.length;ue<Fe;ue++)G[ue]=n.COLOR_ATTACHMENT0+ue;G.length=de.length,j=!0}}else G[0]!==n.BACK&&(G[0]=n.BACK,j=!0);j&&n.drawBuffers(G)}function Qe(D){return g!==D?(n.useProgram(D),g=D,!0):!1}const ct={[ri]:n.FUNC_ADD,[Ih]:n.FUNC_SUBTRACT,[Dh]:n.FUNC_REVERSE_SUBTRACT};ct[Uh]=n.MIN,ct[Nh]=n.MAX;const He={[Fh]:n.ZERO,[hc]:n.ONE,[Oh]:n.SRC_COLOR,[Ea]:n.SRC_ALPHA,[Vh]:n.SRC_ALPHA_SATURATE,[Hh]:n.DST_COLOR,[kh]:n.DST_ALPHA,[Bh]:n.ONE_MINUS_SRC_COLOR,[ms]:n.ONE_MINUS_SRC_ALPHA,[Gh]:n.ONE_MINUS_DST_COLOR,[zh]:n.ONE_MINUS_DST_ALPHA,[Wh]:n.CONSTANT_COLOR,[Xh]:n.ONE_MINUS_CONSTANT_COLOR,[qh]:n.CONSTANT_ALPHA,[Yh]:n.ONE_MINUS_CONSTANT_ALPHA};function R(D,le,G,j,de,ue,Fe,pt,Rt,rt){if(D===Xn){v===!0&&(ye(n.BLEND),v=!1);return}if(v===!1&&(te(n.BLEND),v=!0),D!==cc){if(D!==m||rt!==b){if((d!==ri||_!==ri)&&(n.blendEquation(n.FUNC_ADD),d=ri,_=ri),rt)switch(D){case Ri:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ma:n.blendFunc(n.ONE,n.ONE);break;case Qo:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case el:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Ri:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ma:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Qo:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case el:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}M=null,E=null,P=null,w=null,A.set(0,0,0),L=0,m=D,b=rt}return}de=de||le,ue=ue||G,Fe=Fe||j,(le!==d||de!==_)&&(n.blendEquationSeparate(ct[le],ct[de]),d=le,_=de),(G!==M||j!==E||ue!==P||Fe!==w)&&(n.blendFuncSeparate(He[G],He[j],He[ue],He[Fe]),M=G,E=j,P=ue,w=Fe),(pt.equals(A)===!1||Rt!==L)&&(n.blendColor(pt.r,pt.g,pt.b,Rt),A.copy(pt),L=Rt),m=D,b=!1}function bt(D,le){D.side===dn?ye(n.CULL_FACE):te(n.CULL_FACE);let G=D.side===Ot;le&&(G=!G),Ge(G),D.blending===Ri&&D.transparent===!1?R(Xn):R(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),s.setMask(D.colorWrite);const j=D.stencilWrite;o.setTest(j),j&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),ht(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?te(n.SAMPLE_ALPHA_TO_COVERAGE):ye(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ge(D){S!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),S=D)}function Xe(D){D!==Rh?(te(n.CULL_FACE),D!==C&&(D===Jo?n.cullFace(n.BACK):D===Ph?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ye(n.CULL_FACE),C=D}function we(D){D!==z&&(V&&n.lineWidth(D),z=D)}function ht(D,le,G){D?(te(n.POLYGON_OFFSET_FILL),(O!==le||W!==G)&&(n.polygonOffset(le,G),O=le,W=G)):ye(n.POLYGON_OFFSET_FILL)}function Te(D){D?te(n.SCISSOR_TEST):ye(n.SCISSOR_TEST)}function T(D){D===void 0&&(D=n.TEXTURE0+Y-1),ae!==D&&(n.activeTexture(D),ae=D)}function y(D,le,G){G===void 0&&(ae===null?G=n.TEXTURE0+Y-1:G=ae);let j=fe[G];j===void 0&&(j={type:void 0,texture:void 0},fe[G]=j),(j.type!==D||j.texture!==le)&&(ae!==G&&(n.activeTexture(G),ae=G),n.bindTexture(D,le||ne[D]),j.type=D,j.texture=le)}function F(){const D=fe[ae];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Z(){try{n.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Q(){try{n.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function K(){try{n.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ee(){try{n.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function he(){try{n.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function me(){try{n.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ye(){try{n.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ie(){try{n.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ge(){try{n.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Pe(){try{n.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Le(D){We.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),We.copy(D))}function ve(D){X.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),X.copy(D))}function qe(D,le){let G=c.get(le);G===void 0&&(G=new WeakMap,c.set(le,G));let j=G.get(D);j===void 0&&(j=n.getUniformBlockIndex(le,D.name),G.set(D,j))}function Be(D,le){const j=c.get(le).get(D);l.get(le)!==j&&(n.uniformBlockBinding(le,j,D.__bindingPointIndex),l.set(le,j))}function ot(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},ae=null,fe={},u={},f=new WeakMap,p=[],g=null,v=!1,m=null,d=null,M=null,E=null,_=null,P=null,w=null,A=new Me(0,0,0),L=0,b=!1,S=null,C=null,z=null,O=null,W=null,We.set(0,0,n.canvas.width,n.canvas.height),X.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:te,disable:ye,bindFramebuffer:Ue,drawBuffers:be,useProgram:Qe,setBlending:R,setMaterial:bt,setFlipSided:Ge,setCullFace:Xe,setLineWidth:we,setPolygonOffset:ht,setScissorTest:Te,activeTexture:T,bindTexture:y,unbindTexture:F,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:ge,texImage3D:Pe,updateUBOMapping:qe,uniformBlockBinding:Be,texStorage2D:Ye,texStorage3D:ie,texSubImage2D:K,texSubImage3D:Ee,compressedTexSubImage2D:he,compressedTexSubImage3D:me,scissor:Le,viewport:ve,reset:ot}}function ng(n,e,t,i,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new se,h=new WeakMap;let u;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,y){return p?new OffscreenCanvas(T,y):_s("canvas")}function v(T,y,F){let Z=1;const Q=Te(T);if((Q.width>F||Q.height>F)&&(Z=F/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const K=Math.floor(Z*Q.width),Ee=Math.floor(Z*Q.height);u===void 0&&(u=g(K,Ee));const he=y?g(K,Ee):u;return he.width=K,he.height=Ee,he.getContext("2d").drawImage(T,0,0,K,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+K+"x"+Ee+")."),he}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),T;return T}function m(T){return T.generateMipmaps}function d(T){n.generateMipmap(T)}function M(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(T,y,F,Z,Q=!1){if(T!==null){if(n[T]!==void 0)return n[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let K=y;if(y===n.RED&&(F===n.FLOAT&&(K=n.R32F),F===n.HALF_FLOAT&&(K=n.R16F),F===n.UNSIGNED_BYTE&&(K=n.R8)),y===n.RED_INTEGER&&(F===n.UNSIGNED_BYTE&&(K=n.R8UI),F===n.UNSIGNED_SHORT&&(K=n.R16UI),F===n.UNSIGNED_INT&&(K=n.R32UI),F===n.BYTE&&(K=n.R8I),F===n.SHORT&&(K=n.R16I),F===n.INT&&(K=n.R32I)),y===n.RG&&(F===n.FLOAT&&(K=n.RG32F),F===n.HALF_FLOAT&&(K=n.RG16F),F===n.UNSIGNED_BYTE&&(K=n.RG8)),y===n.RG_INTEGER&&(F===n.UNSIGNED_BYTE&&(K=n.RG8UI),F===n.UNSIGNED_SHORT&&(K=n.RG16UI),F===n.UNSIGNED_INT&&(K=n.RG32UI),F===n.BYTE&&(K=n.RG8I),F===n.SHORT&&(K=n.RG16I),F===n.INT&&(K=n.RG32I)),y===n.RGB_INTEGER&&(F===n.UNSIGNED_BYTE&&(K=n.RGB8UI),F===n.UNSIGNED_SHORT&&(K=n.RGB16UI),F===n.UNSIGNED_INT&&(K=n.RGB32UI),F===n.BYTE&&(K=n.RGB8I),F===n.SHORT&&(K=n.RGB16I),F===n.INT&&(K=n.RGB32I)),y===n.RGBA_INTEGER&&(F===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),F===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),F===n.UNSIGNED_INT&&(K=n.RGBA32UI),F===n.BYTE&&(K=n.RGBA8I),F===n.SHORT&&(K=n.RGBA16I),F===n.INT&&(K=n.RGBA32I)),y===n.RGB&&F===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),y===n.RGBA){const Ee=Q?gs:je.getTransfer(Z);F===n.FLOAT&&(K=n.RGBA32F),F===n.HALF_FLOAT&&(K=n.RGBA16F),F===n.UNSIGNED_BYTE&&(K=Ee===st?n.SRGB8_ALPHA8:n.RGBA8),F===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),F===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function _(T,y){let F;return T?y===null||y===oi||y===Fi?F=n.DEPTH24_STENCIL8:y===Ln?F=n.DEPTH32F_STENCIL8:y===mr&&(F=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===oi||y===Fi?F=n.DEPTH_COMPONENT24:y===Ln?F=n.DEPTH_COMPONENT32F:y===mr&&(F=n.DEPTH_COMPONENT16),F}function P(T,y){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==an&&T.minFilter!==vt?Math.log2(Math.max(y.width,y.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?y.mipmaps.length:1}function w(T){const y=T.target;y.removeEventListener("dispose",w),L(y),y.isVideoTexture&&h.delete(y)}function A(T){const y=T.target;y.removeEventListener("dispose",A),S(y)}function L(T){const y=i.get(T);if(y.__webglInit===void 0)return;const F=T.source,Z=f.get(F);if(Z){const Q=Z[y.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&b(T),Object.keys(Z).length===0&&f.delete(F)}i.remove(T)}function b(T){const y=i.get(T);n.deleteTexture(y.__webglTexture);const F=T.source,Z=f.get(F);delete Z[y.__cacheKey],a.memory.textures--}function S(T){const y=i.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),i.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(y.__webglFramebuffer[Z]))for(let Q=0;Q<y.__webglFramebuffer[Z].length;Q++)n.deleteFramebuffer(y.__webglFramebuffer[Z][Q]);else n.deleteFramebuffer(y.__webglFramebuffer[Z]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[Z])}else{if(Array.isArray(y.__webglFramebuffer))for(let Z=0;Z<y.__webglFramebuffer.length;Z++)n.deleteFramebuffer(y.__webglFramebuffer[Z]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Z=0;Z<y.__webglColorRenderbuffer.length;Z++)y.__webglColorRenderbuffer[Z]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[Z]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const F=T.textures;for(let Z=0,Q=F.length;Z<Q;Z++){const K=i.get(F[Z]);K.__webglTexture&&(n.deleteTexture(K.__webglTexture),a.memory.textures--),i.remove(F[Z])}i.remove(T)}let C=0;function z(){C=0}function O(){const T=C;return T>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+r.maxTextures),C+=1,T}function W(T){const y=[];return y.push(T.wrapS),y.push(T.wrapT),y.push(T.wrapR||0),y.push(T.magFilter),y.push(T.minFilter),y.push(T.anisotropy),y.push(T.internalFormat),y.push(T.format),y.push(T.type),y.push(T.generateMipmaps),y.push(T.premultiplyAlpha),y.push(T.flipY),y.push(T.unpackAlignment),y.push(T.colorSpace),y.join()}function Y(T,y){const F=i.get(T);if(T.isVideoTexture&&we(T),T.isRenderTargetTexture===!1&&T.version>0&&F.__version!==T.version){const Z=T.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(F,T,y);return}}t.bindTexture(n.TEXTURE_2D,F.__webglTexture,n.TEXTURE0+y)}function V(T,y){const F=i.get(T);if(T.version>0&&F.__version!==T.version){X(F,T,y);return}t.bindTexture(n.TEXTURE_2D_ARRAY,F.__webglTexture,n.TEXTURE0+y)}function J(T,y){const F=i.get(T);if(T.version>0&&F.__version!==T.version){X(F,T,y);return}t.bindTexture(n.TEXTURE_3D,F.__webglTexture,n.TEXTURE0+y)}function H(T,y){const F=i.get(T);if(T.version>0&&F.__version!==T.version){re(F,T,y);return}t.bindTexture(n.TEXTURE_CUBE_MAP,F.__webglTexture,n.TEXTURE0+y)}const ae={[Da]:n.REPEAT,[ai]:n.CLAMP_TO_EDGE,[Ua]:n.MIRRORED_REPEAT},fe={[an]:n.NEAREST,[iu]:n.NEAREST_MIPMAP_NEAREST,[Dr]:n.NEAREST_MIPMAP_LINEAR,[vt]:n.LINEAR,[Fs]:n.LINEAR_MIPMAP_NEAREST,[Pn]:n.LINEAR_MIPMAP_LINEAR},xe={[ou]:n.NEVER,[fu]:n.ALWAYS,[lu]:n.LESS,[bc]:n.LEQUAL,[cu]:n.EQUAL,[du]:n.GEQUAL,[hu]:n.GREATER,[uu]:n.NOTEQUAL};function Ne(T,y){if(y.type===Ln&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===vt||y.magFilter===Fs||y.magFilter===Dr||y.magFilter===Pn||y.minFilter===vt||y.minFilter===Fs||y.minFilter===Dr||y.minFilter===Pn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,ae[y.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,ae[y.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,ae[y.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,fe[y.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,fe[y.minFilter]),y.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,xe[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===an||y.minFilter!==Dr&&y.minFilter!==Pn||y.type===Ln&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){const F=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,r.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function We(T,y){let F=!1;T.__webglInit===void 0&&(T.__webglInit=!0,y.addEventListener("dispose",w));const Z=y.source;let Q=f.get(Z);Q===void 0&&(Q={},f.set(Z,Q));const K=W(y);if(K!==T.__cacheKey){Q[K]===void 0&&(Q[K]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,F=!0),Q[K].usedTimes++;const Ee=Q[T.__cacheKey];Ee!==void 0&&(Q[T.__cacheKey].usedTimes--,Ee.usedTimes===0&&b(y)),T.__cacheKey=K,T.__webglTexture=Q[K].texture}return F}function X(T,y,F){let Z=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Z=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Z=n.TEXTURE_3D);const Q=We(T,y),K=y.source;t.bindTexture(Z,T.__webglTexture,n.TEXTURE0+F);const Ee=i.get(K);if(K.version!==Ee.__version||Q===!0){t.activeTexture(n.TEXTURE0+F);const he=je.getPrimaries(je.workingColorSpace),me=y.colorSpace===Vn?null:je.getPrimaries(y.colorSpace),Ye=y.colorSpace===Vn||he===me?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ye);let ie=v(y.image,!1,r.maxTextureSize);ie=ht(y,ie);const ge=s.convert(y.format,y.colorSpace),Pe=s.convert(y.type);let Le=E(y.internalFormat,ge,Pe,y.colorSpace,y.isVideoTexture);Ne(Z,y);let ve;const qe=y.mipmaps,Be=y.isVideoTexture!==!0,ot=Ee.__version===void 0||Q===!0,D=K.dataReady,le=P(y,ie);if(y.isDepthTexture)Le=_(y.format===Oi,y.type),ot&&(Be?t.texStorage2D(n.TEXTURE_2D,1,Le,ie.width,ie.height):t.texImage2D(n.TEXTURE_2D,0,Le,ie.width,ie.height,0,ge,Pe,null));else if(y.isDataTexture)if(qe.length>0){Be&&ot&&t.texStorage2D(n.TEXTURE_2D,le,Le,qe[0].width,qe[0].height);for(let G=0,j=qe.length;G<j;G++)ve=qe[G],Be?D&&t.texSubImage2D(n.TEXTURE_2D,G,0,0,ve.width,ve.height,ge,Pe,ve.data):t.texImage2D(n.TEXTURE_2D,G,Le,ve.width,ve.height,0,ge,Pe,ve.data);y.generateMipmaps=!1}else Be?(ot&&t.texStorage2D(n.TEXTURE_2D,le,Le,ie.width,ie.height),D&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ie.width,ie.height,ge,Pe,ie.data)):t.texImage2D(n.TEXTURE_2D,0,Le,ie.width,ie.height,0,ge,Pe,ie.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Be&&ot&&t.texStorage3D(n.TEXTURE_2D_ARRAY,le,Le,qe[0].width,qe[0].height,ie.depth);for(let G=0,j=qe.length;G<j;G++)if(ve=qe[G],y.format!==Ft)if(ge!==null)if(Be){if(D)if(y.layerUpdates.size>0){const de=Pl(ve.width,ve.height,y.format,y.type);for(const ue of y.layerUpdates){const Fe=ve.data.subarray(ue*de/ve.data.BYTES_PER_ELEMENT,(ue+1)*de/ve.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,G,0,0,ue,ve.width,ve.height,1,ge,Fe)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,G,0,0,0,ve.width,ve.height,ie.depth,ge,ve.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,G,Le,ve.width,ve.height,ie.depth,0,ve.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Be?D&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,G,0,0,0,ve.width,ve.height,ie.depth,ge,Pe,ve.data):t.texImage3D(n.TEXTURE_2D_ARRAY,G,Le,ve.width,ve.height,ie.depth,0,ge,Pe,ve.data)}else{Be&&ot&&t.texStorage2D(n.TEXTURE_2D,le,Le,qe[0].width,qe[0].height);for(let G=0,j=qe.length;G<j;G++)ve=qe[G],y.format!==Ft?ge!==null?Be?D&&t.compressedTexSubImage2D(n.TEXTURE_2D,G,0,0,ve.width,ve.height,ge,ve.data):t.compressedTexImage2D(n.TEXTURE_2D,G,Le,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Be?D&&t.texSubImage2D(n.TEXTURE_2D,G,0,0,ve.width,ve.height,ge,Pe,ve.data):t.texImage2D(n.TEXTURE_2D,G,Le,ve.width,ve.height,0,ge,Pe,ve.data)}else if(y.isDataArrayTexture)if(Be){if(ot&&t.texStorage3D(n.TEXTURE_2D_ARRAY,le,Le,ie.width,ie.height,ie.depth),D)if(y.layerUpdates.size>0){const G=Pl(ie.width,ie.height,y.format,y.type);for(const j of y.layerUpdates){const de=ie.data.subarray(j*G/ie.data.BYTES_PER_ELEMENT,(j+1)*G/ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,ie.width,ie.height,1,ge,Pe,de)}y.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ie.width,ie.height,ie.depth,ge,Pe,ie.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Le,ie.width,ie.height,ie.depth,0,ge,Pe,ie.data);else if(y.isData3DTexture)Be?(ot&&t.texStorage3D(n.TEXTURE_3D,le,Le,ie.width,ie.height,ie.depth),D&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ie.width,ie.height,ie.depth,ge,Pe,ie.data)):t.texImage3D(n.TEXTURE_3D,0,Le,ie.width,ie.height,ie.depth,0,ge,Pe,ie.data);else if(y.isFramebufferTexture){if(ot)if(Be)t.texStorage2D(n.TEXTURE_2D,le,Le,ie.width,ie.height);else{let G=ie.width,j=ie.height;for(let de=0;de<le;de++)t.texImage2D(n.TEXTURE_2D,de,Le,G,j,0,ge,Pe,null),G>>=1,j>>=1}}else if(qe.length>0){if(Be&&ot){const G=Te(qe[0]);t.texStorage2D(n.TEXTURE_2D,le,Le,G.width,G.height)}for(let G=0,j=qe.length;G<j;G++)ve=qe[G],Be?D&&t.texSubImage2D(n.TEXTURE_2D,G,0,0,ge,Pe,ve):t.texImage2D(n.TEXTURE_2D,G,Le,ge,Pe,ve);y.generateMipmaps=!1}else if(Be){if(ot){const G=Te(ie);t.texStorage2D(n.TEXTURE_2D,le,Le,G.width,G.height)}D&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ge,Pe,ie)}else t.texImage2D(n.TEXTURE_2D,0,Le,ge,Pe,ie);m(y)&&d(Z),Ee.__version=K.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function re(T,y,F){if(y.image.length!==6)return;const Z=We(T,y),Q=y.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+F);const K=i.get(Q);if(Q.version!==K.__version||Z===!0){t.activeTexture(n.TEXTURE0+F);const Ee=je.getPrimaries(je.workingColorSpace),he=y.colorSpace===Vn?null:je.getPrimaries(y.colorSpace),me=y.colorSpace===Vn||Ee===he?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const Ye=y.isCompressedTexture||y.image[0].isCompressedTexture,ie=y.image[0]&&y.image[0].isDataTexture,ge=[];for(let j=0;j<6;j++)!Ye&&!ie?ge[j]=v(y.image[j],!0,r.maxCubemapSize):ge[j]=ie?y.image[j].image:y.image[j],ge[j]=ht(y,ge[j]);const Pe=ge[0],Le=s.convert(y.format,y.colorSpace),ve=s.convert(y.type),qe=E(y.internalFormat,Le,ve,y.colorSpace),Be=y.isVideoTexture!==!0,ot=K.__version===void 0||Z===!0,D=Q.dataReady;let le=P(y,Pe);Ne(n.TEXTURE_CUBE_MAP,y);let G;if(Ye){Be&&ot&&t.texStorage2D(n.TEXTURE_CUBE_MAP,le,qe,Pe.width,Pe.height);for(let j=0;j<6;j++){G=ge[j].mipmaps;for(let de=0;de<G.length;de++){const ue=G[de];y.format!==Ft?Le!==null?Be?D&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de,0,0,ue.width,ue.height,Le,ue.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de,qe,ue.width,ue.height,0,ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de,0,0,ue.width,ue.height,Le,ve,ue.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de,qe,ue.width,ue.height,0,Le,ve,ue.data)}}}else{if(G=y.mipmaps,Be&&ot){G.length>0&&le++;const j=Te(ge[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,le,qe,j.width,j.height)}for(let j=0;j<6;j++)if(ie){Be?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,ge[j].width,ge[j].height,Le,ve,ge[j].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,qe,ge[j].width,ge[j].height,0,Le,ve,ge[j].data);for(let de=0;de<G.length;de++){const Fe=G[de].image[j].image;Be?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de+1,0,0,Fe.width,Fe.height,Le,ve,Fe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de+1,qe,Fe.width,Fe.height,0,Le,ve,Fe.data)}}else{Be?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Le,ve,ge[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,qe,Le,ve,ge[j]);for(let de=0;de<G.length;de++){const ue=G[de];Be?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de+1,0,0,Le,ve,ue.image[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,de+1,qe,Le,ve,ue.image[j])}}}m(y)&&d(n.TEXTURE_CUBE_MAP),K.__version=Q.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function ne(T,y,F,Z,Q,K){const Ee=s.convert(F.format,F.colorSpace),he=s.convert(F.type),me=E(F.internalFormat,Ee,he,F.colorSpace),Ye=i.get(y),ie=i.get(F);if(ie.__renderTarget=y,!Ye.__hasExternalTextures){const ge=Math.max(1,y.width>>K),Pe=Math.max(1,y.height>>K);Q===n.TEXTURE_3D||Q===n.TEXTURE_2D_ARRAY?t.texImage3D(Q,K,me,ge,Pe,y.depth,0,Ee,he,null):t.texImage2D(Q,K,me,ge,Pe,0,Ee,he,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),Xe(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Z,Q,ie.__webglTexture,0,Ge(y)):(Q===n.TEXTURE_2D||Q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Z,Q,ie.__webglTexture,K),t.bindFramebuffer(n.FRAMEBUFFER,null)}function te(T,y,F){if(n.bindRenderbuffer(n.RENDERBUFFER,T),y.depthBuffer){const Z=y.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,K=_(y.stencilBuffer,Q),Ee=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=Ge(y);Xe(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,he,K,y.width,y.height):F?n.renderbufferStorageMultisample(n.RENDERBUFFER,he,K,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,K,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ee,n.RENDERBUFFER,T)}else{const Z=y.textures;for(let Q=0;Q<Z.length;Q++){const K=Z[Q],Ee=s.convert(K.format,K.colorSpace),he=s.convert(K.type),me=E(K.internalFormat,Ee,he,K.colorSpace),Ye=Ge(y);F&&Xe(y)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ye,me,y.width,y.height):Xe(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ye,me,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,me,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ye(T,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=i.get(y.depthTexture);Z.__renderTarget=y,(!Z.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Y(y.depthTexture,0);const Q=Z.__webglTexture,K=Ge(y);if(y.depthTexture.format===Pi)Xe(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0);else if(y.depthTexture.format===Oi)Xe(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Ue(T){const y=i.get(T),F=T.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==T.depthTexture){const Z=T.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Z){const Q=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),y.__depthDisposeCallback=Q}y.__boundDepthTexture=Z}if(T.depthTexture&&!y.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");ye(y.__webglFramebuffer,T)}else if(F){y.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[Z]),y.__webglDepthbuffer[Z]===void 0)y.__webglDepthbuffer[Z]=n.createRenderbuffer(),te(y.__webglDepthbuffer[Z],T,!1);else{const Q=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=y.__webglDepthbuffer[Z];n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,K)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),te(y.__webglDepthbuffer,T,!1);else{const Z=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Q=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Q),n.framebufferRenderbuffer(n.FRAMEBUFFER,Z,n.RENDERBUFFER,Q)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function be(T,y,F){const Z=i.get(T);y!==void 0&&ne(Z.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),F!==void 0&&Ue(T)}function Qe(T){const y=T.texture,F=i.get(T),Z=i.get(y);T.addEventListener("dispose",A);const Q=T.textures,K=T.isWebGLCubeRenderTarget===!0,Ee=Q.length>1;if(Ee||(Z.__webglTexture===void 0&&(Z.__webglTexture=n.createTexture()),Z.__version=y.version,a.memory.textures++),K){F.__webglFramebuffer=[];for(let he=0;he<6;he++)if(y.mipmaps&&y.mipmaps.length>0){F.__webglFramebuffer[he]=[];for(let me=0;me<y.mipmaps.length;me++)F.__webglFramebuffer[he][me]=n.createFramebuffer()}else F.__webglFramebuffer[he]=n.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){F.__webglFramebuffer=[];for(let he=0;he<y.mipmaps.length;he++)F.__webglFramebuffer[he]=n.createFramebuffer()}else F.__webglFramebuffer=n.createFramebuffer();if(Ee)for(let he=0,me=Q.length;he<me;he++){const Ye=i.get(Q[he]);Ye.__webglTexture===void 0&&(Ye.__webglTexture=n.createTexture(),a.memory.textures++)}if(T.samples>0&&Xe(T)===!1){F.__webglMultisampledFramebuffer=n.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let he=0;he<Q.length;he++){const me=Q[he];F.__webglColorRenderbuffer[he]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,F.__webglColorRenderbuffer[he]);const Ye=s.convert(me.format,me.colorSpace),ie=s.convert(me.type),ge=E(me.internalFormat,Ye,ie,me.colorSpace,T.isXRRenderTarget===!0),Pe=Ge(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,Pe,ge,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,F.__webglColorRenderbuffer[he])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(F.__webglDepthRenderbuffer=n.createRenderbuffer(),te(F.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(K){t.bindTexture(n.TEXTURE_CUBE_MAP,Z.__webglTexture),Ne(n.TEXTURE_CUBE_MAP,y);for(let he=0;he<6;he++)if(y.mipmaps&&y.mipmaps.length>0)for(let me=0;me<y.mipmaps.length;me++)ne(F.__webglFramebuffer[he][me],T,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+he,me);else ne(F.__webglFramebuffer[he],T,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);m(y)&&d(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let he=0,me=Q.length;he<me;he++){const Ye=Q[he],ie=i.get(Ye);t.bindTexture(n.TEXTURE_2D,ie.__webglTexture),Ne(n.TEXTURE_2D,Ye),ne(F.__webglFramebuffer,T,Ye,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,0),m(Ye)&&d(n.TEXTURE_2D)}t.unbindTexture()}else{let he=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(he=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(he,Z.__webglTexture),Ne(he,y),y.mipmaps&&y.mipmaps.length>0)for(let me=0;me<y.mipmaps.length;me++)ne(F.__webglFramebuffer[me],T,y,n.COLOR_ATTACHMENT0,he,me);else ne(F.__webglFramebuffer,T,y,n.COLOR_ATTACHMENT0,he,0);m(y)&&d(he),t.unbindTexture()}T.depthBuffer&&Ue(T)}function ct(T){const y=T.textures;for(let F=0,Z=y.length;F<Z;F++){const Q=y[F];if(m(Q)){const K=M(T),Ee=i.get(Q).__webglTexture;t.bindTexture(K,Ee),d(K),t.unbindTexture()}}}const He=[],R=[];function bt(T){if(T.samples>0){if(Xe(T)===!1){const y=T.textures,F=T.width,Z=T.height;let Q=n.COLOR_BUFFER_BIT;const K=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ee=i.get(T),he=y.length>1;if(he)for(let me=0;me<y.length;me++)t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let me=0;me<y.length;me++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Q|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Q|=n.STENCIL_BUFFER_BIT)),he){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[me]);const Ye=i.get(y[me]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ye,0)}n.blitFramebuffer(0,0,F,Z,0,0,F,Z,Q,n.NEAREST),l===!0&&(He.length=0,R.length=0,He.push(n.COLOR_ATTACHMENT0+me),T.depthBuffer&&T.resolveDepthBuffer===!1&&(He.push(K),R.push(K),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,R)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,He))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),he)for(let me=0;me<y.length;me++){t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[me]);const Ye=i.get(y[me]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.TEXTURE_2D,Ye,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const y=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Ge(T){return Math.min(r.maxSamples,T.samples)}function Xe(T){const y=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function we(T){const y=a.render.frame;h.get(T)!==y&&(h.set(T,y),T.update())}function ht(T,y){const F=T.colorSpace,Z=T.format,Q=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||F!==Bi&&F!==Vn&&(je.getTransfer(F)===st?(Z!==Ft||Q!==jt)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),y}function Te(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=z,this.setTexture2D=Y,this.setTexture2DArray=V,this.setTexture3D=J,this.setTextureCube=H,this.rebindTextures=be,this.setupRenderTarget=Qe,this.updateRenderTargetMipmap=ct,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=Ue,this.setupFrameBufferTexture=ne,this.useMultisampledRTT=Xe}function ig(n,e){function t(i,r=Vn){let s;const a=je.getTransfer(r);if(i===jt)return n.UNSIGNED_BYTE;if(i===To)return n.UNSIGNED_SHORT_4_4_4_4;if(i===wo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===mc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===fc)return n.BYTE;if(i===pc)return n.SHORT;if(i===mr)return n.UNSIGNED_SHORT;if(i===bo)return n.INT;if(i===oi)return n.UNSIGNED_INT;if(i===Ln)return n.FLOAT;if(i===li)return n.HALF_FLOAT;if(i===gc)return n.ALPHA;if(i===vc)return n.RGB;if(i===Ft)return n.RGBA;if(i===_c)return n.LUMINANCE;if(i===yc)return n.LUMINANCE_ALPHA;if(i===Pi)return n.DEPTH_COMPONENT;if(i===Oi)return n.DEPTH_STENCIL;if(i===xc)return n.RED;if(i===Ao)return n.RED_INTEGER;if(i===Sc)return n.RG;if(i===Co)return n.RG_INTEGER;if(i===Ro)return n.RGBA_INTEGER;if(i===as||i===os||i===ls||i===cs)if(a===st)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===as)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===os)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ls)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===cs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===as)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===os)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ls)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===cs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Na||i===Fa||i===Oa||i===Ba)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Na)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Fa)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Oa)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ba)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ka||i===za||i===Ha)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ka||i===za)return a===st?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Ha)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ga||i===Va||i===Wa||i===Xa||i===qa||i===Ya||i===Ka||i===$a||i===Za||i===ja||i===Ja||i===Qa||i===eo||i===to)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Ga)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Va)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Wa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Xa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ya)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ka)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===$a)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Za)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ja)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ja)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Qa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===eo)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===to)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===hs||i===no||i===io)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===hs)return a===st?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===no)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===io)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Mc||i===ro||i===so||i===ao)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===hs)return s.COMPRESSED_RED_RGTC1_EXT;if(i===ro)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===so)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ao)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fi?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const rg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ag{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){const r=new Bt,s=e.properties.get(r);s.__webglTexture=t.texture,(t.depthNear!==i.depthNear||t.depthFar!==i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new wt({vertexShader:rg,fragmentShader:sg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nt(new Nn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class og extends Gi{constructor(e,t){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,p=null,g=null;const v=new ag,m=t.getContextAttributes();let d=null,M=null;const E=[],_=[],P=new se;let w=null;const A=new $t;A.viewport=new gt;const L=new $t;L.viewport=new gt;const b=[A,L],S=new wd;let C=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let re=E[X];return re===void 0&&(re=new ra,E[X]=re),re.getTargetRaySpace()},this.getControllerGrip=function(X){let re=E[X];return re===void 0&&(re=new ra,E[X]=re),re.getGripSpace()},this.getHand=function(X){let re=E[X];return re===void 0&&(re=new ra,E[X]=re),re.getHandSpace()};function O(X){const re=_.indexOf(X.inputSource);if(re===-1)return;const ne=E[re];ne!==void 0&&(ne.update(X.inputSource,X.frame,c||a),ne.dispatchEvent({type:X.type,data:X.inputSource}))}function W(){r.removeEventListener("select",O),r.removeEventListener("selectstart",O),r.removeEventListener("selectend",O),r.removeEventListener("squeeze",O),r.removeEventListener("squeezestart",O),r.removeEventListener("squeezeend",O),r.removeEventListener("end",W),r.removeEventListener("inputsourceschange",Y);for(let X=0;X<E.length;X++){const re=_[X];re!==null&&(_[X]=null,E[X].disconnect(re))}C=null,z=null,v.reset(),e.setRenderTarget(d),p=null,f=null,u=null,r=null,M=null,We.stop(),i.isPresenting=!1,e.setPixelRatio(w),e.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){s=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(X){if(r=X,r!==null){if(d=e.getRenderTarget(),r.addEventListener("select",O),r.addEventListener("selectstart",O),r.addEventListener("selectend",O),r.addEventListener("squeeze",O),r.addEventListener("squeezestart",O),r.addEventListener("squeezeend",O),r.addEventListener("end",W),r.addEventListener("inputsourceschange",Y),m.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(P),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ne=null,te=null,ye=null;m.depth&&(ye=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ne=m.stencil?Oi:Pi,te=m.stencil?Fi:oi);const Ue={colorFormat:t.RGBA8,depthFormat:ye,scaleFactor:s};u=new XRWebGLBinding(r,t),f=u.createProjectionLayer(Ue),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new Jt(f.textureWidth,f.textureHeight,{format:Ft,type:jt,depthTexture:new Fc(f.textureWidth,f.textureHeight,te,void 0,void 0,void 0,void 0,void 0,void 0,ne),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{const ne={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,t,ne),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Jt(p.framebufferWidth,p.framebufferHeight,{format:Ft,type:jt,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),We.setContext(r),We.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Y(X){for(let re=0;re<X.removed.length;re++){const ne=X.removed[re],te=_.indexOf(ne);te>=0&&(_[te]=null,E[te].disconnect(ne))}for(let re=0;re<X.added.length;re++){const ne=X.added[re];let te=_.indexOf(ne);if(te===-1){for(let Ue=0;Ue<E.length;Ue++)if(Ue>=_.length){_.push(ne),te=Ue;break}else if(_[Ue]===null){_[Ue]=ne,te=Ue;break}if(te===-1)break}const ye=E[te];ye&&ye.connect(ne)}}const V=new I,J=new I;function H(X,re,ne){V.setFromMatrixPosition(re.matrixWorld),J.setFromMatrixPosition(ne.matrixWorld);const te=V.distanceTo(J),ye=re.projectionMatrix.elements,Ue=ne.projectionMatrix.elements,be=ye[14]/(ye[10]-1),Qe=ye[14]/(ye[10]+1),ct=(ye[9]+1)/ye[5],He=(ye[9]-1)/ye[5],R=(ye[8]-1)/ye[0],bt=(Ue[8]+1)/Ue[0],Ge=be*R,Xe=be*bt,we=te/(-R+bt),ht=we*-R;if(re.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(ht),X.translateZ(we),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),ye[10]===-1)X.projectionMatrix.copy(re.projectionMatrix),X.projectionMatrixInverse.copy(re.projectionMatrixInverse);else{const Te=be+we,T=Qe+we,y=Ge-ht,F=Xe+(te-ht),Z=ct*Qe/T*Te,Q=He*Qe/T*Te;X.projectionMatrix.makePerspective(y,F,Z,Q,Te,T),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ae(X,re){re===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(re.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(r===null)return;let re=X.near,ne=X.far;v.texture!==null&&(v.depthNear>0&&(re=v.depthNear),v.depthFar>0&&(ne=v.depthFar)),S.near=L.near=A.near=re,S.far=L.far=A.far=ne,(C!==S.near||z!==S.far)&&(r.updateRenderState({depthNear:S.near,depthFar:S.far}),C=S.near,z=S.far),A.layers.mask=X.layers.mask|2,L.layers.mask=X.layers.mask|4,S.layers.mask=A.layers.mask|L.layers.mask;const te=X.parent,ye=S.cameras;ae(S,te);for(let Ue=0;Ue<ye.length;Ue++)ae(ye[Ue],te);ye.length===2?H(S,A,L):S.projectionMatrix.copy(A.projectionMatrix),fe(X,S,te)};function fe(X,re,ne){ne===null?X.matrix.copy(re.matrixWorld):(X.matrix.copy(ne.matrixWorld),X.matrix.invert(),X.matrix.multiply(re.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(re.projectionMatrix),X.projectionMatrixInverse.copy(re.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=oo*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(S)};let xe=null;function Ne(X,re){if(h=re.getViewerPose(c||a),g=re,h!==null){const ne=h.views;p!==null&&(e.setRenderTargetFramebuffer(M,p.framebuffer),e.setRenderTarget(M));let te=!1;ne.length!==S.cameras.length&&(S.cameras.length=0,te=!0);for(let be=0;be<ne.length;be++){const Qe=ne[be];let ct=null;if(p!==null)ct=p.getViewport(Qe);else{const R=u.getViewSubImage(f,Qe);ct=R.viewport,be===0&&(e.setRenderTargetTextures(M,R.colorTexture,f.ignoreDepthValues?void 0:R.depthStencilTexture),e.setRenderTarget(M))}let He=b[be];He===void 0&&(He=new $t,He.layers.enable(be),He.viewport=new gt,b[be]=He),He.matrix.fromArray(Qe.transform.matrix),He.matrix.decompose(He.position,He.quaternion,He.scale),He.projectionMatrix.fromArray(Qe.projectionMatrix),He.projectionMatrixInverse.copy(He.projectionMatrix).invert(),He.viewport.set(ct.x,ct.y,ct.width,ct.height),be===0&&(S.matrix.copy(He.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),te===!0&&S.cameras.push(He)}const ye=r.enabledFeatures;if(ye&&ye.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&u){const be=u.getDepthInformation(ne[0]);be&&be.isValid&&be.texture&&v.init(e,be,r.renderState)}}for(let ne=0;ne<E.length;ne++){const te=_[ne],ye=E[ne];te!==null&&ye!==void 0&&ye.update(te,re,c||a)}xe&&xe(X,re),re.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:re}),g=null}const We=new qc;We.setAnimationLoop(Ne),this.setAnimationLoop=function(X){xe=X},this.dispose=function(){}}}const ei=new gn,lg=new dt;function cg(n,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,Ic(n)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function r(m,d,M,E,_){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(m,d):d.isMeshToonMaterial?(s(m,d),u(m,d)):d.isMeshPhongMaterial?(s(m,d),h(m,d)):d.isMeshStandardMaterial?(s(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,_)):d.isMeshMatcapMaterial?(s(m,d),g(m,d)):d.isMeshDepthMaterial?s(m,d):d.isMeshDistanceMaterial?(s(m,d),v(m,d)):d.isMeshNormalMaterial?s(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,M,E):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Ot&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Ot&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const M=e.get(d),E=M.envMap,_=M.envMapRotation;E&&(m.envMap.value=E,ei.copy(_),ei.x*=-1,ei.y*=-1,ei.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ei.y*=-1,ei.z*=-1),m.envMapRotation.value.setFromMatrix4(lg.makeRotationFromEuler(ei)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,M,E){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*M,m.scale.value=E*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,M){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Ot&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function v(m,d){const M=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function hg(n,e,t,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,E){const _=E.program;i.uniformBlockBinding(M,_)}function c(M,E){let _=r[M.id];_===void 0&&(g(M),_=h(M),r[M.id]=_,M.addEventListener("dispose",m));const P=E.program;i.updateUBOMapping(M,P);const w=e.render.frame;s[M.id]!==w&&(f(M),s[M.id]=w)}function h(M){const E=u();M.__bindingPointIndex=E;const _=n.createBuffer(),P=M.__size,w=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,_),n.bufferData(n.UNIFORM_BUFFER,P,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,_),_}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){const E=r[M.id],_=M.uniforms,P=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let w=0,A=_.length;w<A;w++){const L=Array.isArray(_[w])?_[w]:[_[w]];for(let b=0,S=L.length;b<S;b++){const C=L[b];if(p(C,w,b,P)===!0){const z=C.__offset,O=Array.isArray(C.value)?C.value:[C.value];let W=0;for(let Y=0;Y<O.length;Y++){const V=O[Y],J=v(V);typeof V=="number"||typeof V=="boolean"?(C.__data[0]=V,n.bufferSubData(n.UNIFORM_BUFFER,z+W,C.__data)):V.isMatrix3?(C.__data[0]=V.elements[0],C.__data[1]=V.elements[1],C.__data[2]=V.elements[2],C.__data[3]=0,C.__data[4]=V.elements[3],C.__data[5]=V.elements[4],C.__data[6]=V.elements[5],C.__data[7]=0,C.__data[8]=V.elements[6],C.__data[9]=V.elements[7],C.__data[10]=V.elements[8],C.__data[11]=0):(V.toArray(C.__data,W),W+=J.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(M,E,_,P){const w=M.value,A=E+"_"+_;if(P[A]===void 0)return typeof w=="number"||typeof w=="boolean"?P[A]=w:P[A]=w.clone(),!0;{const L=P[A];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return P[A]=w,!0}else if(L.equals(w)===!1)return L.copy(w),!0}return!1}function g(M){const E=M.uniforms;let _=0;const P=16;for(let A=0,L=E.length;A<L;A++){const b=Array.isArray(E[A])?E[A]:[E[A]];for(let S=0,C=b.length;S<C;S++){const z=b[S],O=Array.isArray(z.value)?z.value:[z.value];for(let W=0,Y=O.length;W<Y;W++){const V=O[W],J=v(V),H=_%P,ae=H%J.boundary,fe=H+ae;_+=ae,fe!==0&&P-fe<J.storage&&(_+=P-fe),z.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=_,_+=J.storage}}}const w=_%P;return w>0&&(_+=P-w),M.__size=_,M.__cache={},this}function v(M){const E={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(E.boundary=4,E.storage=4):M.isVector2?(E.boundary=8,E.storage=8):M.isVector3||M.isColor?(E.boundary=16,E.storage=12):M.isVector4?(E.boundary=16,E.storage=16):M.isMatrix3?(E.boundary=48,E.storage=48):M.isMatrix4?(E.boundary=64,E.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),E}function m(M){const E=M.target;E.removeEventListener("dispose",m);const _=a.indexOf(E.__bindingPointIndex);a.splice(_,1),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function d(){for(const M in r)n.deleteBuffer(r[M]);a=[],r={},s={}}return{bind:l,update:c,dispose:d}}class ug{constructor(e={}){const{canvas:t=mu(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,d=null;const M=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=It,this.toneMapping=Dn,this.toneMappingExposure=1;const _=this;let P=!1,w=0,A=0,L=null,b=-1,S=null;const C=new gt,z=new gt;let O=null;const W=new Me(0);let Y=0,V=t.width,J=t.height,H=1,ae=null,fe=null;const xe=new gt(0,0,V,J),Ne=new gt(0,0,V,J);let We=!1;const X=new Do;let re=!1,ne=!1;this.transmissionResolutionScale=1;const te=new dt,ye=new dt,Ue=new I,be=new gt,Qe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ct=!1;function He(){return L===null?H:1}let R=i;function bt(x,U){return t.getContext(x,U)}try{const x={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Eo}`),t.addEventListener("webglcontextlost",j,!1),t.addEventListener("webglcontextrestored",de,!1),t.addEventListener("webglcontextcreationerror",ue,!1),R===null){const U="webgl2";if(R=bt(U,x),R===null)throw bt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}let Ge,Xe,we,ht,Te,T,y,F,Z,Q,K,Ee,he,me,Ye,ie,ge,Pe,Le,ve,qe,Be,ot,D;function le(){Ge=new Sm(R),Ge.init(),Be=new ig(R,Ge),Xe=new pm(R,Ge,e,Be),we=new tg(R,Ge),Xe.reverseDepthBuffer&&f&&we.buffers.depth.setReversed(!0),ht=new bm(R),Te=new G0,T=new ng(R,Ge,we,Te,Xe,Be,ht),y=new gm(_),F=new xm(_),Z=new Rd(R),ot=new dm(R,Z),Q=new Mm(R,Z,ht,ot),K=new wm(R,Q,Z,ht),Le=new Tm(R,Xe,T),ie=new mm(Te),Ee=new H0(_,y,F,Ge,Xe,ot,ie),he=new cg(_,Te),me=new W0,Ye=new Z0(Ge),Pe=new um(_,y,F,we,K,p,l),ge=new Q0(_,K,Xe),D=new hg(R,ht,Xe,we),ve=new fm(R,Ge,ht),qe=new Em(R,Ge,ht),ht.programs=Ee.programs,_.capabilities=Xe,_.extensions=Ge,_.properties=Te,_.renderLists=me,_.shadowMap=ge,_.state=we,_.info=ht}le();const G=new og(_,R);this.xr=G,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){const x=Ge.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=Ge.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(x){x!==void 0&&(H=x,this.setSize(V,J,!1))},this.getSize=function(x){return x.set(V,J)},this.setSize=function(x,U,B=!0){if(G.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=x,J=U,t.width=Math.floor(x*H),t.height=Math.floor(U*H),B===!0&&(t.style.width=x+"px",t.style.height=U+"px"),this.setViewport(0,0,x,U)},this.getDrawingBufferSize=function(x){return x.set(V*H,J*H).floor()},this.setDrawingBufferSize=function(x,U,B){V=x,J=U,H=B,t.width=Math.floor(x*B),t.height=Math.floor(U*B),this.setViewport(0,0,x,U)},this.getCurrentViewport=function(x){return x.copy(C)},this.getViewport=function(x){return x.copy(xe)},this.setViewport=function(x,U,B,k){x.isVector4?xe.set(x.x,x.y,x.z,x.w):xe.set(x,U,B,k),we.viewport(C.copy(xe).multiplyScalar(H).round())},this.getScissor=function(x){return x.copy(Ne)},this.setScissor=function(x,U,B,k){x.isVector4?Ne.set(x.x,x.y,x.z,x.w):Ne.set(x,U,B,k),we.scissor(z.copy(Ne).multiplyScalar(H).round())},this.getScissorTest=function(){return We},this.setScissorTest=function(x){we.setScissorTest(We=x)},this.setOpaqueSort=function(x){ae=x},this.setTransparentSort=function(x){fe=x},this.getClearColor=function(x){return x.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(x=!0,U=!0,B=!0){let k=0;if(x){let N=!1;if(L!==null){const ee=L.texture.format;N=ee===Ro||ee===Co||ee===Ao}if(N){const ee=L.texture.type,ce=ee===jt||ee===oi||ee===mr||ee===Fi||ee===To||ee===wo,pe=Pe.getClearColor(),_e=Pe.getClearAlpha(),Ie=pe.r,De=pe.g,Ae=pe.b;ce?(g[0]=Ie,g[1]=De,g[2]=Ae,g[3]=_e,R.clearBufferuiv(R.COLOR,0,g)):(v[0]=Ie,v[1]=De,v[2]=Ae,v[3]=_e,R.clearBufferiv(R.COLOR,0,v))}else k|=R.COLOR_BUFFER_BIT}U&&(k|=R.DEPTH_BUFFER_BIT),B&&(k|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",j,!1),t.removeEventListener("webglcontextrestored",de,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),Pe.dispose(),me.dispose(),Ye.dispose(),Te.dispose(),y.dispose(),F.dispose(),K.dispose(),ot.dispose(),D.dispose(),Ee.dispose(),G.dispose(),G.removeEventListener("sessionstart",Xo),G.removeEventListener("sessionend",qo),Yn.stop()};function j(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function de(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const x=ht.autoReset,U=ge.enabled,B=ge.autoUpdate,k=ge.needsUpdate,N=ge.type;le(),ht.autoReset=x,ge.enabled=U,ge.autoUpdate=B,ge.needsUpdate=k,ge.type=N}function ue(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Fe(x){const U=x.target;U.removeEventListener("dispose",Fe),pt(U)}function pt(x){Rt(x),Te.remove(x)}function Rt(x){const U=Te.get(x).programs;U!==void 0&&(U.forEach(function(B){Ee.releaseProgram(B)}),x.isShaderMaterial&&Ee.releaseShaderCache(x))}this.renderBufferDirect=function(x,U,B,k,N,ee){U===null&&(U=Qe);const ce=N.isMesh&&N.matrixWorld.determinant()<0,pe=Sh(x,U,B,k,N);we.setMaterial(k,ce);let _e=B.index,Ie=1;if(k.wireframe===!0){if(_e=Q.getWireframeAttribute(B),_e===void 0)return;Ie=2}const De=B.drawRange,Ae=B.attributes.position;let Ke=De.start*Ie,et=(De.start+De.count)*Ie;ee!==null&&(Ke=Math.max(Ke,ee.start*Ie),et=Math.min(et,(ee.start+ee.count)*Ie)),_e!==null?(Ke=Math.max(Ke,0),et=Math.min(et,_e.count)):Ae!=null&&(Ke=Math.max(Ke,0),et=Math.min(et,Ae.count));const _t=et-Ke;if(_t<0||_t===1/0)return;ot.setup(N,k,pe,B,_e);let mt,Ze=ve;if(_e!==null&&(mt=Z.get(_e),Ze=qe,Ze.setIndex(mt)),N.isMesh)k.wireframe===!0?(we.setLineWidth(k.wireframeLinewidth*He()),Ze.setMode(R.LINES)):Ze.setMode(R.TRIANGLES);else if(N.isLine){let Ce=k.linewidth;Ce===void 0&&(Ce=1),we.setLineWidth(Ce*He()),N.isLineSegments?Ze.setMode(R.LINES):N.isLineLoop?Ze.setMode(R.LINE_LOOP):Ze.setMode(R.LINE_STRIP)}else N.isPoints?Ze.setMode(R.POINTS):N.isSprite&&Ze.setMode(R.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)ti("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ze.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Ge.get("WEBGL_multi_draw"))Ze.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Ce=N._multiDrawStarts,Ct=N._multiDrawCounts,tt=N._multiDrawCount,en=_e?Z.get(_e).bytesPerElement:1,hi=Te.get(k).currentProgram.getUniforms();for(let Vt=0;Vt<tt;Vt++)hi.setValue(R,"_gl_DrawID",Vt),Ze.render(Ce[Vt]/en,Ct[Vt])}else if(N.isInstancedMesh)Ze.renderInstances(Ke,_t,N.count);else if(B.isInstancedBufferGeometry){const Ce=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,Ct=Math.min(B.instanceCount,Ce);Ze.renderInstances(Ke,_t,Ct)}else Ze.render(Ke,_t)};function rt(x,U,B){x.transparent===!0&&x.side===dn&&x.forceSinglePass===!1?(x.side=Ot,x.needsUpdate=!0,Ir(x,U,B),x.side=qn,x.needsUpdate=!0,Ir(x,U,B),x.side=dn):Ir(x,U,B)}this.compile=function(x,U,B=null){B===null&&(B=x),d=Ye.get(B),d.init(U),E.push(d),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),x!==B&&x.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(d.pushLight(N),N.castShadow&&d.pushShadow(N))}),d.setupLights();const k=new Set;return x.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const ee=N.material;if(ee)if(Array.isArray(ee))for(let ce=0;ce<ee.length;ce++){const pe=ee[ce];rt(pe,B,N),k.add(pe)}else rt(ee,B,N),k.add(ee)}),d=E.pop(),k},this.compileAsync=function(x,U,B=null){const k=this.compile(x,U,B);return new Promise(N=>{function ee(){if(k.forEach(function(ce){Te.get(ce).currentProgram.isReady()&&k.delete(ce)}),k.size===0){N(x);return}setTimeout(ee,10)}Ge.get("KHR_parallel_shader_compile")!==null?ee():setTimeout(ee,10)})};let Qt=null;function _n(x){Qt&&Qt(x)}function Xo(){Yn.stop()}function qo(){Yn.start()}const Yn=new qc;Yn.setAnimationLoop(_n),typeof self<"u"&&Yn.setContext(self),this.setAnimationLoop=function(x){Qt=x,G.setAnimationLoop(x),x===null?Yn.stop():Yn.start()},G.addEventListener("sessionstart",Xo),G.addEventListener("sessionend",qo),this.render=function(x,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),G.enabled===!0&&G.isPresenting===!0&&(G.cameraAutoUpdate===!0&&G.updateCamera(U),U=G.getCamera()),x.isScene===!0&&x.onBeforeRender(_,x,U,L),d=Ye.get(x,E.length),d.init(U),E.push(d),ye.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),X.setFromProjectionMatrix(ye),ne=this.localClippingEnabled,re=ie.init(this.clippingPlanes,ne),m=me.get(x,M.length),m.init(),M.push(m),G.enabled===!0&&G.isPresenting===!0){const ee=_.xr.getDepthSensingMesh();ee!==null&&Us(ee,U,-1/0,_.sortObjects)}Us(x,U,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(ae,fe),ct=G.enabled===!1||G.isPresenting===!1||G.hasDepthSensing()===!1,ct&&Pe.addToRenderList(m,x),this.info.render.frame++,re===!0&&ie.beginShadows();const B=d.state.shadowsArray;ge.render(B,x,U),re===!0&&ie.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=m.opaque,N=m.transmissive;if(d.setupLights(),U.isArrayCamera){const ee=U.cameras;if(N.length>0)for(let ce=0,pe=ee.length;ce<pe;ce++){const _e=ee[ce];Ko(k,N,x,_e)}ct&&Pe.render(x);for(let ce=0,pe=ee.length;ce<pe;ce++){const _e=ee[ce];Yo(m,x,_e,_e.viewport)}}else N.length>0&&Ko(k,N,x,U),ct&&Pe.render(x),Yo(m,x,U);L!==null&&A===0&&(T.updateMultisampleRenderTarget(L),T.updateRenderTargetMipmap(L)),x.isScene===!0&&x.onAfterRender(_,x,U),ot.resetDefaultState(),b=-1,S=null,E.pop(),E.length>0?(d=E[E.length-1],re===!0&&ie.setGlobalState(_.clippingPlanes,d.state.camera)):d=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function Us(x,U,B,k){if(x.visible===!1)return;if(x.layers.test(U.layers)){if(x.isGroup)B=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(U);else if(x.isLight)d.pushLight(x),x.castShadow&&d.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||X.intersectsSprite(x)){k&&be.setFromMatrixPosition(x.matrixWorld).applyMatrix4(ye);const ce=K.update(x),pe=x.material;pe.visible&&m.push(x,ce,pe,B,be.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||X.intersectsObject(x))){const ce=K.update(x),pe=x.material;if(k&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),be.copy(x.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),be.copy(ce.boundingSphere.center)),be.applyMatrix4(x.matrixWorld).applyMatrix4(ye)),Array.isArray(pe)){const _e=ce.groups;for(let Ie=0,De=_e.length;Ie<De;Ie++){const Ae=_e[Ie],Ke=pe[Ae.materialIndex];Ke&&Ke.visible&&m.push(x,ce,Ke,B,be.z,Ae)}}else pe.visible&&m.push(x,ce,pe,B,be.z,null)}}const ee=x.children;for(let ce=0,pe=ee.length;ce<pe;ce++)Us(ee[ce],U,B,k)}function Yo(x,U,B,k){const N=x.opaque,ee=x.transmissive,ce=x.transparent;d.setupLightsView(B),re===!0&&ie.setGlobalState(_.clippingPlanes,B),k&&we.viewport(C.copy(k)),N.length>0&&Lr(N,U,B),ee.length>0&&Lr(ee,U,B),ce.length>0&&Lr(ce,U,B),we.buffers.depth.setTest(!0),we.buffers.depth.setMask(!0),we.buffers.color.setMask(!0),we.setPolygonOffset(!1)}function Ko(x,U,B,k){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[k.id]===void 0&&(d.state.transmissionRenderTarget[k.id]=new Jt(1,1,{generateMipmaps:!0,type:Ge.has("EXT_color_buffer_half_float")||Ge.has("EXT_color_buffer_float")?li:jt,minFilter:Pn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:je.workingColorSpace}));const ee=d.state.transmissionRenderTarget[k.id],ce=k.viewport||C;ee.setSize(ce.z*_.transmissionResolutionScale,ce.w*_.transmissionResolutionScale);const pe=_.getRenderTarget();_.setRenderTarget(ee),_.getClearColor(W),Y=_.getClearAlpha(),Y<1&&_.setClearColor(16777215,.5),_.clear(),ct&&Pe.render(B);const _e=_.toneMapping;_.toneMapping=Dn;const Ie=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),d.setupLightsView(k),re===!0&&ie.setGlobalState(_.clippingPlanes,k),Lr(x,B,k),T.updateMultisampleRenderTarget(ee),T.updateRenderTargetMipmap(ee),Ge.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let Ae=0,Ke=U.length;Ae<Ke;Ae++){const et=U[Ae],_t=et.object,mt=et.geometry,Ze=et.material,Ce=et.group;if(Ze.side===dn&&_t.layers.test(k.layers)){const Ct=Ze.side;Ze.side=Ot,Ze.needsUpdate=!0,$o(_t,B,k,mt,Ze,Ce),Ze.side=Ct,Ze.needsUpdate=!0,De=!0}}De===!0&&(T.updateMultisampleRenderTarget(ee),T.updateRenderTargetMipmap(ee))}_.setRenderTarget(pe),_.setClearColor(W,Y),Ie!==void 0&&(k.viewport=Ie),_.toneMapping=_e}function Lr(x,U,B){const k=U.isScene===!0?U.overrideMaterial:null;for(let N=0,ee=x.length;N<ee;N++){const ce=x[N],pe=ce.object,_e=ce.geometry,Ie=k===null?ce.material:k,De=ce.group;pe.layers.test(B.layers)&&$o(pe,U,B,_e,Ie,De)}}function $o(x,U,B,k,N,ee){x.onBeforeRender(_,U,B,k,N,ee),x.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),N.onBeforeRender(_,U,B,k,x,ee),N.transparent===!0&&N.side===dn&&N.forceSinglePass===!1?(N.side=Ot,N.needsUpdate=!0,_.renderBufferDirect(B,U,k,N,x,ee),N.side=qn,N.needsUpdate=!0,_.renderBufferDirect(B,U,k,N,x,ee),N.side=dn):_.renderBufferDirect(B,U,k,N,x,ee),x.onAfterRender(_,U,B,k,N,ee)}function Ir(x,U,B){U.isScene!==!0&&(U=Qe);const k=Te.get(x),N=d.state.lights,ee=d.state.shadowsArray,ce=N.state.version,pe=Ee.getParameters(x,N.state,ee,U,B),_e=Ee.getProgramCacheKey(pe);let Ie=k.programs;k.environment=x.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(x.isMeshStandardMaterial?F:y).get(x.envMap||k.environment),k.envMapRotation=k.environment!==null&&x.envMap===null?U.environmentRotation:x.envMapRotation,Ie===void 0&&(x.addEventListener("dispose",Fe),Ie=new Map,k.programs=Ie);let De=Ie.get(_e);if(De!==void 0){if(k.currentProgram===De&&k.lightsStateVersion===ce)return jo(x,pe),De}else pe.uniforms=Ee.getUniforms(x),x.onBeforeCompile(pe,_),De=Ee.acquireProgram(pe,_e),Ie.set(_e,De),k.uniforms=pe.uniforms;const Ae=k.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Ae.clippingPlanes=ie.uniform),jo(x,pe),k.needsLights=Eh(x),k.lightsStateVersion=ce,k.needsLights&&(Ae.ambientLightColor.value=N.state.ambient,Ae.lightProbe.value=N.state.probe,Ae.directionalLights.value=N.state.directional,Ae.directionalLightShadows.value=N.state.directionalShadow,Ae.spotLights.value=N.state.spot,Ae.spotLightShadows.value=N.state.spotShadow,Ae.rectAreaLights.value=N.state.rectArea,Ae.ltc_1.value=N.state.rectAreaLTC1,Ae.ltc_2.value=N.state.rectAreaLTC2,Ae.pointLights.value=N.state.point,Ae.pointLightShadows.value=N.state.pointShadow,Ae.hemisphereLights.value=N.state.hemi,Ae.directionalShadowMap.value=N.state.directionalShadowMap,Ae.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ae.spotShadowMap.value=N.state.spotShadowMap,Ae.spotLightMatrix.value=N.state.spotLightMatrix,Ae.spotLightMap.value=N.state.spotLightMap,Ae.pointShadowMap.value=N.state.pointShadowMap,Ae.pointShadowMatrix.value=N.state.pointShadowMatrix),k.currentProgram=De,k.uniformsList=null,De}function Zo(x){if(x.uniformsList===null){const U=x.currentProgram.getUniforms();x.uniformsList=us.seqWithValue(U.seq,x.uniforms)}return x.uniformsList}function jo(x,U){const B=Te.get(x);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function Sh(x,U,B,k,N){U.isScene!==!0&&(U=Qe),T.resetTextureUnits();const ee=U.fog,ce=k.isMeshStandardMaterial?U.environment:null,pe=L===null?_.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:Bi,_e=(k.isMeshStandardMaterial?F:y).get(k.envMap||ce),Ie=k.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,De=!!B.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ae=!!B.morphAttributes.position,Ke=!!B.morphAttributes.normal,et=!!B.morphAttributes.color;let _t=Dn;k.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(_t=_.toneMapping);const mt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,Ze=mt!==void 0?mt.length:0,Ce=Te.get(k),Ct=d.state.lights;if(re===!0&&(ne===!0||x!==S)){const Dt=x===S&&k.id===b;ie.setState(k,x,Dt)}let tt=!1;k.version===Ce.__version?(Ce.needsLights&&Ce.lightsStateVersion!==Ct.state.version||Ce.outputColorSpace!==pe||N.isBatchedMesh&&Ce.batching===!1||!N.isBatchedMesh&&Ce.batching===!0||N.isBatchedMesh&&Ce.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Ce.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Ce.instancing===!1||!N.isInstancedMesh&&Ce.instancing===!0||N.isSkinnedMesh&&Ce.skinning===!1||!N.isSkinnedMesh&&Ce.skinning===!0||N.isInstancedMesh&&Ce.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Ce.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Ce.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Ce.instancingMorph===!1&&N.morphTexture!==null||Ce.envMap!==_e||k.fog===!0&&Ce.fog!==ee||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==ie.numPlanes||Ce.numIntersection!==ie.numIntersection)||Ce.vertexAlphas!==Ie||Ce.vertexTangents!==De||Ce.morphTargets!==Ae||Ce.morphNormals!==Ke||Ce.morphColors!==et||Ce.toneMapping!==_t||Ce.morphTargetsCount!==Ze)&&(tt=!0):(tt=!0,Ce.__version=k.version);let en=Ce.currentProgram;tt===!0&&(en=Ir(k,U,N));let hi=!1,Vt=!1,qi=!1;const ut=en.getUniforms(),qt=Ce.uniforms;if(we.useProgram(en.program)&&(hi=!0,Vt=!0,qi=!0),k.id!==b&&(b=k.id,Vt=!0),hi||S!==x){we.buffers.depth.getReversed()?(te.copy(x.projectionMatrix),vu(te),_u(te),ut.setValue(R,"projectionMatrix",te)):ut.setValue(R,"projectionMatrix",x.projectionMatrix),ut.setValue(R,"viewMatrix",x.matrixWorldInverse);const zt=ut.map.cameraPosition;zt!==void 0&&zt.setValue(R,Ue.setFromMatrixPosition(x.matrixWorld)),Xe.logarithmicDepthBuffer&&ut.setValue(R,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ut.setValue(R,"isOrthographic",x.isOrthographicCamera===!0),S!==x&&(S=x,Vt=!0,qi=!0)}if(N.isSkinnedMesh){ut.setOptional(R,N,"bindMatrix"),ut.setOptional(R,N,"bindMatrixInverse");const Dt=N.skeleton;Dt&&(Dt.boneTexture===null&&Dt.computeBoneTexture(),ut.setValue(R,"boneTexture",Dt.boneTexture,T))}N.isBatchedMesh&&(ut.setOptional(R,N,"batchingTexture"),ut.setValue(R,"batchingTexture",N._matricesTexture,T),ut.setOptional(R,N,"batchingIdTexture"),ut.setValue(R,"batchingIdTexture",N._indirectTexture,T),ut.setOptional(R,N,"batchingColorTexture"),N._colorsTexture!==null&&ut.setValue(R,"batchingColorTexture",N._colorsTexture,T));const Yt=B.morphAttributes;if((Yt.position!==void 0||Yt.normal!==void 0||Yt.color!==void 0)&&Le.update(N,B,en),(Vt||Ce.receiveShadow!==N.receiveShadow)&&(Ce.receiveShadow=N.receiveShadow,ut.setValue(R,"receiveShadow",N.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(qt.envMap.value=_e,qt.flipEnvMap.value=_e.isCubeTexture&&_e.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(qt.envMapIntensity.value=U.environmentIntensity),Vt&&(ut.setValue(R,"toneMappingExposure",_.toneMappingExposure),Ce.needsLights&&Mh(qt,qi),ee&&k.fog===!0&&he.refreshFogUniforms(qt,ee),he.refreshMaterialUniforms(qt,k,H,J,d.state.transmissionRenderTarget[x.id]),us.upload(R,Zo(Ce),qt,T)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(us.upload(R,Zo(Ce),qt,T),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ut.setValue(R,"center",N.center),ut.setValue(R,"modelViewMatrix",N.modelViewMatrix),ut.setValue(R,"normalMatrix",N.normalMatrix),ut.setValue(R,"modelMatrix",N.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const Dt=k.uniformsGroups;for(let zt=0,Ns=Dt.length;zt<Ns;zt++){const Kn=Dt[zt];D.update(Kn,en),D.bind(Kn,en)}}return en}function Mh(x,U){x.ambientLightColor.needsUpdate=U,x.lightProbe.needsUpdate=U,x.directionalLights.needsUpdate=U,x.directionalLightShadows.needsUpdate=U,x.pointLights.needsUpdate=U,x.pointLightShadows.needsUpdate=U,x.spotLights.needsUpdate=U,x.spotLightShadows.needsUpdate=U,x.rectAreaLights.needsUpdate=U,x.hemisphereLights.needsUpdate=U}function Eh(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(x,U,B){Te.get(x.texture).__webglTexture=U,Te.get(x.depthTexture).__webglTexture=B;const k=Te.get(x);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=B===void 0,k.__autoAllocateDepthBuffer||Ge.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(x,U){const B=Te.get(x);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0};const bh=R.createFramebuffer();this.setRenderTarget=function(x,U=0,B=0){L=x,w=U,A=B;let k=!0,N=null,ee=!1,ce=!1;if(x){const _e=Te.get(x);if(_e.__useDefaultFramebuffer!==void 0)we.bindFramebuffer(R.FRAMEBUFFER,null),k=!1;else if(_e.__webglFramebuffer===void 0)T.setupRenderTarget(x);else if(_e.__hasExternalTextures)T.rebindTextures(x,Te.get(x.texture).__webglTexture,Te.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const Ae=x.depthTexture;if(_e.__boundDepthTexture!==Ae){if(Ae!==null&&Te.has(Ae)&&(x.width!==Ae.image.width||x.height!==Ae.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(x)}}const Ie=x.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(ce=!0);const De=Te.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(De[U])?N=De[U][B]:N=De[U],ee=!0):x.samples>0&&T.useMultisampledRTT(x)===!1?N=Te.get(x).__webglMultisampledFramebuffer:Array.isArray(De)?N=De[B]:N=De,C.copy(x.viewport),z.copy(x.scissor),O=x.scissorTest}else C.copy(xe).multiplyScalar(H).floor(),z.copy(Ne).multiplyScalar(H).floor(),O=We;if(B!==0&&(N=bh),we.bindFramebuffer(R.FRAMEBUFFER,N)&&k&&we.drawBuffers(x,N),we.viewport(C),we.scissor(z),we.setScissorTest(O),ee){const _e=Te.get(x.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+U,_e.__webglTexture,B)}else if(ce){const _e=Te.get(x.texture),Ie=U;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,_e.__webglTexture,B,Ie)}else if(x!==null&&B!==0){const _e=Te.get(x.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,_e.__webglTexture,B)}b=-1},this.readRenderTargetPixels=function(x,U,B,k,N,ee,ce){if(!(x&&x.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pe=Te.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ce!==void 0&&(pe=pe[ce]),pe){we.bindFramebuffer(R.FRAMEBUFFER,pe);try{const _e=x.texture,Ie=_e.format,De=_e.type;if(!Xe.textureFormatReadable(Ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xe.textureTypeReadable(De)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=x.width-k&&B>=0&&B<=x.height-N&&R.readPixels(U,B,k,N,Be.convert(Ie),Be.convert(De),ee)}finally{const _e=L!==null?Te.get(L).__webglFramebuffer:null;we.bindFramebuffer(R.FRAMEBUFFER,_e)}}},this.readRenderTargetPixelsAsync=async function(x,U,B,k,N,ee,ce){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pe=Te.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ce!==void 0&&(pe=pe[ce]),pe){const _e=x.texture,Ie=_e.format,De=_e.type;if(!Xe.textureFormatReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xe.textureTypeReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=x.width-k&&B>=0&&B<=x.height-N){we.bindFramebuffer(R.FRAMEBUFFER,pe);const Ae=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Ae),R.bufferData(R.PIXEL_PACK_BUFFER,ee.byteLength,R.STREAM_READ),R.readPixels(U,B,k,N,Be.convert(Ie),Be.convert(De),0);const Ke=L!==null?Te.get(L).__webglFramebuffer:null;we.bindFramebuffer(R.FRAMEBUFFER,Ke);const et=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await gu(R,et,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Ae),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,ee),R.deleteBuffer(Ae),R.deleteSync(et),ee}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(x,U=null,B=0){x.isTexture!==!0&&(ti("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,x=arguments[1]);const k=Math.pow(2,-B),N=Math.floor(x.image.width*k),ee=Math.floor(x.image.height*k),ce=U!==null?U.x:0,pe=U!==null?U.y:0;T.setTexture2D(x,0),R.copyTexSubImage2D(R.TEXTURE_2D,B,0,0,ce,pe,N,ee),we.unbindTexture()};const Th=R.createFramebuffer(),wh=R.createFramebuffer();this.copyTextureToTexture=function(x,U,B=null,k=null,N=0,ee=null){x.isTexture!==!0&&(ti("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,x=arguments[1],U=arguments[2],ee=arguments[3]||0,B=null),ee===null&&(N!==0?(ti("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ee=N,N=0):ee=0);let ce,pe,_e,Ie,De,Ae,Ke,et,_t;const mt=x.isCompressedTexture?x.mipmaps[ee]:x.image;if(B!==null)ce=B.max.x-B.min.x,pe=B.max.y-B.min.y,_e=B.isBox3?B.max.z-B.min.z:1,Ie=B.min.x,De=B.min.y,Ae=B.isBox3?B.min.z:0;else{const Yt=Math.pow(2,-N);ce=Math.floor(mt.width*Yt),pe=Math.floor(mt.height*Yt),x.isDataArrayTexture?_e=mt.depth:x.isData3DTexture?_e=Math.floor(mt.depth*Yt):_e=1,Ie=0,De=0,Ae=0}k!==null?(Ke=k.x,et=k.y,_t=k.z):(Ke=0,et=0,_t=0);const Ze=Be.convert(U.format),Ce=Be.convert(U.type);let Ct;U.isData3DTexture?(T.setTexture3D(U,0),Ct=R.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(T.setTexture2DArray(U,0),Ct=R.TEXTURE_2D_ARRAY):(T.setTexture2D(U,0),Ct=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,U.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,U.unpackAlignment);const tt=R.getParameter(R.UNPACK_ROW_LENGTH),en=R.getParameter(R.UNPACK_IMAGE_HEIGHT),hi=R.getParameter(R.UNPACK_SKIP_PIXELS),Vt=R.getParameter(R.UNPACK_SKIP_ROWS),qi=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,mt.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,mt.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Ie),R.pixelStorei(R.UNPACK_SKIP_ROWS,De),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ae);const ut=x.isDataArrayTexture||x.isData3DTexture,qt=U.isDataArrayTexture||U.isData3DTexture;if(x.isDepthTexture){const Yt=Te.get(x),Dt=Te.get(U),zt=Te.get(Yt.__renderTarget),Ns=Te.get(Dt.__renderTarget);we.bindFramebuffer(R.READ_FRAMEBUFFER,zt.__webglFramebuffer),we.bindFramebuffer(R.DRAW_FRAMEBUFFER,Ns.__webglFramebuffer);for(let Kn=0;Kn<_e;Kn++)ut&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Te.get(x).__webglTexture,N,Ae+Kn),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Te.get(U).__webglTexture,ee,_t+Kn)),R.blitFramebuffer(Ie,De,ce,pe,Ke,et,ce,pe,R.DEPTH_BUFFER_BIT,R.NEAREST);we.bindFramebuffer(R.READ_FRAMEBUFFER,null),we.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(N!==0||x.isRenderTargetTexture||Te.has(x)){const Yt=Te.get(x),Dt=Te.get(U);we.bindFramebuffer(R.READ_FRAMEBUFFER,Th),we.bindFramebuffer(R.DRAW_FRAMEBUFFER,wh);for(let zt=0;zt<_e;zt++)ut?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Yt.__webglTexture,N,Ae+zt):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Yt.__webglTexture,N),qt?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Dt.__webglTexture,ee,_t+zt):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Dt.__webglTexture,ee),N!==0?R.blitFramebuffer(Ie,De,ce,pe,Ke,et,ce,pe,R.COLOR_BUFFER_BIT,R.NEAREST):qt?R.copyTexSubImage3D(Ct,ee,Ke,et,_t+zt,Ie,De,ce,pe):R.copyTexSubImage2D(Ct,ee,Ke,et,Ie,De,ce,pe);we.bindFramebuffer(R.READ_FRAMEBUFFER,null),we.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else qt?x.isDataTexture||x.isData3DTexture?R.texSubImage3D(Ct,ee,Ke,et,_t,ce,pe,_e,Ze,Ce,mt.data):U.isCompressedArrayTexture?R.compressedTexSubImage3D(Ct,ee,Ke,et,_t,ce,pe,_e,Ze,mt.data):R.texSubImage3D(Ct,ee,Ke,et,_t,ce,pe,_e,Ze,Ce,mt):x.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,ee,Ke,et,ce,pe,Ze,Ce,mt.data):x.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,ee,Ke,et,mt.width,mt.height,Ze,mt.data):R.texSubImage2D(R.TEXTURE_2D,ee,Ke,et,ce,pe,Ze,Ce,mt);R.pixelStorei(R.UNPACK_ROW_LENGTH,tt),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,en),R.pixelStorei(R.UNPACK_SKIP_PIXELS,hi),R.pixelStorei(R.UNPACK_SKIP_ROWS,Vt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,qi),ee===0&&U.generateMipmaps&&R.generateMipmap(Ct),we.unbindTexture()},this.copyTextureToTexture3D=function(x,U,B=null,k=null,N=0){return x.isTexture!==!0&&(ti("WebGLRenderer: copyTextureToTexture3D function signature has changed."),B=arguments[0]||null,k=arguments[1]||null,x=arguments[2],U=arguments[3],N=arguments[4]||0),ti('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(x,U,B,k,N)},this.initRenderTarget=function(x){Te.get(x).__webglFramebuffer===void 0&&T.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?T.setTextureCube(x,0):x.isData3DTexture?T.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?T.setTexture2DArray(x,0):T.setTexture2D(x,0),we.unbindTexture()},this.resetState=function(){w=0,A=0,L=null,we.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}}class dg{constructor(){$(this,"ctx",null);$(this,"enabled",!0)}ensureContext(){if(!this.enabled)return null;if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;this.ctx=new e}return this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}tick(){const e=this.ensureContext();if(!e)return;const t=e.currentTime,i=e.createOscillator(),r=e.createGain(),s=e.createBiquadFilter(),a=.96+Math.random()*.08;i.type="triangle",i.frequency.setValueAtTime(3400*a,t),i.frequency.exponentialRampToValueAtTime(1150*a,t+.007),s.type="bandpass",s.frequency.value=2600*a,s.Q.value=2.4,r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.11,t+.0012),r.gain.exponentialRampToValueAtTime(1e-4,t+.009),i.connect(s),s.connect(r),r.connect(e.destination),i.start(t),i.stop(t+.012)}buttonPress(){const e=this.ensureContext();if(!e)return;const t=e.currentTime,i=e.createOscillator(),r=e.createGain();i.type="sine",i.frequency.setValueAtTime(520,t),i.frequency.exponentialRampToValueAtTime(140,t+.016),r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.16,t+.0018),r.gain.exponentialRampToValueAtTime(1e-4,t+.02),i.connect(r),r.connect(e.destination),i.start(t),i.stop(t+.024),this.tick()}}const fg=[{id:"jw-release",title:"Release",artist:"Josh Woodward",album:"Addressed to the Stars",genre:"Indie Rock · Vocal",duration:231,bpm:118,artKey:"day-and-age",audioUrl:"./audio/release.mp3",synthPreset:"day-and-age",lyrics:[{time:0,text:"♪  Intro  ♪"},{time:11.3,text:"Everything, everything, everything I touch will break"},{time:20.5,text:"And everyday, everyday, everyday you give and I take"},{time:28,text:"I'm living the best that I can"},{time:32,text:"But fate never followed my plans"},{time:36.8,text:"I'm holding you back, so I want you to pack up and grow"},{time:44,text:"♪  Instrumental Break  ♪"},{time:68.3,text:"Everything, everything, everything you've done is great"},{time:77.5,text:"But your back has been feeling exhausted from all of the weight"},{time:86.8,text:"I'll carry this burden myself"},{time:90.8,text:"Just put me up high on the shelf"},{time:95.4,text:"Think of me fondly, but please move beyond me and go"},{time:102,text:"♪  ·  ·  ·  ♪"},{time:122.4,text:"There's so much that you want to do"},{time:126.5,text:"The world is just waiting for you"},{time:131,text:"But I'm holding you down"},{time:133.8,text:"From the dreams that you found"},{time:136,text:"In a life that you left when we met"},{time:140.3,text:"So please just escape"},{time:144.3,text:"Before my resolve goes away"},{time:148.3,text:"And I ask you to stay"},{time:152.5,text:"♪  Instrumental Outro  ♪"},{time:204,text:"Whoa-oh, oh-oh, oh-oh..."}]},{id:"sf-come-inside",title:"Come Inside",artist:"Madam Snowflake",album:"Cold Ears · Dream Pop",genre:"Dream Pop · Vocal",duration:236,bpm:108,artKey:"come-inside",audioUrl:"./audio/come-inside.mp3",synthPreset:"midnight-drive",lyrics:[{time:0,text:"♪  Intro  ♪"},{time:13.2,text:"Come inside"},{time:15.2,text:"Come inside"},{time:17.4,text:"Come inside"},{time:23.5,text:"♪  Expand your mind, beyond all time  ♪"},{time:51.8,text:"Leave it behind, don't try to fight it"},{time:54.2,text:"Here by my side, with you tonight"},{time:57.4,text:"Don't stay on the outside"},{time:61.2,text:"On the outside"},{time:68.7,text:"Come inside"},{time:76.4,text:"Come inside"},{time:80.5,text:"♪  Just a dream...  ♪"},{time:95.9,text:"Leave it behind, don't try to fight it"},{time:102,text:"Here by my side, with you tonight"},{time:105.4,text:"Don't stay on the outside"},{time:109.2,text:"On the outside"},{time:113.4,text:"Leave it behind, here by my side"},{time:128.4,text:"Come inside"},{time:135,text:"Come inside"},{time:137.9,text:"Come inside"},{time:151.3,text:"Just a dream"},{time:163.3,text:"Come inside"},{time:165.8,text:"Come inside"},{time:173.6,text:"Come inside"},{time:179.3,text:"Come inside"},{time:186.6,text:"Come inside"},{time:192,text:"♪  Just a dream...  ♪"},{time:203.3,text:"Come inside"},{time:211.6,text:"Come inside"},{time:220.3,text:"Come inside"},{time:222.8,text:"Come inside"}]},{id:"jw-perfect",title:"Perfect",artist:"Josh Woodward",album:"Addressed to the Stars",genre:"Acoustic Pop · Vocal",duration:171,bpm:122,artKey:"perfect",audioUrl:"./audio/perfect.mp3",synthPreset:"golden-hour",lyrics:[{time:0,text:"♪  Intro  ♪"},{time:4.2,text:"You take coffee with your cream, you squee like a teen"},{time:9.8,text:"And the Hugh Grant stuff you've watched enough"},{time:12.8,text:"You mumble it in your dreams"},{time:15.1,text:"Rock out on a broom, and mangle some tunes"},{time:20.5,text:"On weekends dance in jammy pants until the afternoon"},{time:27.3,text:"And I know it's hard to think"},{time:29.8,text:"That someone could be in sync"},{time:31.9,text:"With all your eccentricities"},{time:36,text:"You're perfect in the perfect way"},{time:39.5,text:"You're perfect, and I hope you stay"},{time:42.2,text:"Your goofy little self eternally, whoa-oh"},{time:46.8,text:"I'm weird like you, I know it's true"},{time:49.8,text:"I'm in the clouds up there with you"},{time:52.3,text:"You think you're flawed, but wouldn't you agree"},{time:56.1,text:"You're perfect for me"},{time:61.6,text:"You talk to yourself, and answer as well"},{time:67.3,text:"You read ahead on Walking Dead before you watch the show"},{time:72.5,text:"You eat bread with fur, you still call me sir"},{time:77.7,text:"There's a piece of gum from '91 that's hiding in your purse"},{time:84.7,text:"But no matter what I sing, I wouldn't change a thing"},{time:89.4,text:"You're my postmodern masterpiece"},{time:94.3,text:"You're perfect in the perfect way"},{time:97.1,text:"You're perfect, and I hope you stay"},{time:99.6,text:"Your goofy little self eternally, whoa-oh"},{time:104.6,text:"I'm weird like you, I know it's true"},{time:107.4,text:"I'm in the clouds up there with you"},{time:109.5,text:"You think you're flawed, but wouldn't you agree"},{time:113.7,text:"You're perfect for me"},{time:123,text:"You're perfect for me"},{time:126,text:"♪  Instrumental Break  ♪"},{time:143.2,text:"Whoa-oh, I'm weird like you, I know it's true"},{time:145.4,text:"You're perfect for me"},{time:148.3,text:"You're perfect for me"},{time:150.5,text:"You're perfect for me"},{time:157.7,text:"Whoa-oh, I'm weird like you, I know it's true"},{time:160.8,text:"I'm in the clouds up there with you"},{time:163.3,text:"You think you're flawed, but wouldn't you agree"},{time:167.1,text:"You're perfect for me"}]},{id:"sf-secret-things",title:"Secret Things",artist:"Madam Snowflake",album:"Secret Things · Folk",genre:"Acoustic Folk · Vocal",duration:259,bpm:96,artKey:"secret-things",audioUrl:"./audio/secret-things.mp3",synthPreset:"tokyo-rain",lyrics:[{time:0,text:"Secret... secret things"},{time:15.5,text:"♪  Intro  ♪"},{time:31.3,text:"To be or not to be, that is the question"},{time:44.5,text:"That is still the question"},{time:48.3,text:"Sowing seeds and secret things"},{time:54.1,text:"Imagining"},{time:59.1,text:"The change I wish to see"},{time:64,text:"To be (or not) to be"},{time:69,text:"Plant it deep down"},{time:70.6,text:"Bury seeds in fertile ground"},{time:73.5,text:"Embryo soon surging"},{time:78.9,text:"Plant it deep down"},{time:81.2,text:"Darkness close and warm surround this"},{time:85.7,text:"New life emerging"},{time:89.4,text:"Secret things, sweet and green"},{time:95.1,text:"Secret things, safely loved by me"},{time:104.3,text:"Secret things, sweet and green"},{time:114.5,text:"To be or not to be"},{time:121.1,text:"Oh what dreams may come"},{time:124.9,text:"For the young Souls born from this world of One"},{time:129.4,text:"Plant it deep down"},{time:132.8,text:"Softly sleeping in the ground"},{time:135.5,text:"Little cosmos hibernating"},{time:141,text:"Pushing, breaking through the ground"},{time:143.3,text:"Another perfect circle comes around"},{time:148.1,text:"Germinating"},{time:151.4,text:"Secret things, sweet and green"},{time:157,text:"Secret things, safely loved by me"},{time:162.1,text:"Secret things, sweet and green"},{time:173.2,text:"Do you dare to bear the whips"},{time:178.4,text:"And scorns of time"},{time:182.9,text:"Yes, savor breath inside this moment, I and I"},{time:202.8,text:"♪  Instrumental  ♪"},{time:235.6,text:"Secret things, sweet and green"},{time:238.6,text:"Safely loved by me"},{time:241.1,text:"Safely loved to be or not to be"},{time:246.2,text:"Loved (secret things)"}]},{id:"jw-bloom",title:"Bloom",artist:"Josh Woodward",album:"Addressed to the Stars",genre:"Indie Folk · Vocal",duration:206,bpm:92,artKey:"bloom",audioUrl:"./audio/bloom.mp3",synthPreset:"orbital-drift",lyrics:[{time:0,text:"♪  Intro  ♪"},{time:3.3,text:"In the field of shadows"},{time:11.5,text:"Where flowers stand like trees"},{time:17.6,text:"By the cover of a willow"},{time:22.3,text:"He got down on his knees"},{time:29.4,text:"He buried all his hopes and dreams"},{time:37.8,text:"There beside a quiet stream"},{time:43.7,text:"And waited for the summer, to make 'em bloom"},{time:55.9,text:"With a shovel in his sore hands"},{time:59.3,text:"He dug a hole so deep"},{time:65,text:"He took his dream plants"},{time:72.1,text:"And set 'em down to sleep"},{time:81.8,text:"The secret thoughts, yeah they all went down"},{time:88.9,text:"Buried in the stony ground"},{time:94.4,text:"And waited for the summer, to make 'em bloom"},{time:104,text:"♪  Instrumental Interlude  ♪"},{time:131.2,text:"Maybe hope is shallow"},{time:134.8,text:"'Cuz nothing ever grew"},{time:144.8,text:"The ground laid fallow"},{time:151.3,text:"Only dirt beneath his shoes"},{time:158.3,text:"Some dreams are just meant to stay"},{time:164.8,text:"Alone inside a padlocked cage"},{time:171.7,text:"The seed that's dead and broken will never bloom"},{time:183.8,text:"The seed that's dead and broken will never bloom"}]},{id:"jw-show-me",title:"Show Me",artist:"Josh Woodward",album:"Addressed to the Stars",genre:"Indie Pop · Vocal",duration:186,bpm:114,artKey:"show-me",audioUrl:"./audio/show-me.mp3",synthPreset:"french-touch",lyrics:[{time:0,text:"♪  Intro  ♪"},{time:28.6,text:"Your body's in a chair across from me"},{time:32.5,text:"But your mind is in the sky above the trees"},{time:35.9,text:"Just floating, so lonely"},{time:41.8,text:"You tell me that you love me truthfully"},{time:47.5,text:"But empty words have got no use to me"},{time:50.4,text:"So show me, just show me"},{time:57,text:"Well, your shirt is all stained from the heart on your sleeve"},{time:62.1,text:"You talk a good game, and I want to believe"},{time:65.2,text:"But if you really want to prove your love, then just show me"},{time:72.9,text:"Am I just a bad habit, that you can't break?"},{time:76.1,text:"Are you scared to face down that big mistake"},{time:79.4,text:"That you blew it, and you knew it?"},{time:86.7,text:"Am I the dashing young prince in your fairytale,"},{time:90.6,text:"Or was it just another slice of slightly stale bologna?"},{time:96.4,text:"Come on, show me"},{time:101.9,text:"Well, your shirt is all stained from the heart on your sleeve"},{time:105.5,text:"You talk a good game, and I want to believe"},{time:109,text:"But if you really want to prove your love, then just show me"},{time:116.2,text:"Do you remember when we met?"},{time:119.7,text:"We were such a flaming wreck"},{time:122.9,text:"The fire never died, when our bodies would collide in the night"},{time:131.3,text:"And still I smell the smoke"},{time:134.1,text:"In the words that leave your throat"},{time:138.1,text:"Buried deep inside, is the fire still alive?"},{time:145.1,text:"I don't want to hear your reply, just show me"},{time:152.8,text:"Well, your shirt is all stained from the heart on your sleeve"},{time:156.7,text:"You talk a good game, and I want to believe"},{time:159.7,text:"But if you really want to prove your love, then just show me"},{time:167.6,text:"And the well is all drained from your buckets of words"},{time:171.2,text:"It's time to listen up if you want to be heard"},{time:174.9,text:"If you really want to prove your love, then just show me"}]},{id:"km-carefree",title:"Carefree",artist:"Kevin MacLeod",album:"Acoustic Sunshine",genre:"Acoustic Pop",duration:205,bpm:120,artKey:"golden-hour",audioUrl:"./audio/carefree.mp3",synthPreset:"golden-hour"},{id:"km-wallpaper",title:"Wallpaper",artist:"Kevin MacLeod",album:"Electric Pop",genre:"Synth Pop",duration:220,bpm:126,artKey:"wallpaper",audioUrl:"./audio/wallpaper.mp3",synthPreset:"day-and-age"},{id:"km-gymnopedie",title:"Gymnopédie No. 1",artist:"Erik Satie · K. MacLeod",album:"Classical Piano",genre:"Solo Piano",duration:187,bpm:74,artKey:"gymnopedie",audioUrl:"./audio/gymnopedie-no-1.mp3",synthPreset:"orbital-drift"},{id:"km-chill-wave",title:"Chill Wave",artist:"Kevin MacLeod",album:"Midnight Drive",genre:"Chill Synth",duration:240,bpm:108,artKey:"midnight-drive",audioUrl:"./audio/chill-wave.mp3",synthPreset:"midnight-drive"},{id:"km-bossa",title:"Bossa Antigua",artist:"Kevin MacLeod",album:"Rio Acoustic",genre:"Bossa Nova",duration:283,bpm:118,artKey:"bossa-antigua",audioUrl:"./audio/bossa-antigua.mp3",synthPreset:"golden-hour"},{id:"km-apero",title:"Apero Hour",artist:"Kevin MacLeod",album:"Parisian Cafe",genre:"Cafe Jazz",duration:283,bpm:102,artKey:"apero-hour",audioUrl:"./audio/apero-hour.mp3",synthPreset:"velvet-rhodes"},{id:"km-airport",title:"Airport Lounge",artist:"Kevin MacLeod",album:"Terminal Chill",genre:"Lounge Jazz",duration:308,bpm:94,artKey:"airport-lounge",audioUrl:"./audio/airport-lounge.mp3",synthPreset:"tokyo-rain"},{id:"km-cipher",title:"Cipher",artist:"Kevin MacLeod",album:"Digital Pulse",genre:"Electronic",duration:231,bpm:120,artKey:"cipher2",audioUrl:"./audio/cipher2.mp3",synthPreset:"french-touch"}],pg={"day-and-age":{bpm:126,chords:[[58,62,65,70],[55,58,62,67],[60,63,67,70],[53,57,60,65]],bass:[46,0,46,46,43,0,43,43,48,0,48,48,41,0,41,45],lead:[70,74,77,74,70,74,79,77,72,75,79,75,74,72,69,65],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,.5,0],snare:[0,0,0,0,.85,0,0,0,0,0,0,0,.9,0,0,.3],hat:[.4,.25,.65,.25,.4,.25,.7,.3,.4,.25,.65,.25,.4,.35,.75,.4],leadWave:"sawtooth",padWave:"triangle",bassWave:"sawtooth",cutoff:2400},"midnight-drive":{bpm:112,chords:[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]],bass:[45,45,45,45,41,41,41,41,36,36,36,36,43,43,43,43],lead:[76,0,72,74,76,0,79,0,72,0,76,74,71,0,67,69],kick:[1,0,0,0,0,0,.7,0,1,0,0,0,0,0,.5,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[.3,0,.55,0,.3,0,.55,.2,.3,0,.55,0,.3,.2,.6,.2],leadWave:"sawtooth",padWave:"sawtooth",bassWave:"sawtooth",cutoff:1650},"tokyo-rain":{bpm:84,chords:[[53,57,60,64,67],[52,55,59,62,67],[50,53,57,60,64],[48,52,55,59,62]],bass:[41,0,0,41,40,0,0,38,38,0,0,36,36,0,38,0],lead:[76,0,74,0,72,0,0,67,72,0,74,76,0,72,69,0],kick:[.9,0,0,0,0,0,.55,0,.85,0,.45,0,0,0,0,0],snare:[0,0,0,0,.75,0,0,0,0,0,0,0,.8,0,0,.2],hat:[.35,.15,.45,.2,.35,.15,.5,.2,.35,.15,.45,.2,.35,.15,.5,.25],leadWave:"sine",padWave:"triangle",bassWave:"sine",cutoff:1200,swing:.12},"golden-hour":{bpm:104,chords:[[55,59,62,66],[52,55,59,62],[48,52,55,59],[50,54,57,62]],bass:[43,0,43,0,40,0,40,0,36,0,36,0,38,0,38,42],lead:[74,71,67,71,74,76,74,71,72,71,67,64,66,69,74,0],kick:[.9,0,0,.4,0,0,.8,0,.9,0,0,0,0,0,.5,0],snare:[0,0,0,0,.75,0,0,0,0,0,0,0,.75,0,0,0],hat:[.35,.2,.5,.2,.35,.2,.5,.2,.35,.2,.5,.2,.35,.2,.5,.25],leadWave:"triangle",padWave:"sine",bassWave:"triangle",cutoff:2200},"french-touch":{bpm:122,chords:[[56,60,63,67],[58,62,65,68],[55,58,62,65],[60,63,67,70]],bass:[44,0,44,56,46,0,46,58,43,0,43,55,48,0,46,43],lead:[75,0,79,75,77,0,74,0,74,77,79,0,82,79,75,0],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],snare:[0,0,0,0,.9,0,0,0,0,0,0,0,.9,0,0,0],hat:[0,.25,.8,.25,0,.25,.8,.25,0,.25,.8,.25,0,.25,.85,.3],leadWave:"sawtooth",padWave:"sawtooth",bassWave:"square",cutoff:2600},"orbital-drift":{bpm:76,chords:[[50,57,62,66],[47,54,59,66],[43,50,55,62],[45,52,57,64]],bass:[38,0,0,0,35,0,0,0,31,0,0,0,33,0,0,0],lead:[74,0,0,78,0,0,76,0,71,0,0,74,0,0,73,0],kick:[.55,0,0,0,0,0,0,0,.45,0,0,0,0,0,0,0],snare:[0,0,0,0,0,0,0,0,0,0,0,0,.3,0,0,0],hat:[.15,0,.2,0,.15,0,.25,0,.15,0,.2,0,.15,0,.25,0],leadWave:"sine",padWave:"sine",bassWave:"sine",cutoff:1300},"velvet-rhodes":{bpm:94,chords:[[52,55,59,62,66],[57,60,64,67,71],[50,54,57,60,64],[55,59,62,66,69]],bass:[40,0,0,43,45,0,0,48,38,0,0,42,43,0,45,47],lead:[71,0,74,76,0,79,76,0,74,71,69,0,67,0,71,0],kick:[.8,0,0,0,0,0,.5,0,.75,0,0,.35,0,0,0,0],snare:[0,0,0,0,.7,0,0,.2,0,0,0,0,.7,0,0,0],hat:[.35,.15,.5,.2,.35,.15,.55,.2,.35,.15,.5,.2,.35,.2,.55,.25],leadWave:"triangle",padWave:"sine",bassWave:"triangle",cutoff:1750,swing:.1},"pixel-arcade":{bpm:134,chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],bass:[48,48,60,48,45,45,57,45,41,41,53,41,43,43,55,43],lead:[72,76,79,84,81,79,76,72,77,81,84,81,79,76,74,79],kick:[.9,0,0,0,.9,0,0,0,.9,0,0,0,.9,0,.5,0],snare:[0,0,0,0,.85,0,0,0,0,0,0,0,.85,0,0,.4],hat:[.4,.2,.5,.2,.4,.2,.5,.2,.4,.2,.5,.2,.4,.2,.5,.3],leadWave:"square",padWave:"triangle",bassWave:"square",cutoff:3200}};function ga(n){return 440*Math.pow(2,(n-69)/12)}class mg{constructor(e){$(this,"tracks",[...fg]);$(this,"currentIndex",0);$(this,"playing",!1);$(this,"volume",.72);$(this,"elapsed",0);$(this,"cachedAudioDuration",0);$(this,"pendingSeekTarget",null);$(this,"pendingSeekUntil",0);$(this,"shuffle",!1);$(this,"repeat","All");$(this,"useAudioFiles");$(this,"directAudioElement");$(this,"audioBasePath");$(this,"audioExtension");$(this,"ctx",null);$(this,"masterGain",null);$(this,"lowEq",null);$(this,"highEq",null);$(this,"delayNode",null);$(this,"delayGain",null);$(this,"noiseBuf",null);$(this,"audioEl",null);$(this,"audioSrcNode",null);$(this,"activeAudioMode",!1);$(this,"stepTimer",null);$(this,"stepIdx",0);$(this,"barIdx",0);$(this,"lastTickPerf",0);$(this,"onChange");e!=null&&e.tracks&&e.tracks.length>0&&(this.tracks=[...e.tracks]),this.useAudioFiles=(e==null?void 0:e.useAudioFiles)!==!1,this.directAudioElement=!!(e!=null&&e.directAudioElement)||window.location.protocol==="file:",this.audioBasePath=(e==null?void 0:e.audioBasePath)??null,this.audioExtension=(e==null?void 0:e.audioExtension)??null}ensureAudio(){if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;this.ctx=new e,this.lowEq=this.ctx.createBiquadFilter(),this.lowEq.type="lowshelf",this.lowEq.frequency.value=140,this.highEq=this.ctx.createBiquadFilter(),this.highEq.type="highshelf",this.highEq.frequency.value=4200,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.volume*.55,this.delayNode=this.ctx.createDelay(.6),this.delayNode.delayTime.value=.24,this.delayGain=this.ctx.createGain(),this.delayGain.gain.value=.16,this.lowEq.connect(this.highEq),this.highEq.connect(this.masterGain),this.highEq.connect(this.delayNode),this.delayNode.connect(this.delayGain),this.delayGain.connect(this.masterGain),this.masterGain.connect(this.ctx.destination);const t=this.ctx.sampleRate,i=this.ctx.createBuffer(1,t*.4,t),r=i.getChannelData(0);for(let s=0;s<r.length;s++)r[s]=Math.random()*2-1;this.noiseBuf=i}this.ctx.state==="suspended"&&this.ctx.resume()}getSnapshot(){const e=this.tracks[this.currentIndex]??this.tracks[0],t=this.activeAudioMode&&this.audioEl&&(e==null?void 0:e.audioUrl),i=t&&Number.isFinite(this.audioEl.duration)&&this.audioEl.duration>0?this.audioEl.duration:0;i>0&&(this.cachedAudioDuration=i);const r=i>0?i:this.cachedAudioDuration>0?this.cachedAudioDuration:(e==null?void 0:e.duration)??180;let s=t?this.audioEl.currentTime:this.elapsed;if(this.pendingSeekTarget!==null){const a=performance.now();t&&!this.audioEl.seeking&&Math.abs(this.audioEl.currentTime-this.pendingSeekTarget)<1.2||a>this.pendingSeekUntil?this.pendingSeekTarget=null:s=this.pendingSeekTarget}return{tracks:this.tracks,currentIndex:this.currentIndex,playing:this.playing,elapsed:s,duration:r,volume:this.volume}}setVolume(e){var t;this.volume=Math.max(0,Math.min(1,e)),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.volume*.55,this.ctx.currentTime,.02),this.audioEl&&this.directAudioElement&&(this.audioEl.volume=this.volume),(t=this.onChange)==null||t.call(this)}setEq(e){if(this.ensureAudio(),!this.lowEq||!this.highEq||!this.ctx)return;const t=this.ctx.currentTime;let i=0,r=0;e==="Bass Boost"?(i=7,r=1):e==="Acoustic"?(i=2.5,r=4.5):e==="Electronic"?(i=5.5,r=5):e==="Late Night"&&(i=3,r=-4),this.lowEq.gain.setTargetAtTime(i,t,.04),this.highEq.gain.setTargetAtTime(r,t,.04)}addAudioFiles(e){const t=Array.from(e).filter(r=>r.type.startsWith("audio/")||/\.(mp3|wav|m4a|ogg|flac)$/i.test(r.name));if(t.length===0)return-1;const i=this.tracks.length;return t.forEach((r,s)=>{const a=r.name.replace(/\.[^.]+$/,""),o=URL.createObjectURL(r);this.tracks.push({id:`custom-${Date.now()}-${s}`,title:a,artist:"Imported Track",album:"My Library",genre:"Local Audio",duration:180,bpm:120,artKey:a,audioUrl:o})}),this.playTrack(i),i}playTrack(e){var i;const t=(e%this.tracks.length+this.tracks.length)%this.tracks.length;this.stopInternal(!1),this.currentIndex=t,this.elapsed=0,this.cachedAudioDuration=0,this.pendingSeekTarget=null,this.stepIdx=0,this.barIdx=0,this.playing=!0,this.startCurrent(!0),(i=this.onChange)==null||i.call(this)}togglePlay(){var e;this.playing?(this.playing=!1,this.stopInternal(!0)):(this.playing=!0,this.startCurrent(!1)),(e=this.onChange)==null||e.call(this)}pause(){var e;this.playing&&(this.playing=!1,this.stopInternal(!0),(e=this.onChange)==null||e.call(this))}seekTo(e){var s;const t=this.getSnapshot(),i=Math.max(0,t.duration-.25),r=Math.max(0,Math.min(i,e));if(this.elapsed=r,this.pendingSeekTarget=r,this.pendingSeekUntil=performance.now()+900,this.audioEl){const a=this.tracks[this.currentIndex];if(a!=null&&a.audioUrl){const o=this.resolveTrackAudioUrl(a.audioUrl),l=new URL(o,window.location.href).href;if(this.audioEl.src===l&&Number.isFinite(r)){const c=()=>{if(!this.audioEl||this.audioEl.src!==l)return;const h=this.pendingSeekTarget??this.elapsed;try{this.audioEl.currentTime=h}catch{}};this.audioEl.readyState>=1?c():this.audioEl.addEventListener("loadedmetadata",c,{once:!0})}}}(s=this.onChange)==null||s.call(this)}seekBy(e){const t=this.getSnapshot();this.seekTo(t.elapsed+e)}nextTrack(){if(this.shuffle&&this.tracks.length>1){let e=this.currentIndex;for(;e===this.currentIndex;)e=Math.floor(Math.random()*this.tracks.length);this.playTrack(e);return}this.playTrack(this.currentIndex+1)}prevTrack(){this.getSnapshot().elapsed>3.5?this.playTrack(this.currentIndex):this.playTrack(this.currentIndex-1)}shuffleAndPlay(){this.shuffle=!0;const e=Math.floor(Math.random()*this.tracks.length);this.playTrack(e)}update(e){var i;if(!this.playing)return;const t=this.tracks[this.currentIndex];t&&(this.activeAudioMode||(this.elapsed+=e,this.elapsed>=t.duration&&(this.repeat==="One"?this.playTrack(this.currentIndex):this.repeat==="All"||this.currentIndex<this.tracks.length-1?this.nextTrack():(this.playing=!1,this.stopInternal(),(i=this.onChange)==null||i.call(this)))))}stopInternal(e=!0){e&&this.activeAudioMode&&this.audioEl&&(Number.isFinite(this.audioEl.currentTime)&&(this.elapsed=this.audioEl.currentTime),Number.isFinite(this.audioEl.duration)&&this.audioEl.duration>0&&(this.cachedAudioDuration=this.audioEl.duration)),this.activeAudioMode=!1,this.stepTimer!==null&&(window.clearInterval(this.stepTimer),this.stepTimer=null),this.audioEl&&this.audioEl.pause()}resolveTrackAudioUrl(e){let t=e;return this.audioBasePath&&t.indexOf("./audio/")===0&&(t=this.audioBasePath+t.slice(8)),this.audioExtension&&/\.mp3$/i.test(t)&&(t=t.replace(/\.mp3$/i,this.audioExtension)),t}startCurrent(e=!1){const t=this.tracks[this.currentIndex];if(t){if(this.useAudioFiles&&t.audioUrl){this.activeAudioMode=!0;const i=this.resolveTrackAudioUrl(t.audioUrl);this.audioEl||(this.audioEl=new Audio,this.audioEl.preload="auto",this.audioEl.setAttribute("playsinline",""),this.audioEl.addEventListener("ended",()=>{this.repeat==="One"?this.playTrack(this.currentIndex):this.nextTrack()}),this.audioEl.addEventListener("error",()=>{this.playing&&this.activeAudioMode&&(this.activeAudioMode=!1,this.ensureAudio(),this.startSynthForTrack(this.tracks[this.currentIndex]))}),this.directAudioElement||(this.ensureAudio(),this.audioEl.crossOrigin="anonymous",this.ctx&&this.lowEq&&(this.audioSrcNode=this.ctx.createMediaElementSource(this.audioEl),this.audioSrcNode.connect(this.lowEq)))),this.directAudioElement?this.audioEl.volume=this.volume:this.ensureAudio();const r=new URL(i,window.location.href).href;if(this.audioEl.src!==r){const a=e?0:this.elapsed;if(this.audioEl.src=i,a>.2){const o=()=>{if(this.audioEl&&this.audioEl.src===r)try{this.audioEl.currentTime=Math.min(a,Math.max(0,(this.audioEl.duration||a)-.25))}catch{}};this.audioEl.addEventListener("loadedmetadata",o,{once:!0})}else this.audioEl.currentTime=0}else e?this.audioEl.currentTime=0:Math.abs(this.audioEl.currentTime-this.elapsed)>.5&&(this.audioEl.currentTime=this.elapsed);const s=this.audioEl.play();s&&typeof s.catch=="function"&&s.catch(()=>{this.playing&&this.activeAudioMode&&(this.activeAudioMode=!1,this.ensureAudio(),this.startSynthForTrack(t))});return}this.ensureAudio(),this.startSynthForTrack(t)}}startSynthForTrack(e){if(!e||!this.ctx||!this.lowEq)return;this.activeAudioMode=!1;const t=pg[e.synthPreset??"day-and-age"],i=60/t.bpm/4*1e3;this.lastTickPerf=performance.now();const r=()=>{if(!this.playing||!this.ctx||!this.lowEq)return;const s=this.ctx.currentTime+.015,a=this.stepIdx%16,o=this.barIdx%t.chords.length;if(a===0||a===8){const p=t.chords[o],g=a===0?60/t.bpm*2.1:60/t.bpm*1.8;this.playChord(p,s,g,t.padWave,t.cutoff*.72,a===0?.11:.075)}const l=t.bass[a];l>0&&this.playNote(ga(l),s,60/t.bpm*.45,t.bassWave,t.cutoff*.55,.22);const c=t.lead[a];if(c>0){const p=o===2&&a%4===0?12:0;this.playNote(ga(c+p),s,60/t.bpm*.34,t.leadWave,t.cutoff,.12)}const h=t.kick[a];h>0&&this.playKick(s,h*.42);const u=t.snare[a];u>0&&this.playSnare(s,u*.24);const f=t.hat[a];f>0&&this.playHat(s,f*.09),this.stepIdx++,this.stepIdx%16===0&&this.barIdx++,this.lastTickPerf=performance.now()};r(),this.stepTimer=window.setInterval(r,i)}playChord(e,t,i,r,s,a){if(!this.ctx||!this.lowEq)return;const o=this.ctx.createBiquadFilter();o.type="lowpass",o.frequency.setValueAtTime(s,t),o.Q.value=.8;const l=this.ctx.createGain();l.gain.setValueAtTime(1e-4,t),l.gain.linearRampToValueAtTime(a/Math.max(1,e.length*.55),t+.045),l.gain.exponentialRampToValueAtTime(1e-4,t+i),o.connect(l),l.connect(this.lowEq);for(const c of e){const h=this.ctx.createOscillator();h.type=r,h.frequency.setValueAtTime(ga(c),t),h.detune.value=(Math.random()-.5)*6,h.connect(o),h.start(t),h.stop(t+i+.04)}}playNote(e,t,i,r,s,a){if(!this.ctx||!this.lowEq)return;const o=this.ctx.createOscillator(),l=this.ctx.createBiquadFilter(),c=this.ctx.createGain();o.type=r,o.frequency.setValueAtTime(e,t),l.type="lowpass",l.frequency.setValueAtTime(s*1.4,t),l.frequency.exponentialRampToValueAtTime(Math.max(220,s*.45),t+i),l.Q.value=1.6,c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(a,t+.012),c.gain.exponentialRampToValueAtTime(1e-4,t+i),o.connect(l),l.connect(c),c.connect(this.lowEq),o.start(t),o.stop(t+i+.03)}playKick(e,t){if(!this.ctx||!this.lowEq)return;const i=this.ctx.createOscillator(),r=this.ctx.createGain();i.type="sine",i.frequency.setValueAtTime(145,e),i.frequency.exponentialRampToValueAtTime(42,e+.09),r.gain.setValueAtTime(t,e),r.gain.exponentialRampToValueAtTime(1e-4,e+.22),i.connect(r),r.connect(this.lowEq),i.start(e),i.stop(e+.25)}playSnare(e,t){if(!this.ctx||!this.lowEq||!this.noiseBuf)return;const i=this.ctx.createBufferSource();i.buffer=this.noiseBuf;const r=this.ctx.createBiquadFilter();r.type="highpass",r.frequency.value=1100;const s=this.ctx.createGain();s.gain.setValueAtTime(t,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.14),i.connect(r),r.connect(s),s.connect(this.lowEq),i.start(e),i.stop(e+.16)}playHat(e,t){if(!this.ctx||!this.lowEq||!this.noiseBuf)return;const i=this.ctx.createBufferSource();i.buffer=this.noiseBuf;const r=this.ctx.createBiquadFilter();r.type="highpass",r.frequency.value=6800;const s=this.ctx.createGain();s.gain.setValueAtTime(t,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.045),i.connect(r),r.connect(s),s.connect(this.lowEq),i.start(e),i.stop(e+.055)}}const gg={dir:new I(-.36,.46,.81).normalize(),shadowDir:new I(-.42,.46,.78).normalize()},ec=new wt({side:Ot,depthWrite:!1,uniforms:{paper:{value:new Me("#EDEAE4")}},vertexShader:`
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,fragmentShader:`
    uniform vec3 paper;
    varying vec3 vDir;
    void main() {
      vec3 d = normalize(vDir);
      // Balanced cinema studio wrap (keeps anodized bead-blast & curved chamfers luminous and detailed)
      vec3 darkStudio = mix(vec3(0.085, 0.088, 0.096), vec3(0.038, 0.042, 0.048), smoothstep(-0.15, 0.75, d.y));
      // Subtle horizon studio sweep reflection behind and beneath
      float behind = smoothstep(0.12, -0.35, d.z);
      float floorUnder = smoothstep(-0.12, -0.58, d.y) * smoothstep(0.85, 0.15, d.z);
      float horizonGlow = exp(-pow(d.y * 2.3, 2.0)) * 0.22;
      float lit = 0.52 + 0.24 * smoothstep(-0.55, 0.55, d.y) + 0.12 * smoothstep(0.3, -0.7, d.x);
      vec3 sweep = paper * lit;
      vec3 c = mix(darkStudio + vec3(horizonGlow), sweep, max(behind * 0.85, floorUnder * 0.75));
      gl_FragColor = vec4(c, 1.0);
    }`});function bn(n,e,t,i,r,s,a,o={}){const{roll:l=0,gradX:c=0,gradY:h=0,power:u=1.8}=o,f=new wt({side:dn,uniforms:{color:{value:s.clone().multiplyScalar(a)},edge:{value:[.12*Math.min(i,r)/i,.12*Math.min(i,r)/r]},gradDir:{value:[c,h]},power:{value:u}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      uniform vec3 color;
      uniform vec2 edge;
      uniform vec2 gradDir;
      uniform float power;
      varying vec2 vUv;
      void main() {
        vec2 d = min(vUv, 1.0 - vUv) / edge;
        float feather = smoothstep(0.0, 1.0, min(d.x, d.y));

        // Exponential silk-scrim light gradient (bright leading edge -> velvety tail)
        float g = 1.0;
        if (abs(gradDir.x) > 0.001) {
          float tx = gradDir.x > 0.0 ? vUv.x : (1.0 - vUv.x);
          g *= mix(1.0, pow(clamp(tx, 0.0, 1.0), power), abs(gradDir.x));
        }
        if (abs(gradDir.y) > 0.001) {
          float ty = gradDir.y > 0.0 ? vUv.y : (1.0 - vUv.y);
          g *= mix(1.0, pow(clamp(ty, 0.0, 1.0), power), abs(gradDir.y));
        }

        // Subtle silk hotspot falloff from center line
        float core = 0.86 + 0.18 * exp(-dot(vUv - 0.5, vUv - 0.5) * 3.2);
        gl_FragColor = vec4(color * feather * g * core, 1.0);
      }`}),p=new nt(new Nn(i,r),f);p.position.copy(e).normalize().multiplyScalar(t),p.lookAt(0,0,0),l!==0&&p.rotateZ(l),n.add(p)}function jc(n,e="#EDEAE4"){const t=new Cr;ec.uniforms.paper.value.set(e),t.add(new nt(new Fo(60,48,32),ec)),bn(t,new I(-.42,.52,.74),30,30,20,new Me("#fffdf9"),3.45,{roll:-.26,gradY:.58,gradX:-.38,power:1.35}),bn(t,new I(-.92,.06,.38),24,6.8,40,new Me("#ffffff"),3.85,{gradX:.55,power:1.25}),bn(t,new I(.93,.08,.34),24,6.2,38,new Me("#edf4ff"),3.4,{gradX:-.58,power:1.3}),bn(t,new I(0,.95,.32),26,34,12,new Me("#fafcff"),3.1,{gradY:-.55,power:1.35}),bn(t,new I(.38,-.08,.92),30,28,28,new Me("#fdfaf5"),1.75,{gradX:-.4,power:1.4}),bn(t,new I(0,-.78,.62),28,32,14,new Me("#f8f2ea"),1.6,{gradY:.6,power:1.3}),bn(t,new I(-.44,.34,-.83),26,24,36,new Me("#ffffff"),3.3,{roll:.16,gradX:.6,power:1.4}),bn(t,new I(.5,-.08,-.86),26,20,32,new Me("#ebf3ff"),2.75,{roll:-.14,gradX:-.58,power:1.4}),bn(t,new I(0,.86,-.5),26,34,13,new Me("#fffaf2"),2.85,{gradY:-.5,power:1.35});const i=new uo(n);i.compileEquirectangularShader();const r=i.fromScene(t,.012,.1,120);return i.dispose(),r.texture}const Qi=256,is=14.5;class vg{constructor(){$(this,"mesh");$(this,"material");$(this,"depthRT");$(this,"blurRT");$(this,"blurScene",new Cr);$(this,"blurCam",new zi(-1,1,1,-1,0,1));$(this,"blurMat");$(this,"shadowCam");$(this,"depthMat",new Wc);this.depthRT=new Jt(Qi,Qi,{minFilter:vt,magFilter:vt,format:Ft,type:jt}),this.blurRT=new Jt(Qi,Qi,{minFilter:vt,magFilter:vt,format:Ft,type:jt,depthBuffer:!1,stencilBuffer:!1}),this.shadowCam=new zi(-is,is,is,-is,1,40),this.shadowCam.position.copy(gg.shadowDir).multiplyScalar(18),this.shadowCam.lookAt(0,0,0),this.shadowCam.updateMatrixWorld(),this.blurMat=new wt({uniforms:{tMap:{value:this.depthRT.texture},dir:{value:new se(1,0)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,fragmentShader:`
        uniform sampler2D tMap;
        uniform vec2 dir;
        varying vec2 vUv;
        void main() {
          // 13-tap wide Gaussian blur for realistic softbox shadow diffusion
          float w[7];
          w[0] = 0.145; w[1] = 0.132; w[2] = 0.104; w[3] = 0.072; w[4] = 0.044; w[5] = 0.023; w[6] = 0.011;
          vec2 stepUv = dir * (2.6 / ${Qi}.0);
          float acc = texture2D(tMap, vUv).r * w[0];
          for (int i = 1; i < 7; i++) {
            vec2 off = stepUv * float(i);
            acc += (texture2D(tMap, vUv + off).r + texture2D(tMap, vUv - off).r) * w[i];
          }
          gl_FragColor = vec4(acc, acc, acc, 1.0);
        }`,depthTest:!1,depthWrite:!1}),this.blurScene.add(new nt(new Nn(2,2),this.blurMat)),this.material=new wt({uniforms:{uPaper:{value:new Me("#EDEAE4")},uShadow:{value:this.blurRT.texture},uShadowMatrix:{value:this.shadowCam.projectionMatrix.clone().multiply(this.shadowCam.matrixWorldInverse)},uShadowStrength:{value:.32},uDark:{value:0}},vertexShader:`
        varying vec3 vWorld;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,fragmentShader:`
        uniform vec3 uPaper;
        uniform sampler2D uShadow;
        uniform mat4 uShadowMatrix;
        uniform float uShadowStrength;
        uniform float uDark;
        varying vec3 vWorld;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          // Soft studio key-light gradient across the paper sweep (+ cinematic halo on dark backdrops)
          float rad = length(vWorld.xy * vec2(0.052, 0.046) - vec2(-0.08, 0.12));
          float lightGrad = mix(1.04, 0.84, smoothstep(0.0, 1.15, rad));
          float darkHalo = mix(1.55, 0.52, smoothstep(0.0, 1.05, rad));
          float studioGrad = mix(lightGrad, darkHalo, uDark);
          // Subtle fine cotton-paper tooth
          float grain = (hash21(floor(vWorld.xy * 120.0)) - 0.5) * 0.012;

          // Project into directional softbox shadow space with smooth edge falloff (no frustum seam)
          vec4 sp = uShadowMatrix * vec4(vWorld, 1.0);
          vec2 suv = sp.xy / sp.w * 0.5 + 0.5;
          vec2 edgeFade = smoothstep(vec2(0.02), vec2(0.14), suv) * smoothstep(vec2(0.02), vec2(0.14), 1.0 - suv);
          float inBounds = edgeFade.x * edgeFade.y;
          // Depth map encodes closer objects as < 1.0 (white = empty background)
          float occ = (1.0 - texture2D(uShadow, suv).r) * inBounds;
          float shadowAmt = smoothstep(0.015, 0.92, occ) * uShadowStrength * mix(1.0, 1.35, uDark);

          vec3 col = uPaper * (studioGrad + grain);
          vec3 shadowTint = mix(vec3(0.68, 0.66, 0.65), vec3(0.46, 0.48, 0.52), uDark);
          col = mix(col, col * shadowTint, shadowAmt);
          gl_FragColor = vec4(col, 1.0);
        }`,depthWrite:!1});const e=new Nn(90,90,1,1);this.mesh=new nt(e,this.material),this.mesh.position.set(0,0,-2.6),this.mesh.renderOrder=-10}setPaperColor(e,t=!1){this.material.uniforms.uPaper.value.set(e),this.material.uniforms.uDark.value=t?1:0}setLightDir(e){const t=new I(e.x,e.y,Math.max(.45,Math.abs(e.z))).normalize();this.shadowCam.position.copy(t).multiplyScalar(18),this.shadowCam.lookAt(0,0,0),this.shadowCam.updateMatrixWorld(),this.material.uniforms.uShadowMatrix.value.copy(this.shadowCam.projectionMatrix).multiply(this.shadowCam.matrixWorldInverse)}setShadowStrength(e){this.material.uniforms.uShadowStrength.value=Math.max(0,Math.min(.75,e))}updateShadow(e,t){const i=e.getRenderTarget(),r=t.overrideMaterial,s=e.getClearColor(new Me),a=e.getClearAlpha();this.mesh.visible=!1,t.overrideMaterial=this.depthMat,e.setClearColor(16777215,1),e.setRenderTarget(this.depthRT),e.clear(),e.render(t,this.shadowCam),t.overrideMaterial=r,this.mesh.visible=!0,this.blurMat.uniforms.tMap.value=this.depthRT.texture,this.blurMat.uniforms.dir.value.set(1,0),e.setRenderTarget(this.blurRT),e.render(this.blurScene,this.blurCam),this.blurMat.uniforms.tMap.value=this.blurRT.texture,this.blurMat.uniforms.dir.value.set(0,1),e.setRenderTarget(this.depthRT),e.render(this.blurScene,this.blurCam),this.blurMat.uniforms.tMap.value=this.depthRT.texture,this.blurMat.uniforms.dir.value.set(1.5,0),e.setRenderTarget(this.blurRT),e.render(this.blurScene,this.blurCam),this.blurMat.uniforms.tMap.value=this.blurRT.texture,this.blurMat.uniforms.dir.value.set(0,1.5),e.setRenderTarget(this.depthRT),e.render(this.blurScene,this.blurCam),this.blurMat.uniforms.tMap.value=this.depthRT.texture,this.blurMat.uniforms.dir.value.set(.7,.7),e.setRenderTarget(this.blurRT),e.render(this.blurScene,this.blurCam),e.setClearColor(s,a),e.setRenderTarget(i)}}const Ii=[{id:"space-gray",label:"Space Gray",swatch:"#575a60",shellHex:"#84868a",roughness:.4,wheelLight:!1},{id:"silver",label:"Silver",swatch:"#cfd3d9",shellHex:"#dcdfe4",roughness:.32,wheelLight:!0},{id:"obsidian",label:"Black",swatch:"#222428",shellHex:"#43454a",roughness:.41,wheelLight:!1},{id:"product-red",label:"Red",swatch:"#c42b33",shellHex:"#c8343b",roughness:.36,wheelLight:!1},{id:"cobalt-blue",label:"Blue",swatch:"#2e68ab",shellHex:"#3f7cc2",roughness:.36,wheelLight:!0},{id:"sage-green",label:"Green",swatch:"#4e9168",shellHex:"#63a67c",roughness:.36,wheelLight:!0},{id:"champagne-gold",label:"Gold",swatch:"#c4a66a",shellHex:"#d2b478",roughness:.34,wheelLight:!0}];function Bo(n){return Ii.find(e=>e.id===n)??Ii[0]}const q={W:6.18,H:10.35,HW:3.09,HH:5.175,CORNER_R:.86,Z_FRONT:.525,Z_SEAM:.14,Z_BACK:-.525,FRONT_ROLL:.34,BACK_ROLL:.48,SCREEN_CY:2.635,SCREEN_OUTER_W:5.34,SCREEN_OUTER_H:4.04,SCREEN_OUTER_R:.16,LCD_W:5.04,LCD_H:3.78,Z_LENS:.498,Z_MASK:.482,Z_LCD:.448,WHEEL_CY:-2.31,WHEEL_RECESS_R:2.085,WHEEL_OUTER_R:2.062,WHEEL_INNER_R:.742,CENTER_R:.722,Z_WHEEL:.506,Z_CENTER_RIM:.508,HOLD_X:-1.62,HOLD_W:.86,HOLD_D:.24,JACK_X:1.74,JACK_R:.175,DOCK_W:2.12,DOCK_D:.27};function po(n,e,t,i=28,r=12){const s=[],a=Math.max(.001,n-t),o=Math.max(.001,e-t),l=[{cx:a,cy:o,a0:0,a1:Math.PI*.5},{cx:-a,cy:o,a0:Math.PI*.5,a1:Math.PI},{cx:-a,cy:-o,a0:Math.PI,a1:Math.PI*1.5},{cx:a,cy:-o,a0:Math.PI*1.5,a1:Math.PI*2}];for(let c=0;c<4;c++){const{cx:h,cy:u,a0:f,a1:p}=l[c];for(let P=0;P<i;P++){const w=P/i,A=f+(p-f)*w,L=Math.cos(A),b=Math.sin(A);s.push({x:h+L*t,y:u+b*t,nx:L,ny:b})}const g=l[(c+1)%4],v=h+Math.cos(p)*t,m=u+Math.sin(p)*t,d=g.cx+Math.cos(g.a0)*t,M=g.cy+Math.sin(g.a0)*t,E=Math.cos(p),_=Math.sin(p);for(let P=0;P<r;P++){const w=P/r;s.push({x:v+(d-v)*w,y:m+(M-m)*w,nx:E,ny:_})}}return s}function Hi(n,e,t,i,r,s,a){const o=i/2,l=r/2,c=Math.min(s,o-.001,l-.001),h=20,u=a?[{x:e+o-c,y:t+l-c,a0:0,a1:Math.PI*.5},{x:e-o+c,y:t+l-c,a0:Math.PI*.5,a1:Math.PI},{x:e-o+c,y:t-l+c,a0:Math.PI,a1:Math.PI*1.5},{x:e+o-c,y:t-l+c,a0:Math.PI*1.5,a1:Math.PI*2}]:[{x:e+o-c,y:t+l-c,a0:Math.PI*.5,a1:0},{x:e+o-c,y:t-l+c,a0:Math.PI*2,a1:Math.PI*1.5},{x:e-o+c,y:t-l+c,a0:Math.PI*1.5,a1:Math.PI},{x:e-o+c,y:t+l-c,a0:Math.PI,a1:Math.PI*.5}];let f=!1;for(const p of u)for(let g=0;g<=h;g++){const v=p.a0+(p.a1-p.a0)*(g/h),m=p.x+Math.cos(v)*c,d=p.y+Math.sin(v)*c;f?n.lineTo(m,d):(n.moveTo(m,d),f=!0)}n.closePath()}function Nt(n,e=1,t=0,i=0,r=0){const s=n.attributes.position.count,a=new Float32Array(s*4);for(let o=0;o<s;o++)a[o*4+0]=e,a[o*4+1]=t,a[o*4+2]=i,a[o*4+3]=r;n.setAttribute("bake",new at(a,4))}function Jc(n){let e=0;const t=n.map(c=>{const h=c.index?c.toNonIndexed():c.clone();if(h.attributes.normal||h.computeVertexNormals(),!h.attributes.uv){const u=new Float32Array(h.attributes.position.count*2);h.setAttribute("uv",new at(u,2))}return h.attributes.bake||Nt(h),e+=h.attributes.position.count,h}),i=new Float32Array(e*3),r=new Float32Array(e*3),s=new Float32Array(e*2),a=new Float32Array(e*4);let o=0;for(const c of t){const h=c.attributes.position.count;i.set(c.attributes.position.array,o*3),r.set(c.attributes.normal.array,o*3),s.set(c.attributes.uv.array,o*2),a.set(c.attributes.bake.array,o*4),o+=h,c.dispose()}const l=new Gt;return l.setAttribute("position",new at(i,3)),l.setAttribute("normal",new at(r,3)),l.setAttribute("uv",new at(s,2)),l.setAttribute("bake",new at(a,4)),l}function ds(n,e,t=!1){const i=n.length,r=e.length,s=new Float32Array(i*r*3),a=new Float32Array(i*r*3),o=new Float32Array(i*r*2),l=new Float32Array(i*r*4);for(let u=0;u<r;u++){const f=e[u],p=u/Math.max(1,r-1);for(let g=0;g<i;g++){const v=n[g],m=u*i+g;s[m*3+0]=v.x+v.nx*f.dr,s[m*3+1]=v.y+v.ny*f.dr,s[m*3+2]=f.z;const d=Math.hypot(f.nr,f.nz)||1,M=f.nr/d,E=f.nz/d;a[m*3+0]=v.nx*M,a[m*3+1]=v.ny*M,a[m*3+2]=E,o[m*2+0]=g/i,o[m*2+1]=p,l[m*4+0]=f.ao,l[m*4+1]=f.curv,l[m*4+2]=f.seam??0,l[m*4+3]=0}}const c=[];for(let u=0;u<r-1;u++)for(let f=0;f<i;f++){const p=(f+1)%i,g=u*i+f,v=u*i+p,m=(u+1)*i+p,d=(u+1)*i+f;t?c.push(g,v,d,v,m,d):c.push(g,d,v,v,d,m)}const h=new Gt;return h.setAttribute("position",new at(s,3)),h.setAttribute("normal",new at(a,3)),h.setAttribute("uv",new at(o,2)),h.setAttribute("bake",new at(l,4)),h.setIndex(c),h}function _g(){const n=q.HW-q.FRONT_ROLL,e=q.HH-q.FRONT_ROLL,t=q.CORNER_R-q.FRONT_ROLL,i=new Rr;Hi(i,0,0,n*2,e*2,t,!0);const r=new gr;Hi(r,0,q.SCREEN_CY,q.SCREEN_OUTER_W,q.SCREEN_OUTER_H,q.SCREEN_OUTER_R,!1),i.holes.push(r);const s=new gr,a=96;for(let w=0;w<a;w++){const A=-(w/a*Math.PI*2),L=Math.cos(A)*q.WHEEL_RECESS_R,b=q.WHEEL_CY+Math.sin(A)*q.WHEEL_RECESS_R;w===0?s.moveTo(L,b):s.lineTo(L,b)}s.closePath(),i.holes.push(s);const o=new Wi(i,1);o.translate(0,0,q.Z_FRONT);const l=o.attributes.position.count,c=new Float32Array(l*3);for(let w=0;w<l;w++)c[w*3+2]=1;o.setAttribute("normal",new at(c,3)),Nt(o,1,0,0,0);const h=po(n,e,t,24,10),u=18,f=q.Z_FRONT-q.Z_SEAM,p=q.FRONT_ROLL,g=[];for(let w=0;w<=u;w++){const A=w/u,L=A*Math.PI*.5,b=Math.cos(L),S=Math.sin(L),C=p*Math.pow(S,.92),z=q.Z_SEAM+f*Math.pow(b,.88),O=.002,W=Math.max(0,L-O),Y=Math.min(Math.PI*.5,L+O),V=p*(Math.pow(Math.sin(Y),.92)-Math.pow(Math.sin(W),.92)),H=-(f*(Math.pow(Math.cos(Y),.88)-Math.pow(Math.cos(W),.88))),ae=V,fe=Math.sin(L*2)*.85,xe=A>.92?(A-.92)/.08:0,Ne=1-xe*.25;g.push({dr:C,z,nr:H,nz:ae,curv:fe,ao:Ne,seam:xe})}g.push({dr:p-.014,z:q.Z_SEAM-.008,nr:.4,nz:-.92,curv:.1,ao:.32,seam:1});const v=ds(h,g,!1),m=po(q.SCREEN_OUTER_W/2,q.SCREEN_OUTER_H/2,q.SCREEN_OUTER_R,14,6).map(w=>({...w,y:w.y+q.SCREEN_CY})),d=[{dr:0,z:q.Z_FRONT,nr:0,nz:1,curv:.65,ao:.96},{dr:-.012,z:q.Z_FRONT-.008,nr:-.7,nz:.7,curv:.85,ao:.86},{dr:-.018,z:q.Z_LENS-.02,nr:-1,nz:.1,curv:.2,ao:.42}],M=ds(m,d,!0),E=[];for(let w=0;w<a;w++){const A=w/a*Math.PI*2,L=Math.cos(A),b=Math.sin(A);E.push({x:L*q.WHEEL_RECESS_R,y:q.WHEEL_CY+b*q.WHEEL_RECESS_R,nx:L,ny:b})}const _=[{dr:0,z:q.Z_FRONT,nr:0,nz:1,curv:.55,ao:.95},{dr:-.01,z:q.Z_FRONT-.01,nr:-.75,nz:.66,curv:.75,ao:.78},{dr:-.012,z:q.Z_WHEEL-.2,nr:-1,nz:0,curv:.1,ao:.22}],P=ds(E,_,!0);return Jc([o,v,M,P])}function yg(){const n=q.HW-q.BACK_ROLL,e=q.HH-q.BACK_ROLL,t=Math.max(.18,q.CORNER_R-q.BACK_ROLL),i=new Rr;Hi(i,0,0,n*2,e*2,t,!1);const r=new Wi(i,1),s=r.index;if(s)for(let g=0;g<s.count;g+=3){const v=s.getX(g+1),m=s.getX(g+2);s.setX(g+1,m),s.setX(g+2,v)}r.translate(0,0,q.Z_BACK);const a=r.attributes.position.count,o=new Float32Array(a*3);for(let g=0;g<a;g++)o[g*3+2]=-1;r.setAttribute("normal",new at(o,3)),Nt(r,1,0,0,0);const l=po(n,e,t,24,10),c=20,h=q.Z_SEAM-q.Z_BACK,u=q.BACK_ROLL,f=[];f.push({dr:u-.014,z:q.Z_SEAM-.008,nr:.3,nz:.95,curv:.1,ao:.35,seam:1});for(let g=0;g<=c;g++){const v=g/c,m=v*Math.PI*.5,d=u*Math.pow(Math.cos(m),.85),M=q.Z_SEAM-h*Math.pow(Math.sin(m),.9),E=.002,_=Math.max(0,m-E),P=Math.min(Math.PI*.5,m+E),w=u*(Math.pow(Math.cos(P),.85)-Math.pow(Math.cos(_),.85)),L=-(-h*(Math.pow(Math.sin(P),.9)-Math.pow(Math.sin(_),.9))),b=w,S=Math.sin(m*2)*.8,C=v<.06?(.06-v)/.06:0,z=1-C*.25;f.push({dr:d,z:M,nr:L,nz:b,curv:S,ao:z,seam:C})}const p=ds(l,f,!1);return Jc([r,p])}function xg(){const e=q.WHEEL_OUTER_R,t=q.WHEEL_INNER_R,i=.022,r=[new se(e,-.075),new se(e,-i*.5),new se(e-i*.4,0),new se(e-i,.004),new se((t+e)*.5,.006),new se(t+i,.004),new se(t+i*.4,0),new se(t,-i*.5),new se(t,-.075)],s=new Cs(r,96);return s.rotateX(Math.PI*.5),s.computeVertexNormals(),Nt(s,1,.15,0,0),s}function Sg(){const e=q.CENTER_R,t=.025,i=16,r=[new se(e,-.08),new se(e,-.014),new se(e-t*.35,.001)];for(let l=i;l>=0;l--){const c=l/i,h=c*(e-t),u=-.052*(1-c*c)+.004;r.push(new se(h,u))}const s=new Cs(r,72);s.rotateX(Math.PI*.5),s.computeVertexNormals();const a=s.attributes.position,o=new Float32Array(a.count*4);for(let l=0;l<a.count;l++){const c=a.getX(l),h=a.getY(l),u=a.getZ(l),f=Math.hypot(c,h),p=Math.max(0,Math.min(1,(f-(e-t*2))/(t*2))),g=u<-.01?.5:1-p*.12;o[l*4+0]=g,o[l*4+1]=p*.7,o[l*4+2]=0,o[l*4+3]=0}return s.setAttribute("bake",new at(o,4)),s}function Mg(){const n=new Rr;Hi(n,0,q.SCREEN_CY,q.SCREEN_OUTER_W-.012,q.SCREEN_OUTER_H-.012,q.SCREEN_OUTER_R-.008,!0);const e=new gr;Hi(e,0,q.SCREEN_CY,q.LCD_W,q.LCD_H,.025,!1),n.holes.push(e);const t=new Wi(n,1);return t.translate(0,0,q.Z_MASK),Nt(t,1,0,0,0),t}function Eg(){const n=new Rr;Hi(n,0,q.SCREEN_CY,q.SCREEN_OUTER_W-.01,q.SCREEN_OUTER_H-.01,q.SCREEN_OUTER_R-.006,!0);const e=new Wi(n,1);e.translate(0,0,q.Z_LENS);const t=e.attributes.position,i=new Float32Array(t.count*2);for(let r=0;r<t.count;r++)i[r*2+0]=t.getX(r)/q.SCREEN_OUTER_W+.5,i[r*2+1]=(t.getY(r)-q.SCREEN_CY)/q.SCREEN_OUTER_H+.5;return e.setAttribute("uv",new at(i,2)),Nt(e,1,0,0,0),e}function bg(){const n=q.LCD_W/2+.01,e=q.LCD_H/2+.01,t=q.SCREEN_CY,i=q.Z_LCD,r=new Float32Array([-n,t-e,i,n,t-e,i,n,t+e,i,-n,t+e,i]),s=new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),a=new Float32Array([0,0,1,0,1,1,0,1]),o=new Gt;return o.setAttribute("position",new at(r,3)),o.setAttribute("normal",new at(s,3)),o.setAttribute("uv",new at(a,2)),o.setIndex([0,1,2,0,2,3]),Nt(o,1,0,0,0),o}function Tg(){const n=new fn(q.HOLD_W,.06,q.HOLD_D);n.translate(q.HOLD_X,q.HH-.025,0),Nt(n,.4,0,0,0);const e=new fn(q.HOLD_W*.54,.075,q.HOLD_D*.78);e.translate(q.HOLD_X-q.HOLD_W*.18,q.HH-.005,0),Nt(e,.9,.4,0,0);const t=new fn(q.HOLD_W*.34,.025,q.HOLD_D*.65);t.translate(q.HOLD_X+q.HOLD_W*.22,q.HH-.012,0),Nt(t,.9,0,0,0);const i=new dr(q.JACK_R+.045,q.JACK_R+.045,.04,32);i.translate(q.JACK_X,q.HH-.016,-.02),Nt(i,.85,.5,0,0);const r=new dr(q.JACK_R,q.JACK_R,.06,32);r.translate(q.JACK_X,q.HH-.006,-.02),Nt(r,.15,0,0,0);const s=new fn(q.DOCK_W,.05,q.DOCK_D);s.translate(0,-5.175+.018,-.02),Nt(s,.25,0,0,0);const a=new fn(q.DOCK_W*.84,.035,q.DOCK_D*.36);a.translate(0,-5.175+.006,-.02),Nt(a,.75,.2,0,0);const o=new dr(q.WHEEL_RECESS_R+.04,q.WHEEL_RECESS_R+.04,.04,48);return o.rotateX(Math.PI*.5),o.translate(0,q.WHEEL_CY,q.Z_WHEEL-.22),Nt(o,.1,0,0,0),{holdSlot:n,holdKnob:e,holdOrange:t,jackRing:i,jackHole:r,dockSlot:s,dockTongue:a,wheelBackplate:o}}class wg{constructor(e,t){$(this,"root",new ar);$(this,"frontMesh");$(this,"backMesh");$(this,"wheelMesh");$(this,"centerMesh");$(this,"lensMesh");$(this,"lcdMesh");$(this,"wheelPivot",new At);$(this,"centerPivot",new At);this.frontMesh=new nt(_g(),e.front),this.frontMesh.name="front-shell",this.root.add(this.frontMesh),this.backMesh=new nt(yg(),e.back),this.backMesh.name="back-shell",this.root.add(this.backMesh),this.lcdMesh=new nt(bg(),t.material),this.lcdMesh.name="lcd-screen",this.lcdMesh.renderOrder=2,this.root.add(this.lcdMesh);const i=new nt(Mg(),e.mask);i.name="screen-mask",i.renderOrder=4,this.root.add(i),this.lensMesh=new nt(Eg(),e.lens),this.lensMesh.name="glass-lens",this.lensMesh.renderOrder=10,this.root.add(this.lensMesh),this.wheelPivot.position.set(0,q.WHEEL_CY,q.Z_WHEEL),this.wheelMesh=new nt(xg(),e.wheel),this.wheelMesh.name="click-wheel",this.wheelPivot.add(this.wheelMesh),this.root.add(this.wheelPivot),this.centerPivot.position.set(0,q.WHEEL_CY,q.Z_CENTER_RIM),this.centerMesh=new nt(Sg(),e.center),this.centerMesh.name="center-button",this.centerPivot.add(this.centerMesh),this.root.add(this.centerPivot);const r=Tg();this.root.add(new nt(r.wheelBackplate,e.darkRecess)),this.root.add(new nt(r.holdSlot,e.darkRecess)),this.root.add(new nt(r.holdKnob,e.metalTrim)),this.root.add(new nt(r.holdOrange,e.holdOrange)),this.root.add(new nt(r.jackRing,e.metalTrim)),this.root.add(new nt(r.jackHole,e.darkRecess)),this.root.add(new nt(r.dockSlot,e.darkRecess)),this.root.add(new nt(r.dockTongue,e.metalTrim))}applyRig(e,t,i,r,s,a){this.root.rotation.set(t,e,i,"YXZ"),this.wheelPivot.rotation.set(r,s,0),this.wheelPivot.position.z=q.Z_WHEEL-(Math.abs(r)+Math.abs(s))*.12,this.centerPivot.position.z=q.Z_CENTER_RIM-a}}class Ag{constructor(e){$(this,"material");$(this,"rt");$(this,"copyScene",new Cr);$(this,"copyCam",new zi(-1,1,1,-1,0,1));$(this,"copyMat");this.renderer=e,this.rt=new Jt(640,480,{minFilter:Pn,magFilter:vt,type:jt,colorSpace:It,generateMipmaps:!0,depthBuffer:!1,stencilBuffer:!1}),this.rt.texture.anisotropy=Math.min(8,e.capabilities.getMaxAnisotropy()),this.copyMat=new wt({uniforms:{tMap:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,fragmentShader:`
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          gl_FragColor = vec4(texture2D(tMap, vUv).rgb, 1.0);
        }`,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.copyScene.add(new nt(new Nn(2,2),this.copyMat)),this.material=new wt({uniforms:{tLcd:{value:this.rt.texture},uCells:{value:new se(320,240)},uBacklight:{value:1},uDirectSrgb:{value:0}},vertexShader:`
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vViewN;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = mv.xyz;
          vViewN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform sampler2D tLcd;
        uniform vec2 uCells;
        uniform float uBacklight;
        uniform float uDirectSrgb;
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vViewN;

        // Analytical 1D box-filtered stripe coverage over [lo, hi] within a repeating unit cell
        float cover(float p, float w, float lo, float hi) {
          float a = p - 0.5 * w;
          float b = p + 0.5 * w;
          float ia = floor(a);
          float ib = floor(b);
          float fa = a - ia;
          float fb = b - ib;
          float span = hi - lo;
          if (ia == ib) {
            return max(0.0, min(fb, hi) - max(fa, lo)) / max(w, 1e-5);
          }
          float left = max(0.0, hi - max(fa, lo));
          float right = max(0.0, min(fb, hi) - lo);
          float mid = max(0.0, (ib - ia - 1.0) * span);
          return (left + right + mid) / max(w, 1e-5);
        }

        void main() {
          vec2 cell = vUv * uCells;
          vec2 fw = max(fwidth(cell), vec2(1e-4));

          // Nearest pixel-center sample for crisp subpixel rendering up close (decode sRGB -> Linear)
          vec2 snappedUv = (floor(cell) + 0.5) / uCells;
          vec3 pxCol = pow(max(texture2D(tLcd, snappedUv).rgb, vec3(0.0)), vec3(2.2));
          // Mip-filtered sample for smooth anti-aliased appearance at normal viewing distance
          vec3 mipCol = pow(max(texture2D(tLcd, vUv).rgb, vec3(0.0)), vec3(2.2));

          // RGB vertical subpixel stripes with subtle inter-pixel black matrix gaps
          float covY = cover(cell.y, fw.y, 0.06, 0.94);
          vec3 covRGB = vec3(
            cover(cell.x, fw.x, 0.05, 0.31),
            cover(cell.x, fw.x, 0.37, 0.63),
            cover(cell.x, fw.x, 0.69, 0.95)
          ) * covY;

          // Boost energy to compensate for black matrix duty cycle (~0.78 * 0.88)
          vec3 subpixelCol = pxCol * covRGB * 3.55;

          // Smoothly blend subpixel matrix -> mip-filtered image when zoomed in (>2.2 screen px per LCD cell)
          // Prevents any Moire vertical banding at normal viewing distance while showing real RGB stripes up close
          float pxSize = max(fw.x, fw.y);
          float subMix = 1.0 - smoothstep(0.18, 0.45, pxSize);
          vec3 col = mix(mipCol, subpixelCol, subMix * 0.75);

          // Realistic LED backlight edge vignette & subtle cool-white LCD tint
          vec2 edge = abs(vUv - 0.5) * 2.0;
          float vig = 1.0 - 0.065 * dot(edge * edge, vec2(0.65, 0.85));

          // Realistic TN-LCD off-axis viewing angle shift (slight contrast drop & cool shift at grazing angles)
          vec3 V = normalize(-vViewPos);
          float ndv = clamp(dot(normalize(vViewN), V), 0.0, 1.0);
          float angleLift = pow(1.0 - ndv, 2.2);
          col = mix(col, col * vec3(0.84, 0.89, 0.97) + vec3(0.015, 0.018, 0.024), angleLift * 0.50);

          // Output linear HDR radiance into PostStack (or encode sRGB directly when PostStack is bypassed)
          vec3 lit = (col * 0.98 + vec3(0.005, 0.006, 0.008)) * vig * uBacklight * 1.12;
          vec3 outCol = mix(lit, pow(max(lit, vec3(0.0)), vec3(1.0 / 2.2)), uDirectSrgb);
          gl_FragColor = vec4(outCol, 1.0);
        }`,toneMapped:!1})}updateTexture(e){this.copyMat.uniforms.tMap.value=e;const t=this.renderer.getRenderTarget();this.renderer.setRenderTarget(this.rt),this.renderer.render(this.copyScene,this.copyCam),this.renderer.setRenderTarget(t)}setBacklight(e){this.material.uniforms.uBacklight.value=e}setDirectSrgb(e){this.material.uniforms.uDirectSrgb.value=e?1:0}}const er=`
vec3 ip_hash3(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 74.7)),
    dot(p, vec3(269.5, 183.3, 246.1)),
    dot(p, vec3(113.5, 271.9, 124.6))
  );
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float ip_hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// 3D gradient noise returning vec4(value, d/dx, d/dy, d/dz)
vec4 ip_noised(vec3 x) {
  vec3 i = floor(x);
  vec3 w = fract(x);
  vec3 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * w * w * (w * (w - 2.0) + 1.0);

  vec3 ga = ip_hash3(i + vec3(0.0, 0.0, 0.0));
  vec3 gb = ip_hash3(i + vec3(1.0, 0.0, 0.0));
  vec3 gc = ip_hash3(i + vec3(0.0, 1.0, 0.0));
  vec3 gd = ip_hash3(i + vec3(1.0, 1.0, 0.0));
  vec3 ge = ip_hash3(i + vec3(0.0, 0.0, 1.0));
  vec3 gf = ip_hash3(i + vec3(1.0, 0.0, 1.0));
  vec3 gg = ip_hash3(i + vec3(0.0, 1.0, 1.0));
  vec3 gh = ip_hash3(i + vec3(1.0, 1.0, 1.0));

  float va = dot(ga, w - vec3(0.0, 0.0, 0.0));
  float vb = dot(gb, w - vec3(1.0, 0.0, 0.0));
  float vc = dot(gc, w - vec3(0.0, 1.0, 0.0));
  float vd = dot(gd, w - vec3(1.0, 1.0, 0.0));
  float ve = dot(ge, w - vec3(0.0, 0.0, 1.0));
  float vf = dot(gf, w - vec3(1.0, 0.0, 1.0));
  float vg = dot(gg, w - vec3(0.0, 1.0, 1.0));
  float vh = dot(gh, w - vec3(1.0, 1.0, 1.0));

  float k0 = va;
  float k1 = vb - va;
  float k2 = vc - va;
  float k3 = ve - va;
  float k4 = va - vb - vc + vd;
  float k5 = va - vc - ve + vg;
  float k6 = va - vb - ve + vf;
  float k7 = -va + vb + vc - vd + ve - vf - vg + vh;

  float val = k0 + k1*u.x + k2*u.y + k3*u.z + k4*u.x*u.y + k5*u.y*u.z + k6*u.z*u.x + k7*u.x*u.y*u.z;
  vec3 grad = ga + (gb-ga)*u.x + (gc-ga)*u.y + (ge-ga)*u.z
            + (ga-gb-gc+gd)*u.x*u.y + (ga-gc-ge+gg)*u.y*u.z + (ga-gb-ge+gf)*u.z*u.x
            + (-ga+gb+gc-gd+ge-gf-gg+gh)*u.x*u.y*u.z
            + du * vec3(
                k1 + k4*u.y + k6*u.z + k7*u.y*u.z,
                k2 + k5*u.z + k4*u.x + k7*u.z*u.x,
                k3 + k6*u.x + k5*u.y + k7*u.x*u.y
              );
  return vec4(val, grad);
}

float ip_fbm(vec3 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 3; i++) {
    s += a * ip_noised(p).x;
    p = p * 2.07 + vec3(13.1, 7.7, 19.3);
    a *= 0.5;
  }
  return s;
}
`,tr=`
// Realistic elliptical thumb/finger smudge with subtle ridge pattern
float ip_smudge(vec2 p, vec2 c, float ang, vec2 rad, float ridges) {
  vec2 d = p - c;
  float ca = cos(ang), sa = sin(ang);
  d = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y) / rad;
  float r2 = dot(d, d);
  float env = exp(-r2 * 2.2);
  float warp = ip_noised(vec3(p * 3.8, 1.2)).x * 0.28;
  float r = length(d + vec2(0.0, warp));
  float ridge = 0.55 + 0.45 * sin(r * ridges * 6.28318);
  return env * mix(0.65, ridge, 0.55);
}

// Fine hair-like scratches in 2D local space (great for brushed/polished stainless back & glass)
float ip_scratches(vec2 p, float density, float seed) {
  float acc = 0.0;
  vec2 q = p * density;
  vec2 id = floor(q);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 cell = id + vec2(float(x), float(y));
      float h = ip_hash21(cell + seed);
      if (h > 0.62) {
        float ang = ip_hash21(cell + seed + 17.3) * 3.14159;
        vec2 o = cell + vec2(ip_hash21(cell + seed + 5.1), ip_hash21(cell + seed + 9.7));
        vec2 d = q - o;
        vec2 dir = vec2(cos(ang), sin(ang));
        float along = dot(d, dir);
        float perp = abs(dot(d, vec2(-dir.y, dir.x)));
        float len = 0.25 + 0.55 * ip_hash21(cell + seed + 31.2);
        float line = smoothstep(0.016, 0.0, perp) * smoothstep(len, len * 0.2, abs(along));
        acc = max(acc, line * (0.4 + 0.6 * ip_hash21(cell + seed + 41.9)));
      }
    }
  }
  return acc;
}

// Microscopic dust specks
float ip_dust(vec2 p, float scale) {
  vec2 q = p * scale;
  vec2 id = floor(q);
  vec2 f = fract(q);
  float h = ip_hash21(id + 71.4);
  if (h < 0.965) return 0.0;
  vec2 o = vec2(ip_hash21(id + 12.3), ip_hash21(id + 29.7)) * 0.7 + 0.15;
  float d = length(f - o);
  return smoothstep(0.08, 0.01, d) * (0.5 + 0.5 * ip_hash21(id + 99.1));
}

// Analytical 2D rounded box SDF for crisp per-pixel crevice AO
float ip_sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
`,Cg=`
float ip_sdSeg2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

float ip_sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// Right-pointing isosceles triangle centered at origin, half-width hx, half-height hy
float ip_sdTriRight(vec2 p, float hx, float hy) {
  // Vertices: (-hx, -hy), (-hx, +hy), (+hx, 0)
  vec2 a = vec2(-hx, -hy), b = vec2(hx, 0.0), c = vec2(-hx, hy);
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(
    vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
    vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
    vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}

// Crisp geometric stroke glyphs for "MENU" in local cm coordinates
float ip_glyphM(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.088, -0.095), vec2(-0.088, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.088, 0.095), vec2(0.0, -0.055)));
  d = min(d, ip_sdSeg2(p, vec2(0.0, -0.055), vec2(0.088, 0.095)));
  d = min(d, ip_sdSeg2(p, vec2(0.088, 0.095), vec2(0.088, -0.095)));
  return d - 0.020;
}

float ip_glyphE(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.058, -0.095), vec2(-0.058, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, 0.095), vec2(0.062, 0.095)));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, 0.004), vec2(0.048, 0.004)));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, -0.095), vec2(0.064, -0.095)));
  return d - 0.020;
}

float ip_glyphN(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.068, -0.095), vec2(-0.068, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.068, 0.095), vec2(0.068, -0.095)));
  d = min(d, ip_sdSeg2(p, vec2(0.068, -0.095), vec2(0.068, 0.095)));
  return d - 0.020;
}

float ip_glyphU(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.066, 0.095), vec2(-0.066, -0.030));
  d = min(d, ip_sdSeg2(p, vec2(0.066, 0.095), vec2(0.066, -0.030)));
  // Smooth bottom arc
  vec2 q = p - vec2(0.0, -0.030);
  float arc = (q.y < 0.0) ? abs(length(q) - 0.066) : length(vec2(abs(q.x) - 0.066, q.y));
  d = min(d, arc);
  return d - 0.020;
}

// Returns silkscreen ink alpha [0..1] in Click Wheel local XY (cm)
float ip_wheelIcons(vec2 p, float aa) {
  float d = 1e5;

  // TOP: "MENU" centered at (0, 1.54)
  vec2 pm = p - vec2(0.0, 1.54);
  if (abs(pm.x) < 0.65 && abs(pm.y) < 0.22) {
    d = min(d, ip_glyphM(pm - vec2(-0.315, 0.0)));
    d = min(d, ip_glyphE(pm - vec2(-0.095, 0.0)));
    d = min(d, ip_glyphN(pm - vec2(0.105, 0.0)));
    d = min(d, ip_glyphU(pm - vec2(0.315, 0.0)));
  }

  // RIGHT: Next / Fast-Forward (two right triangles + vertical bar) at (+1.52, 0)
  vec2 pr = p - vec2(1.52, 0.0);
  if (abs(pr.x) < 0.35 && abs(pr.y) < 0.20) {
    d = min(d, ip_sdTriRight(pr - vec2(-0.115, 0.0), 0.078, 0.072));
    d = min(d, ip_sdTriRight(pr - vec2(0.035, 0.0), 0.078, 0.072));
    d = min(d, ip_sdBox2(pr - vec2(0.145, 0.0), vec2(0.020, 0.072)));
  }

  // LEFT: Prev / Rewind (mirror of right) at (-1.52, 0)
  vec2 pl = p - vec2(-1.52, 0.0);
  if (abs(pl.x) < 0.35 && abs(pl.y) < 0.20) {
    vec2 ml = vec2(-pl.x, pl.y);
    d = min(d, ip_sdTriRight(ml - vec2(-0.115, 0.0), 0.078, 0.072));
    d = min(d, ip_sdTriRight(ml - vec2(0.035, 0.0), 0.078, 0.072));
    d = min(d, ip_sdBox2(ml - vec2(0.145, 0.0), vec2(0.020, 0.072)));
  }

  // BOTTOM: Play / Pause (triangle + two vertical pause bars) at (0, -1.54)
  vec2 pb = p - vec2(0.0, -1.54);
  if (abs(pb.x) < 0.35 && abs(pb.y) < 0.20) {
    d = min(d, ip_sdTriRight(pb - vec2(-0.088, 0.0), 0.082, 0.076));
    d = min(d, ip_sdBox2(pb - vec2(0.068, 0.0), vec2(0.022, 0.074)));
    d = min(d, ip_sdBox2(pb - vec2(0.148, 0.0), vec2(0.022, 0.074)));
  }

  return 1.0 - smoothstep(-aa, aa, d);
}
`,nr=`
attribute vec4 bake;
varying vec4 vBake;
varying vec3 vObj;
varying vec3 vObjN;
`,ir=`
vBake = bake;
vObj = position;
vObjN = objectNormal;
`;function Rg(){const t=document.createElement("canvas");t.width=1024,t.height=1715;const i=t.getContext("2d");i.fillStyle="#000000",i.fillRect(0,0,1024,1715),i.fillStyle="#ffffff",i.strokeStyle="#ffffff",i.textAlign="center",i.textBaseline="middle",i.save(),i.translate(1024*.5,1715*.34),i.beginPath(),i.moveTo(0,-68),i.bezierCurveTo(32,-88,92,-62,88,6),i.bezierCurveTo(84,72,46,118,22,114),i.bezierCurveTo(8,111,-8,111,-22,114),i.bezierCurveTo(-46,118,-84,72,-88,6),i.bezierCurveTo(-92,-62,-32,-88,0,-68),i.closePath(),i.fill(),i.fillStyle="#000000",i.beginPath(),i.arc(88,-8,38,0,Math.PI*2),i.fill(),i.fillStyle="#ffffff",i.beginPath(),i.moveTo(2,-82),i.bezierCurveTo(4,-124,42,-142,48,-138),i.bezierCurveTo(46,-104,24,-84,2,-82),i.closePath(),i.fill(),i.restore(),i.font='400 72px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',i.fillText("iPod",1024*.5,1715*.475),i.font='400 44px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',i.fillText("160GB",1024*.5,1715*.538),i.font='500 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',i.fillStyle="rgba(255,255,255,0.88)",i.fillText("Designed in California  ·  Assembled in China",1024*.5,1715*.785),i.font='400 15px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',i.fillStyle="rgba(255,255,255,0.75)",i.fillText("Model No: A1238   EMC 2173   Rated 5-30Vdc 1A Max",1024*.5,1715*.808),i.fillText("Serial No. 8K93821P9ZS   ·   TM and © Classic Studio",1024*.5,1715*.828);const r=Math.round(1715*.862),s=36,a=22,o=1024*.5-50,l=1024*.5+4,c=1024*.5+52;i.lineWidth=2.2,i.strokeStyle="rgba(255,255,255,0.78)",i.fillStyle="rgba(255,255,255,0.78)",i.textAlign="center",i.textBaseline="middle",i.strokeRect(o-s*.5,r-a*.5,s,a),i.font='600 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',i.fillText("FC",o,r+.5),i.font='600 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',i.fillText("CE",l,r+1),i.beginPath(),i.arc(c,r,a*.5,0,Math.PI*2),i.stroke(),i.font='600 12px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',i.fillText("!",c,r+.5);const h=new Nc(t);return h.colorSpace=It,h.minFilter=Pn,h.magFilter=vt,h.anisotropy=8,h.needsUpdate=!0,h}function Pg(){const n=new Me("#84868a"),e=n.clone();let t=.4,i=0;const r={value:e},s={value:t},a={value:i},o=Rg(),l=new Ji({color:new Me("#444649"),metalness:.74,roughness:.36,clearcoat:.1,clearcoatRoughness:.36,envMapIntensity:1.18});l.onBeforeCompile=d=>{d.uniforms.uShellColor=r,d.uniforms.uShellRough=s,d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
${nr}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${ir}`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uShellColor;
        uniform float uShellRough;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${er}
        ${tr}
        `).replace("#include <color_fragment>",`#include <color_fragment>
        // Dynamic anodized aluminum shell color
        diffuseColor.rgb = uShellColor;

        // Analytical per-pixel crevice AO around screen window, click wheel pocket, and parting seam
        float dScreen = ip_sdRoundBox(vObj.xy - vec2(0.0, ${q.SCREEN_CY.toFixed(4)}), vec2(${(q.SCREEN_OUTER_W*.5).toFixed(4)}, ${(q.SCREEN_OUTER_H*.5).toFixed(4)}), ${q.SCREEN_OUTER_R.toFixed(4)});
        float dWheel = length(vObj.xy - vec2(0.0, ${q.WHEEL_CY.toFixed(4)})) - ${q.WHEEL_RECESS_R.toFixed(4)};
        float screenRimAO = smoothstep(0.0, 0.08, max(dScreen, 0.0));
        float wheelRimAO = smoothstep(0.0, 0.09, max(dWheel, 0.0));
        float creviceAO = vBake.r * mix(0.76, 1.0, screenRimAO) * mix(0.78, 1.0, wheelRimAO);

        // Anodized micro-sparkle bead-blast tonal variation
        vec4 bead1 = ip_noised(vObj * 78.0);
        vec4 bead2 = ip_noised(vObj * 165.0 + vec3(4.2, 9.1, 2.3));
        float sparkle = bead1.x * 0.55 + bead2.x * 0.45;

        // Subtle curved edge-wear brightening along outer aluminum bevel
        float edgeWear = vBake.g * (0.06 + 0.05 * max(0.0, ip_fbm(vObj * 2.4)));
        // Fine skin-oil darkening near lower sides where fingers grip the iPod
        float gripOil = ip_smudge(vObj.xy, vec2(-2.35, -1.9), 0.25, vec2(0.95, 1.65), 11.0) * 0.42
                      + ip_smudge(vObj.xy, vec2(2.35, -1.6), -0.22, vec2(0.95, 1.65), 11.0) * 0.38;

        // Microscopic anodized wear scratches & dust
        float scr = ip_scratches(vObj.xy, 3.2, 11.7) * 0.22;
        float dust = ip_dust(vObj.xy, 14.0);

        diffuseColor.rgb *= (0.94 + 0.09 * sparkle);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.24 + vec3(0.035), edgeWear + scr * 0.6);
        diffuseColor.rgb *= (1.0 - gripOil * 0.09);
        diffuseColor.rgb *= mix(0.52, 1.0, creviceAO);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.77, 0.75), dust * 0.16);
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float rBead = ip_noised(vObj * 95.0).x * 0.045 + ip_noised(vObj * 190.0).x * 0.025;
        float rOil = ip_smudge(vObj.xy, vec2(-2.35, -1.9), 0.25, vec2(0.95, 1.65), 11.0) * 0.35
                   + ip_smudge(vObj.xy, vec2(2.35, -1.6), -0.22, vec2(0.95, 1.65), 11.0) * 0.32;
        float rScr = ip_scratches(vObj.xy, 3.2, 11.7);
        roughnessFactor = clamp(uShellRough + rBead - rOil * 0.07 - vBake.g * 0.035 - rScr * 0.12, 0.20, 0.58);
        `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        // Fine sandblasted anodized aluminum micro-grain normal perturbation
        vec3 nBead = ip_noised(vObj * 135.0).yzw * 0.011 + ip_noised(vObj * 260.0 + 7.3).yzw * 0.006;
        normal = normalize(normal + (viewMatrix * vec4(nBead, 0.0)).xyz);
        `)};const c=new Ji({color:new Me("#444649"),metalness:.74,roughness:.35,clearcoat:.11,clearcoatRoughness:.34,envMapIntensity:1.22});c.onBeforeCompile=d=>{d.uniforms.uShellColor=r,d.uniforms.uShellRough=s,d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
${nr}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${ir}`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uShellColor;
        uniform float uShellRough;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${er}
        ${tr}
        `).replace("#include <color_fragment>",`#include <color_fragment>
        diffuseColor.rgb = uShellColor * 0.96;
        float bead = ip_noised(vObj * 95.0).x * 0.06;
        // Center thumb polish slightly darkens & smooths the very center of the dish
        float thumb = exp(-dot(vObj.xy, vObj.xy) * 3.8);
        diffuseColor.rgb *= (0.97 + bead) * mix(0.6, 1.0, vBake.r);
        diffuseColor.rgb *= (1.0 - thumb * 0.05);
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float thumbR = exp(-dot(vObj.xy, vObj.xy) * 3.5);
        roughnessFactor = clamp(uShellRough - 0.01 - thumbR * 0.05 + ip_noised(vObj * 110.0).x * 0.03, 0.22, 0.52);
        `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 nBeadC = ip_noised(vObj * 145.0).yzw * 0.009;
        normal = normalize(normal + (viewMatrix * vec4(nBeadC, 0.0)).xyz);
        `)};const h=new Ji({color:new Me("#1b1c1f"),metalness:.02,roughness:.58,sheen:.12,sheenRoughness:.72,clearcoat:0,clearcoatRoughness:.65,envMapIntensity:.78});h.onBeforeCompile=d=>{d.uniforms.uWheelLight=a,d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
${nr}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${ir}`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uWheelLight;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${er}
        ${tr}
        ${Cg}
        `).replace("#include <color_fragment>",`#include <color_fragment>
        float r = length(vObj.xy);
        // Subtle crevice darkening right next to outer rim & center button gap
        float rimAO = smoothstep(0.0, 0.08, ${q.WHEEL_OUTER_R.toFixed(4)} - r)
                    * smoothstep(0.0, 0.08, r - ${q.WHEEL_INNER_R.toFixed(4)});
        float grain = ip_noised(vObj * 120.0).x * 0.04;
        // Circular thumb-scroll wear ring around mid-radius (r ~ 1.40 cm)
        float track = exp(-pow((r - 1.38) / 0.36, 2.0));
        float oil = track * (0.28 + 0.18 * ip_noised(vec3(vObj.xy * 2.2, 0.5)).x);
        float dust = ip_dust(vObj.xy, 16.0);

        // Dark matte polycarbonate wheel OR classic Apple white polycarbonate wheel
        vec3 darkPoly = vec3(0.022, 0.023, 0.026) * (0.94 + grain) * mix(0.68, 1.0, rimAO);
        vec3 lightPoly = vec3(0.76, 0.77, 0.79) * (0.97 + grain * 0.5) * mix(0.84, 1.0, rimAO);
        vec3 poly = mix(darkPoly, lightPoly, uWheelLight);
        poly = mix(poly, poly * mix(0.88, 0.96, uWheelLight), oil * 0.32);

        // Crisp silkscreened legends (white ink on dark wheel, satin gray ink on white wheel)
        float aa = max(fwidth(vObj.x), fwidth(vObj.y)) * 1.15;
        float ink = step(-0.002, vObj.z) * ip_wheelIcons(vObj.xy, max(aa, 0.004));
        vec3 inkCol = mix(vec3(0.84, 0.85, 0.87), vec3(0.24, 0.25, 0.28), uWheelLight);

        diffuseColor.rgb = mix(poly, inkCol, ink);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.69, 0.67), dust * 0.14 * (1.0 - ink) * (1.0 - uWheelLight * 0.6));
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float rW = length(vObj.xy);
        float trackW = exp(-pow((rW - 1.38) / 0.36, 2.0));
        float aaR = max(fwidth(vObj.x), fwidth(vObj.y)) * 1.15;
        float inkR = step(-0.002, vObj.z) * ip_wheelIcons(vObj.xy, max(aaR, 0.004));
        float grainR = ip_noised(vObj * 140.0).x * 0.04;
        // Thumbs polish the circular scroll track slightly smoother; ink is slightly crisper
        roughnessFactor = clamp(0.58 + grainR - trackW * 0.13 - inkR * 0.12, 0.30, 0.72);
        `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        // Subtle matte polycarbonate micro-pebble normal
        vec3 nPebble = ip_noised(vObj * 180.0).yzw * 0.009;
        normal = normalize(normal + (viewMatrix * vec4(nPebble, 0.0)).xyz);
        `)};const u=new Ji({color:new Me("#eceef2"),metalness:.975,roughness:.062,clearcoat:.14,clearcoatRoughness:.06,envMapIntensity:1.12});u.onBeforeCompile=d=>{d.uniforms.tEtch={value:o},d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
${nr}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${ir}`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
        uniform sampler2D tEtch;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${er}
        ${tr}
        `).replace("#include <color_fragment>",`#include <color_fragment>
        // Map back face object XY to laser-etching UVs (flipped X because viewing from -Z)
        vec2 eUv = vec2(-vObj.x / ${q.W.toFixed(4)} + 0.5, vObj.y / ${q.H.toFixed(4)} + 0.5);
        float onBack = smoothstep(-0.35, -0.75, vObjN.z)
                     * step(0.02, eUv.x) * step(eUv.x, 0.98)
                     * step(0.02, eUv.y) * step(eUv.y, 0.98);
        float etch = texture2D(tEtch, eUv).r * onBack;

        // Mirror stainless steel with subtle warm chrome tint + laser-etched frosted markings
        vec3 steel = vec3(0.84, 0.85, 0.87) * mix(0.42, 1.0, vBake.r);
        vec3 frosted = vec3(0.42, 0.43, 0.45);
        diffuseColor.rgb = mix(steel, frosted, etch * 0.72);
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        vec2 eUvR = vec2(-vObj.x / ${q.W.toFixed(4)} + 0.5, vObj.y / ${q.H.toFixed(4)} + 0.5);
        float onBackR = smoothstep(-0.35, -0.75, vObjN.z)
                      * step(0.02, eUvR.x) * step(eUvR.x, 0.98)
                      * step(0.02, eUvR.y) * step(eUvR.y, 0.98);
        float etchR = texture2D(tEtch, eUvR).r * onBackR;

        // Iconic iPod Classic mirror-back micro-scratches & faint finger smudges!
        float hairlines = ip_scratches(vObj.xy, 2.2, 3.1) * 0.7
                        + ip_scratches(vObj.xy * 1.4, 4.5, 19.4) * 0.45;
        float smudges = ip_smudge(vObj.xy, vec2(0.85, -1.2), 0.4, vec2(1.3, 1.8), 10.0) * 0.35
                      + ip_smudge(vObj.xy, vec2(-1.1, 0.9), -0.5, vec2(1.4, 1.5), 9.0) * 0.28;

        roughnessFactor = clamp(0.048 + hairlines * 0.14 + smudges * 0.11 + etchR * 0.44, 0.035, 0.62);
        `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        // Microscopic polish wave + hairline scratch glint on chrome
        vec3 nChrome = ip_noised(vObj * 1.6).yzw * 0.0025;
        float hGrad = ip_scratches(vObj.xy + vec2(0.004, 0.0), 2.2, 3.1) - ip_scratches(vObj.xy, 2.2, 3.1);
        normal = normalize(normal + (viewMatrix * vec4(nChrome + vec3(hGrad * 0.04, 0.0, 0.0), 0.0)).xyz);
        `)};const f=new or({color:new Me("#050506"),roughness:.18,metalness:.05}),p=new Ji({color:new Me("#000000"),metalness:0,roughness:.04,ior:1.48,reflectivity:.52,clearcoat:.42,clearcoatRoughness:.04,transparent:!0,opacity:.015,depthWrite:!1,blending:cc,blendSrc:hc,blendDst:ms,envMapIntensity:.36});p.onBeforeCompile=d=>{d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
${nr}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${ir}`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${er}
        ${tr}
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float gSmudge = ip_smudge(vObj.xy, vec2(1.1, 2.2), 0.35, vec2(1.2, 1.0), 12.0) * 0.25
                      + ip_smudge(vObj.xy, vec2(-1.4, 3.1), -0.4, vec2(1.0, 1.2), 11.0) * 0.20;
        float gScr = ip_scratches(vObj.xy, 3.5, 42.1) * 0.22;
        roughnessFactor = clamp(0.022 + gSmudge * 0.14 + gScr * 0.12, 0.015, 0.35);
        `).replace("#include <dithering_fragment>",`
        // Faint dust speck glints on the glass lens
        float gDust = ip_dust(vObj.xy, 18.0);
        gl_FragColor.rgb += vec3(0.32, 0.31, 0.30) * gDust * 0.22;
        #include <dithering_fragment>
        `)};const g=new or({color:new Me("#0b0c0e"),roughness:.72,metalness:.1}),v=new or({color:new Me("#8c9096"),roughness:.26,metalness:.92}),m=new or({color:new Me("#ff6b1a"),roughness:.35,metalness:0});return{front:l,center:c,wheel:h,back:u,mask:f,lens:p,darkRecess:g,metalTrim:v,holdOrange:m,setAppearance(d,M,E=.38){n.set(d),i=M?1:0,t=E},setGlassGlare(d){const M=Math.max(0,Math.min(1.5,d));p.envMapIntensity=M*.95,p.clearcoat=Math.min(1,M*1.05),p.reflectivity=Math.min(1,M*1.1),p.opacity=Math.min(.08,M*.04)},stepTransition(d){const M=1-Math.exp(-Math.min(d,.05)*9.5);e.lerp(n,M),s.value+=(t-s.value)*M,a.value+=(i-a.value)*M}}}const rs=5;class Lg{constructor(e,t,i){$(this,"sceneRT");$(this,"mips",[]);$(this,"quadScene",new Cr);$(this,"quadCam",new zi(-1,1,1,-1,0,1));$(this,"quadMesh");$(this,"prefilterMat");$(this,"downMat");$(this,"upMat");$(this,"finalMat");this.renderer=e,this.sceneRT=new Jt(t,i,{type:li,format:Ft,minFilter:vt,magFilter:vt,samples:4});let r=Math.max(2,Math.floor(t/2)),s=Math.max(2,Math.floor(i/2));for(let o=0;o<rs;o++)this.mips.push(new Jt(r,s,{type:li,format:Ft,minFilter:vt,magFilter:vt,depthBuffer:!1,stencilBuffer:!1})),r=Math.max(2,Math.floor(r/2)),s=Math.max(2,Math.floor(s/2));const a=`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`;this.prefilterMat=new wt({uniforms:{tInput:{value:this.sceneRT.texture},uTexel:{value:new se(1/t,1/i)}},vertexShader:a,fragmentShader:`
        uniform sampler2D tInput;
        uniform vec2 uTexel;
        varying vec2 vUv;
        vec3 karis(vec3 c) {
          float l = max(c.r, max(c.g, c.b));
          return c / (1.0 + l);
        }
        void main() {
          vec2 d = uTexel;
          vec3 c0 = karis(texture2D(tInput, vUv + vec2(-d.x, -d.y)).rgb);
          vec3 c1 = karis(texture2D(tInput, vUv + vec2( d.x, -d.y)).rgb);
          vec3 c2 = karis(texture2D(tInput, vUv + vec2(-d.x,  d.y)).rgb);
          vec3 c3 = karis(texture2D(tInput, vUv + vec2( d.x,  d.y)).rgb);
          vec3 avg = (c0 + c1 + c2 + c3) * 0.25;
          float lum = max(avg.r, max(avg.g, avg.b));
          float knee = smoothstep(1.08, 1.65, lum);
          gl_FragColor = vec4(avg * knee, 1.0);
        }`,depthTest:!1,depthWrite:!1}),this.downMat=new wt({uniforms:{tInput:{value:null},uTexel:{value:new se(1,1)}},vertexShader:a,fragmentShader:`
        uniform sampler2D tInput;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec2 d = uTexel;
          vec3 c = texture2D(tInput, vUv).rgb * 0.5;
          c += (texture2D(tInput, vUv + vec2(-d.x, -d.y)).rgb
              + texture2D(tInput, vUv + vec2( d.x, -d.y)).rgb
              + texture2D(tInput, vUv + vec2(-d.x,  d.y)).rgb
              + texture2D(tInput, vUv + vec2( d.x,  d.y)).rgb) * 0.125;
          gl_FragColor = vec4(c, 1.0);
        }`,depthTest:!1,depthWrite:!1}),this.upMat=new wt({uniforms:{tLow:{value:null},uTexel:{value:new se(1,1)}},vertexShader:a,fragmentShader:`
        uniform sampler2D tLow;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec2 d = uTexel * 1.4;
          vec3 tent = texture2D(tLow, vUv).rgb * 4.0;
          tent += (texture2D(tLow, vUv + vec2(-d.x, 0.0)).rgb
                 + texture2D(tLow, vUv + vec2( d.x, 0.0)).rgb
                 + texture2D(tLow, vUv + vec2(0.0, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2(0.0,  d.y)).rgb) * 2.0;
          tent += (texture2D(tLow, vUv + vec2(-d.x, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2( d.x, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2(-d.x,  d.y)).rgb
                 + texture2D(tLow, vUv + vec2( d.x,  d.y)).rgb);
          gl_FragColor = vec4(tent / 16.0, 1.0);
        }`,blending:Ma,transparent:!0,depthTest:!1,depthWrite:!1}),this.finalMat=new wt({uniforms:{tScene:{value:this.sceneRT.texture},tBloom:{value:this.mips[0].texture},uBloomStrength:{value:.032},uTime:{value:0}},vertexShader:a,fragmentShader:`
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform float uBloomStrength;
        uniform float uTime;
        varying vec2 vUv;

        // Khronos PBR Neutral tone mapping for clean product photography colors
        vec3 pbrNeutral(vec3 color) {
          const float startCompression = 0.8 - 0.04;
          const float desaturation = 0.15;
          float x = min(color.r, min(color.g, color.b));
          float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
          color -= offset;
          float peak = max(color.r, max(color.g, color.b));
          if (peak < startCompression) return color;
          float d = 1.0 - startCompression;
          float newPeak = 1.0 - d * d / (peak + d - startCompression);
          color *= newPeak / peak;
          float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
          return mix(color, vec3(newPeak), g);
        }

        // Interleaved gradient noise for banding-free studio film grain
        float ign(vec2 p) {
          return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
        }

        void main() {
          vec3 col = texture2D(tScene, vUv).rgb;
          vec3 bloom = texture2D(tBloom, vUv).rgb;
          col += bloom * uBloomStrength;

          // Neutral filmic tone mapping
          col = pbrNeutral(max(col, vec3(0.0)));

          // Gentle studio vignette
          vec2 q = vUv - 0.5;
          float vig = 1.0 - dot(q, q) * 0.24;
          col *= vig;

          // Linear -> sRGB
          col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

          // Subtle photographic film grain + 8-bit dither
          float n = ign(gl_FragCoord.xy + fract(uTime * 17.3) * 64.0) - 0.5;
          col += n * (1.6 / 255.0);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }`,depthTest:!1,depthWrite:!1}),this.quadMesh=new nt(new Nn(2,2),this.finalMat),this.quadScene.add(this.quadMesh)}setBloom(e){this.finalMat.uniforms.uBloomStrength.value=Math.max(0,Math.min(.25,e))}resize(e,t){this.sceneRT.setSize(e,t),this.prefilterMat.uniforms.uTexel.value.set(1/e,1/t);let i=Math.max(2,Math.floor(e/2)),r=Math.max(2,Math.floor(t/2));for(let s=0;s<rs;s++)this.mips[s].setSize(i,r),i=Math.max(2,Math.floor(i/2)),r=Math.max(2,Math.floor(r/2))}render(e,t,i){this.renderer.setRenderTarget(this.sceneRT),this.renderer.clear(),this.renderer.render(e,t),this.quadMesh.material=this.prefilterMat,this.prefilterMat.uniforms.tInput.value=this.sceneRT.texture,this.renderer.setRenderTarget(this.mips[0]),this.renderer.render(this.quadScene,this.quadCam),this.quadMesh.material=this.downMat;for(let s=1;s<rs;s++){const a=this.mips[s-1];this.downMat.uniforms.tInput.value=a.texture,this.downMat.uniforms.uTexel.value.set(1/a.width,1/a.height),this.renderer.setRenderTarget(this.mips[s]),this.renderer.render(this.quadScene,this.quadCam)}const r=this.renderer.autoClear;this.renderer.autoClear=!1,this.quadMesh.material=this.upMat;for(let s=rs-1;s>0;s--){const a=this.mips[s],o=this.mips[s-1];this.upMat.uniforms.tLow.value=a.texture,this.upMat.uniforms.uTexel.value.set(1/a.width,1/a.height),this.renderer.setRenderTarget(o),this.renderer.render(this.quadScene,this.quadCam)}this.renderer.autoClear=r,this.quadMesh.material=this.finalMat,this.finalMat.uniforms.tBloom.value=this.mips[0].texture,this.finalMat.uniforms.uTime.value=i,this.renderer.setRenderTarget(null),this.renderer.render(this.quadScene,this.quadCam)}}const Tn=Math.PI*2,Ti=.88;class Ig{constructor(){$(this,"yaw",0);$(this,"pitch",0);$(this,"vy",0);$(this,"vp",0);$(this,"ty",0);$(this,"tp",0);$(this,"tvy",0);$(this,"tvp",0);$(this,"dragging",!1);$(this,"flippedToBack",!1);$(this,"idle",10);$(this,"leanX",0);$(this,"leanY",0);$(this,"lx",0);$(this,"ly",0);$(this,"t",0);$(this,"wheelTiltX",0);$(this,"wheelTiltY",0);$(this,"targetWheelX",0);$(this,"targetWheelY",0);$(this,"centerPress",0);$(this,"targetCenterPress",0);$(this,"out",{yaw:0,pitch:0,roll:0})}grab(){this.dragging=!0,this.tvy=0,this.tvp=0,this.idle=0}drag(e,t){this.ty+=e,this.tp=Math.max(-Ti,Math.min(Ti,this.tp+t)),this.idle=0}release(e,t){this.dragging=!1,this.tvy=Math.max(-22,Math.min(22,e)),this.tvp=Math.max(-8,Math.min(8,t)),this.idle=0;const i=(this.ty%Tn+Tn)%Tn;this.flippedToBack=i>Math.PI*.5&&i<Math.PI*1.5}toggleFlip(){this.flippedToBack=!this.flippedToBack,this.tvy=0,this.tvp=0;const e=Math.round(this.ty/Tn)*Tn;this.ty=this.flippedToBack?e+Math.PI:e,this.tp=0,this.idle=0}resetView(){this.flippedToBack=!1,this.tvy=0,this.tvp=0,this.ty=Math.round(this.ty/Tn)*Tn,this.tp=0,this.idle=10}kick(e,t){this.vy+=e,this.vp+=t}pressWheel(e){this.targetWheelX=0,this.targetWheelY=0,this.targetCenterPress=0,e==="top"?(this.targetWheelX=-.017,this.kick(0,-.22)):e==="bottom"?(this.targetWheelX=.017,this.kick(0,.22)):e==="left"?(this.targetWheelY=-.017,this.kick(-.22,0)):e==="right"?(this.targetWheelY=.017,this.kick(.22,0)):e==="center"&&(this.targetCenterPress=.022,this.kick(0,.14))}update(e){const t=Math.min(e,.05);if(this.t+=t,!this.dragging){this.idle+=t,this.ty+=this.tvy*t,this.tp+=this.tvp*t;const f=Math.exp(-t*3);if(this.tvy*=f,this.tvp*=f,this.tp>Ti?(this.tp=Ti,this.tvp=0):this.tp<-Ti&&(this.tp=-Ti,this.tvp=0),this.idle>2.4){const p=1-Math.exp(-t*2.4*Math.min(1,(this.idle-2.4)*1.4)),v=Math.round((this.ty-(this.flippedToBack?Math.PI:0))/Tn)*Tn+(this.flippedToBack?Math.PI:0);this.ty+=(v-this.ty)*p,this.tp+=(0-this.tp)*p}}const i=Math.max(1,Math.ceil(t/(1/240))),r=t/i,s=165,a=18.5;for(let f=0;f<i;f++){const p=(this.ty-this.yaw)*s-this.vy*a,g=(this.tp-this.pitch)*s-this.vp*a;this.vy+=p*r,this.vp+=g*r,this.yaw+=this.vy*r,this.pitch+=this.vp*r}const o=1-Math.exp(-t*7);this.lx+=(this.leanX-this.lx)*o,this.ly+=(this.leanY-this.ly)*o;const l=Math.sin(this.t*.72)*.022,c=Math.sin(this.t*.51+1.3)*.014,h=Math.sin(this.t*.42+.5)*.008;this.out.yaw=this.yaw+this.lx*.075+l,this.out.pitch=this.pitch+this.ly*.055+c,this.out.roll=h-this.lx*.015;const u=1-Math.exp(-t*26);this.wheelTiltX+=(this.targetWheelX-this.wheelTiltX)*u,this.wheelTiltY+=(this.targetWheelY-this.wheelTiltY)*u,this.centerPress+=(this.targetCenterPress-this.centerPress)*u}}const tc=new Map;function ko(n){let e=n>>>0;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function rr(n,e=320){const t=`${n}:${e}`,i=tc.get(t);if(i)return i;const r=document.createElement("canvas");r.width=e,r.height=e;const s=r.getContext("2d");switch(n){case"day-and-age":Dg(s,e);break;case"midnight-drive":Ug(s,e);break;case"tokyo-rain":Ng(s,e);break;case"golden-hour":Fg(s,e);break;case"french-touch":Og(s,e);break;case"orbital-drift":Bg(s,e);break;case"velvet-rhodes":kg(s,e);break;case"pixel-arcade":zg(s,e);break;case"bossa-antigua":Hg(s,e);break;case"backbay-lounge":Gg(s,e);break;case"space-jazz":Vg(s,e);break;case"cipher2":Wg(s,e);break;case"local-forecast":Xg(s,e);break;case"jazz-brunch":qg(s,e);break;case"vibing-over-venus":Yg(s,e);break;case"wallpaper":Kg(s,e);break;case"gymnopedie":$g(s,e);break;case"apero-hour":Zg(s,e);break;case"airport-lounge":jg(s,e);break;case"george-street":Jg(s,e);break;case"come-inside":Qg(s,e);break;case"perfect":ev(s,e);break;case"secret-things":tv(s,e);break;case"bloom":nv(s,e);break;case"show-me":iv(s,e);break;default:rv(s,e,n);break}return tc.set(t,r),r}function Dg(n,e){const t=ko(20081124),i=n.createLinearGradient(0,0,0,e);i.addColorStop(0,"#101438"),i.addColorStop(.28,"#38307a"),i.addColorStop(.55,"#a865b5"),i.addColorStop(.72,"#f2d9e4"),i.addColorStop(.76,"#2a1214"),i.addColorStop(1,"#8d321c"),n.fillStyle=i,n.fillRect(0,0,e,e);const r=e*.48,s=e*.29,a=e*.16,o=Math.max(4,Math.floor(e/52));for(let l=0;l<e;l+=o)for(let c=0;c<e;c+=o){const h=c+(t()-.5)*o*.65,u=l+(t()-.5)*o*.65,f=h-r,p=u-s,g=Math.hypot(f,p),v=e*.72+Math.sin(h*.045)*e*.028+Math.cos(h*.11)*e*.016,m=o*(.38+t()*.22);let d;if(u>v){const M=(u-v)/(e-v),E=t();M<.25&&E<.55?d="#1e0d12":E<.28?d="#e9c548":E<.56?d="#c9492a":E<.78?d="#7e2226":d="#f0a650"}else if(g<a)d=t()<.7?"#fbf8f4":"#e6dcf0";else if(g<a*1.9){const M=(g-a)/(a*.9);d=t()<.5?M<.5?"#c6b0e8":"#7a68b8":"#9c86d4"}else if(u>e*.56)d=t()<.45?"#f4dce6":t()<.75?"#d98cc4":"#b268b8";else{const M=t();M>.96?d="#ffffff":M>.7?d="#4c4696":M>.35?d="#262562":d="#141540"}n.fillStyle=d,n.beginPath(),n.arc(h,u,m,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(12, 8, 24, 0.32)",n.lineWidth=.7,n.stroke()}n.save(),n.textAlign="center",n.textBaseline="middle",n.shadowColor="rgba(30, 10, 50, 0.55)",n.shadowBlur=10,n.fillStyle="rgba(255, 244, 252, 0.94)",n.font=`900 ${Math.round(e*.14)}px "Helvetica Neue", Arial, sans-serif`,n.fillText("LIGHTS",e*.5,e*.5),n.font=`600 ${Math.round(e*.056)}px "Helvetica Neue", Arial, sans-serif`,n.fillStyle="rgba(255, 248, 250, 0.92)",n.fillText("DAY & AGE",e*.5,e*.625),n.restore()}function Ug(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#09071a"),t.addColorStop(.45,"#2b1055"),t.addColorStop(.62,"#d53f8c"),t.addColorStop(.64,"#120826"),t.addColorStop(1,"#050410"),n.fillStyle=t,n.fillRect(0,0,e,e);const i=n.createLinearGradient(0,e*.22,0,e*.62);i.addColorStop(0,"#fff275"),i.addColorStop(.5,"#ff7b54"),i.addColorStop(1,"#ff2e93"),n.fillStyle=i,n.beginPath(),n.arc(e*.5,e*.45,e*.22,0,Math.PI*2),n.fill(),n.fillStyle="#240d44";for(let s=0;s<6;s++){const a=e*(.46+s*.032);n.fillRect(e*.24,a,e*.52,e*(.008+s*.003))}n.strokeStyle="#00f0ff",n.lineWidth=1.4;const r=e*.64;for(let s=-8;s<=8;s++)n.beginPath(),n.moveTo(e*.5+s*e*.035,r),n.lineTo(e*.5+s*e*.22,e),n.stroke();for(let s=1;s<=7;s++){const a=Math.pow(s/7,1.8),o=r+a*(e-r);n.beginPath(),n.moveTo(0,o),n.lineTo(e,o),n.stroke()}n.fillStyle="#ffffff",n.textAlign="center",n.font=`700 ${Math.round(e*.075)}px "Helvetica Neue", sans-serif`,n.fillText("MIDNIGHT DRIVE",e*.5,e*.14)}function Ng(n,e){const t=ko(404),i=n.createLinearGradient(0,0,0,e);i.addColorStop(0,"#0d1b2a"),i.addColorStop(.6,"#1b3a4b"),i.addColorStop(1,"#09111a"),n.fillStyle=i,n.fillRect(0,0,e,e);const r=["rgba(255,95,126,0.45)","rgba(84,214,255,0.42)","rgba(255,214,102,0.42)","rgba(182,126,255,0.35)"];for(let s=0;s<36;s++)n.fillStyle=r[s%r.length],n.beginPath(),n.arc(t()*e,t()*e*.85,e*(.03+t()*.075),0,Math.PI*2),n.fill();n.strokeStyle="rgba(215, 240, 255, 0.28)",n.lineWidth=1.2;for(let s=0;s<90;s++){const a=t()*e,o=t()*e;n.beginPath(),n.moveTo(a,o),n.lineTo(a-e*.025,o+e*.09),n.stroke()}n.strokeStyle="rgba(255,255,255,0.72)",n.lineWidth=2,n.strokeRect(e*.14,e*.34,e*.72,e*.32),n.fillStyle="#ffffff",n.textAlign="center",n.font=`700 ${Math.round(e*.085)}px "Helvetica Neue", sans-serif`,n.fillText("TOKYO RAIN",e*.5,e*.49),n.font=`400 ${Math.round(e*.042)}px "Helvetica Neue", sans-serif`,n.fillStyle="rgba(255,255,255,0.78)",n.fillText("KURO & TAPE · 2:14 AM",e*.5,e*.58)}function Fg(n,e){const t=n.createLinearGradient(0,0,e*.4,e);t.addColorStop(0,"#ffecd2"),t.addColorStop(.42,"#fcb69f"),t.addColorStop(.72,"#e07a5f"),t.addColorStop(1,"#3d405b"),n.fillStyle=t,n.fillRect(0,0,e,e),n.fillStyle="#fff9ec",n.beginPath(),n.arc(e*.65,e*.38,e*.17,0,Math.PI*2),n.fill(),n.fillStyle="#8b5e6b",n.beginPath(),n.moveTo(0,e*.72),n.quadraticCurveTo(e*.35,e*.55,e,e*.68),n.lineTo(e,e),n.lineTo(0,e),n.fill(),n.fillStyle="#2b2d42",n.beginPath(),n.moveTo(0,e*.8),n.quadraticCurveTo(e*.65,e*.66,e,e*.82),n.lineTo(e,e),n.lineTo(0,e),n.fill(),n.strokeStyle="rgba(255,255,255,0.82)",n.lineWidth=e*.045,n.strokeRect(e*.022,e*.022,e*.956,e*.956),n.fillStyle="#ffffff",n.textAlign="left",n.font=`700 ${Math.round(e*.08)}px Georgia, serif`,n.fillText("Golden",e*.11,e*.22),n.fillText("Hour",e*.11,e*.31)}function Og(n,e){n.fillStyle="#0c0d12",n.fillRect(0,0,e,e);const t=["#ff3b6b","#ff9f1c","#ffe66d","#2ec4b6","#4cc9f0","#9b5de5"];for(let r=0;r<6;r++)n.fillStyle=t[r],n.fillRect(e*(.12+r*.13),e*.22,e*.1,e*.56);const i=n.createLinearGradient(0,0,e,e);i.addColorStop(0,"rgba(255,255,255,0.28)"),i.addColorStop(.48,"rgba(255,255,255,0.02)"),i.addColorStop(.5,"rgba(0,0,0,0.35)"),i.addColorStop(1,"rgba(0,0,0,0.15)"),n.fillStyle=i,n.fillRect(0,0,e,e),n.fillStyle="#0c0d12",n.fillRect(e*.1,e*.41,e*.8,e*.18),n.fillStyle="#ffffff",n.textAlign="center",n.font=`800 italic ${Math.round(e*.082)}px "Helvetica Neue", sans-serif`,n.fillText("DISCOVERY",e*.5,e*.525)}function Bg(n,e){const t=n.createRadialGradient(e*.35,e*.35,e*.05,e*.5,e*.5,e*.78);t.addColorStop(0,"#1e3c72"),t.addColorStop(.55,"#0f172a"),t.addColorStop(1,"#020617"),n.fillStyle=t,n.fillRect(0,0,e,e),n.strokeStyle="rgba(147, 197, 253, 0.38)",n.lineWidth=1.5;for(let r=1;r<=5;r++)n.beginPath(),n.ellipse(e*.5,e*.52,e*(.14+r*.075),e*(.06+r*.032),-.32,0,Math.PI*2),n.stroke();const i=n.createRadialGradient(e*.44,e*.44,e*.02,e*.5,e*.52,e*.17);i.addColorStop(0,"#e0f2fe"),i.addColorStop(.5,"#38bdf8"),i.addColorStop(1,"#0c4a6e"),n.fillStyle=i,n.beginPath(),n.arc(e*.5,e*.52,e*.16,0,Math.PI*2),n.fill(),n.fillStyle="#e0f2fe",n.textAlign="center",n.font=`300 ${Math.round(e*.064)}px "Helvetica Neue", sans-serif`,n.fillText("O R B I T A L",e*.5,e*.16)}function kg(n,e){n.fillStyle="#1b1412",n.fillRect(0,0,e,e),n.fillStyle="#c97b36",n.fillRect(e*.08,e*.08,e*.56,e*.84),n.fillStyle="#255c99",n.beginPath(),n.arc(e*.68,e*.56,e*.25,0,Math.PI*2),n.fill(),n.fillStyle="#f2e8cf",n.fillRect(e*.16,e*.64,e*.68,e*.035),n.fillStyle="#f8f4ec",n.textAlign="left",n.font=`800 ${Math.round(e*.095)}px "Helvetica Neue", sans-serif`,n.fillText("VELVET",e*.13,e*.26),n.fillText("TRIO",e*.13,e*.37),n.font=`500 ${Math.round(e*.044)}px "Helvetica Neue", sans-serif`,n.fillStyle="#1b1412",n.fillText("LATE NIGHT RHODES",e*.13,e*.45)}function zg(n,e){n.fillStyle="#141129",n.fillRect(0,0,e,e);const t=16,i=e/t,r=["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],s=ko(8080);for(let a=0;a<t;a++)for(let o=0;o<t;o++){const l=Math.abs(o-7.5),c=Math.abs(a-7.5);l+c<5.2?(n.fillStyle=r[(o+a)%r.length],n.fillRect(o*i+1,a*i+1,i-2,i-2)):s()>.86&&(n.fillStyle="rgba(255,255,255,0.65)",n.fillRect(o*i+i*.35,a*i+i*.35,i*.3,i*.3))}n.fillStyle="#ffffff",n.textAlign="center",n.font=`700 ${Math.round(e*.068)}px monospace`,n.fillText("POCKET 8-BIT",e*.5,e*.88)}function Hg(n,e){n.fillStyle="#f4ead5",n.fillRect(0,0,e,e),n.fillStyle="#d95d39",n.beginPath(),n.arc(e*.64,e*.42,e*.28,0,Math.PI*2),n.fill(),n.fillStyle="#2a7f76",n.beginPath(),n.moveTo(0,e*.66),n.bezierCurveTo(e*.3,e*.56,e*.65,e*.78,e,e*.62),n.lineTo(e,e),n.lineTo(0,e),n.closePath(),n.fill(),n.fillStyle="#1b3a4b",n.fillRect(e*.08,e*.12,e*.18,e*.52),n.fillStyle="#1e1b18",n.textAlign="left",n.font=`800 ${Math.round(e*.095)}px "Helvetica Neue", sans-serif`,n.fillText("BOSSA",e*.1,e*.8),n.fillStyle="#f4ead5",n.font=`600 ${Math.round(e*.056)}px "Helvetica Neue", sans-serif`,n.fillText("ANTIGUA · KEVIN MACLEOD",e*.1,e*.89)}function Gg(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#0c1220"),t.addColorStop(.55,"#1d2d44"),t.addColorStop(.75,"#744253"),t.addColorStop(1,"#12101a"),n.fillStyle=t,n.fillRect(0,0,e,e);const i=[.22,.34,.18,.42,.28,.38,.24,.32];n.fillStyle="#090d16";const r=e/i.length;i.forEach((s,a)=>{n.fillRect(a*r+3,e*(.72-s),r-6,e*s)}),n.fillStyle="#f6bd60";for(let s=0;s<8;s++)for(let a=0;a<4;a++)(s+a)%2===0&&n.fillRect(s*r+10,e*(.7-i[s])+10+a*14,r*.22,6);n.fillStyle="#f7ede2",n.textAlign="center",n.font=`300 ${Math.round(e*.078)}px Georgia, serif`,n.fillText("BACKBAY",e*.5,e*.18),n.font=`700 ${Math.round(e*.064)}px "Helvetica Neue", sans-serif`,n.fillStyle="#f6bd60",n.fillText("LOUNGE",e*.5,e*.27)}function Vg(n,e){const t=n.createRadialGradient(e*.5,e*.45,e*.05,e*.5,e*.5,e*.72);t.addColorStop(0,"#2b1954"),t.addColorStop(.6,"#100c24"),t.addColorStop(1,"#05040d"),n.fillStyle=t,n.fillRect(0,0,e,e),n.strokeStyle="rgba(255, 209, 102, 0.55)",n.lineWidth=2;for(let i=0;i<3;i++)n.beginPath(),n.ellipse(e*.5,e*.48,e*.36,e*.12,i*Math.PI/3,0,Math.PI*2),n.stroke();n.fillStyle="#ffd166",n.beginPath(),n.arc(e*.5,e*.48,e*.13,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.textAlign="center",n.font=`800 ${Math.round(e*.082)}px "Helvetica Neue", sans-serif`,n.fillText("SPACE JAZZ",e*.5,e*.84)}function Wg(n,e){n.fillStyle="#0d1321",n.fillRect(0,0,e,e),n.fillStyle="#e63946",n.beginPath(),n.moveTo(0,0),n.lineTo(e*.72,0),n.lineTo(e*.3,e),n.lineTo(0,e),n.closePath(),n.fill(),n.fillStyle="#38bdf8",n.beginPath(),n.arc(e*.66,e*.54,e*.22,0,Math.PI*2),n.fill(),n.fillStyle="#0d1321",n.beginPath(),n.arc(e*.66,e*.54,e*.09,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.textAlign="left",n.font=`900 ${Math.round(e*.115)}px "Helvetica Neue", sans-serif`,n.fillText("CIPHER",e*.09,e*.26),n.font=`600 ${Math.round(e*.048)}px "Helvetica Neue", sans-serif`,n.fillStyle="rgba(255,255,255,0.85)",n.fillText("DIGITAL PULSE",e*.09,e*.35)}function Xg(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#1d3557"),t.addColorStop(.45,"#457b9d"),t.addColorStop(.72,"#a8dadc"),t.addColorStop(1,"#f1faee"),n.fillStyle=t,n.fillRect(0,0,e,e),["#ffb703","#fb8500","#219ebc","#8ecae6"].forEach((r,s)=>{n.fillStyle=r,n.fillRect(e*.1,e*(.52+s*.075),e*(.8-s*.12),e*.045)}),n.fillStyle="#ffffff",n.textAlign="left",n.font=`800 ${Math.round(e*.08)}px "Helvetica Neue", sans-serif`,n.fillText("LOCAL",e*.1,e*.24),n.fillText("FORECAST",e*.1,e*.34),n.font=`500 ${Math.round(e*.042)}px "Helvetica Neue", sans-serif`,n.fillStyle="rgba(255,255,255,0.85)",n.fillText("SLOWER · AMBIENT LOUNGE",e*.1,e*.43)}function qg(n,e){n.fillStyle="#fbf3e4",n.fillRect(0,0,e,e),n.fillStyle="#e09f3e",n.beginPath(),n.arc(e*.5,e*.45,e*.3,0,Math.PI*2),n.fill(),n.fillStyle="#335c67",n.fillRect(0,e*.68,e,e*.32),n.fillStyle="#fff8ee",n.beginPath(),n.arc(e*.5,e*.48,e*.14,0,Math.PI),n.fill(),n.fillRect(e*.36,e*.38,e*.28,e*.1),n.fillStyle="#fbf3e4",n.textAlign="center",n.font=`800 ${Math.round(e*.085)}px "Helvetica Neue", sans-serif`,n.fillText("JAZZ BRUNCH",e*.5,e*.82),n.font=`500 ${Math.round(e*.044)}px "Helvetica Neue", sans-serif`,n.fillStyle="rgba(251,243,228,0.82)",n.fillText("SUNDAY CAFE · KEVIN MACLEOD",e*.5,e*.9)}function Yg(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#ff9a9e"),t.addColorStop(.5,"#a18cd1"),t.addColorStop(1,"#2c1e4a"),n.fillStyle=t,n.fillRect(0,0,e,e);const i=n.createRadialGradient(e*.42,e*.38,e*.03,e*.5,e*.46,e*.24);i.addColorStop(0,"#fff5eb"),i.addColorStop(.55,"#f6b8a8"),i.addColorStop(1,"#c06c84"),n.fillStyle=i,n.beginPath(),n.arc(e*.5,e*.46,e*.22,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(255, 255, 255, 0.72)",n.lineWidth=3,n.beginPath(),n.ellipse(e*.5,e*.48,e*.38,e*.09,-.22,0,Math.PI*2),n.stroke(),n.fillStyle="#ffffff",n.textAlign="center",n.font=`700 ${Math.round(e*.072)}px "Helvetica Neue", sans-serif`,n.fillText("VIBING OVER",e*.5,e*.8),n.font=`900 ${Math.round(e*.092)}px "Helvetica Neue", sans-serif`,n.fillText("VENUS",e*.5,e*.9)}function Kg(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#ff6b6b"),t.addColorStop(.5,"#feca57"),t.addColorStop(1,"#48dbfb"),n.fillStyle=t,n.fillRect(0,0,e,e),n.fillStyle="rgba(255,255,255,0.22)";for(let i=-2;i<8;i++)n.beginPath(),n.moveTo(i*e*.22,0),n.lineTo(i*e*.22+e*.08,0),n.lineTo(i*e*.22-e*.14,e),n.lineTo(i*e*.22-e*.22,e),n.closePath(),n.fill();n.fillStyle="#181a20",n.fillRect(e*.12,e*.37,e*.76,e*.26),n.fillStyle="#ffffff",n.textAlign="center",n.font=`900 ${Math.round(e*.095)}px "Helvetica Neue", sans-serif`,n.fillText("WALLPAPER",e*.5,e*.5),n.font=`500 ${Math.round(e*.044)}px "Helvetica Neue", sans-serif`,n.fillStyle="#feca57",n.fillText("ELECTRIC POP",e*.5,e*.585)}function $g(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#f5f0e6"),t.addColorStop(1,"#ddd4c3"),n.fillStyle=t,n.fillRect(0,0,e,e);const i=7,r=e*.72/i,s=e*.14,a=e*.34,o=e*.3;n.fillStyle="#ffffff",n.strokeStyle="#3c3731",n.lineWidth=2;for(let l=0;l<i;l++)n.fillRect(s+l*r,a,r,o),n.strokeRect(s+l*r,a,r,o);n.fillStyle="#201e1c",[0,1,3,4,5].forEach(l=>{n.fillRect(s+(l+.66)*r,a,r*.68,o*.6)}),n.fillStyle="#25221e",n.textAlign="center",n.font=`400 italic ${Math.round(e*.072)}px Georgia, serif`,n.fillText("Gymnopédie No. 1",e*.5,e*.22),n.font=`500 ${Math.round(e*.042)}px "Helvetica Neue", sans-serif`,n.fillStyle="#6c6459",n.fillText("ERIK SATIE · SOLO PIANO",e*.5,e*.78)}function Zg(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#3a1c24"),t.addColorStop(.6,"#7b2d43"),t.addColorStop(1,"#d48c54"),n.fillStyle=t,n.fillRect(0,0,e,e),n.fillStyle="rgba(255, 226, 173, 0.88)",n.beginPath(),n.arc(e*.5,e*.42,e*.21,0,Math.PI*2),n.fill(),n.fillStyle="#2c131a",n.fillRect(0,e*.66,e,e*.34),n.fillStyle="#fcecd2",n.textAlign="center",n.font=`700 ${Math.round(e*.088)}px Georgia, serif`,n.fillText("APERO HOUR",e*.5,e*.8),n.font=`500 ${Math.round(e*.042)}px "Helvetica Neue", sans-serif`,n.fillStyle="#e0a96d",n.fillText("PARISIAN CAFE JAZZ",e*.5,e*.89)}function jg(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#0f2027"),t.addColorStop(.55,"#203a43"),t.addColorStop(1,"#2c5364"),n.fillStyle=t,n.fillRect(0,0,e,e),n.strokeStyle="rgba(255,255,255,0.22)",n.lineWidth=3;for(let i=1;i<=4;i++)n.beginPath(),n.moveTo(i*e*.2,0),n.lineTo(i*e*.2,e*.68),n.stroke();n.fillStyle="#091419",n.fillRect(0,e*.66,e,e*.34),n.fillStyle="#ffd166";for(let i=0;i<9;i++)n.beginPath(),n.arc(e*(.12+i*.095),e*.66,3.2,0,Math.PI*2),n.fill();n.fillStyle="#e8f4f8",n.textAlign="left",n.font=`700 ${Math.round(e*.085)}px "Helvetica Neue", sans-serif`,n.fillText("AIRPORT",e*.1,e*.24),n.font=`300 ${Math.round(e*.085)}px "Helvetica Neue", sans-serif`,n.fillText("LOUNGE",e*.1,e*.35),n.font=`500 ${Math.round(e*.04)}px "Helvetica Neue", sans-serif`,n.fillStyle="#9bd4e0",n.fillText("TERMINAL CHILL · KEVIN MACLEOD",e*.1,e*.84)}function Jg(n,e){n.fillStyle="#1c1917",n.fillRect(0,0,e,e),n.fillStyle="#d97706",n.fillRect(e*.08,e*.08,e*.84,e*.42),n.fillStyle="#fef3c7",n.fillRect(e*.08,e*.54,e*.84,e*.06),n.fillStyle="#1c1917",n.textAlign="left",n.font=`900 ${Math.round(e*.098)}px "Helvetica Neue", sans-serif`,n.fillText("GEORGE",e*.13,e*.25),n.fillText("STREET",e*.13,e*.37),n.fillStyle="#fef3c7",n.font=`700 ${Math.round(e*.072)}px Georgia, serif`,n.fillText("SHUFFLE",e*.13,e*.74),n.font=`500 ${Math.round(e*.042)}px "Helvetica Neue", sans-serif`,n.fillStyle="#d97706",n.fillText("VINTAGE SWING JAZZ",e*.13,e*.84)}function Qg(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#0f102e"),t.addColorStop(.45,"#2b2468"),t.addColorStop(.8,"#5f3b8c"),t.addColorStop(1,"#1d163b"),n.fillStyle=t,n.fillRect(0,0,e,e);const i=n.createRadialGradient(e*.5,e*.48,e*.04,e*.5,e*.48,e*.34);i.addColorStop(0,"#fff7e8"),i.addColorStop(.35,"#a5f3fc"),i.addColorStop(.7,"rgba(167, 139, 250, 0.35)"),i.addColorStop(1,"rgba(15, 16, 46, 0)"),n.fillStyle=i,n.beginPath(),n.arc(e*.5,e*.48,e*.34,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(255, 255, 255, 0.78)",n.lineWidth=2.5,n.beginPath(),n.arc(e*.5,e*.44,e*.18,Math.PI,0),n.lineTo(e*.68,e*.72),n.lineTo(e*.32,e*.72),n.closePath(),n.stroke(),n.fillStyle="#ffffff",n.textAlign="center",n.font=`300 ${Math.round(e*.082)}px "Helvetica Neue", sans-serif`,n.fillText("COME INSIDE",e*.5,e*.84),n.font=`500 ${Math.round(e*.04)}px "Helvetica Neue", sans-serif`,n.fillStyle="#c4b5fd",n.fillText("MADAM SNOWFLAKE · VOCAL",e*.5,e*.915)}function ev(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#fff4e0"),t.addColorStop(.55,"#ffd8a8"),t.addColorStop(1,"#f4a261"),n.fillStyle=t,n.fillRect(0,0,e,e),["#e76f51","#f4a261","#e9c46a","#2a9d8f"].forEach((r,s)=>{n.fillStyle=r,n.beginPath(),n.arc(e*.5,e*.46,e*(.31-s*.055),0,Math.PI*2),n.fill()}),n.fillStyle="#fff9f0",n.beginPath(),n.arc(e*.5,e*.46,e*.085,0,Math.PI*2),n.fill(),n.fillStyle="#264653",n.textAlign="center",n.font=`800 ${Math.round(e*.092)}px Georgia, serif`,n.fillText("Perfect",e*.5,e*.84),n.font=`600 ${Math.round(e*.039)}px "Helvetica Neue", sans-serif`,n.fillStyle="#5c4033",n.fillText("JOSH WOODWARD · ACOUSTIC POP",e*.5,e*.915)}function tv(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#0b2b26"),t.addColorStop(.55,"#164a41"),t.addColorStop(1,"#091f1b"),n.fillStyle=t,n.fillRect(0,0,e,e),n.strokeStyle="rgba(241, 196, 15, 0.72)",n.lineWidth=2.4,n.beginPath(),n.arc(e*.5,e*.44,e*.25,0,Math.PI*2),n.stroke(),[-.9,-.45,0,.45,.9].forEach(r=>{n.save(),n.translate(e*.5,e*.58),n.rotate(r),n.fillStyle=r===0?"#9dc88d":"#4d774e",n.beginPath(),n.ellipse(0,-e*.16,e*.045,e*.15,0,0,Math.PI*2),n.fill(),n.restore()}),n.fillStyle="#f7efe2",n.textAlign="center",n.font=`700 ${Math.round(e*.078)}px Georgia, serif`,n.fillText("SECRET THINGS",e*.5,e*.82),n.font=`500 ${Math.round(e*.039)}px "Helvetica Neue", sans-serif`,n.fillStyle="#e9c46a",n.fillText("MADAM SNOWFLAKE · FOLK",e*.5,e*.9)}function nv(n,e){const t=n.createLinearGradient(0,0,0,e);t.addColorStop(0,"#141e30"),t.addColorStop(.62,"#243b55"),t.addColorStop(1,"#101826"),n.fillStyle=t,n.fillRect(0,0,e,e);for(let i=0;i<8;i++)n.save(),n.translate(e*.5,e*.43),n.rotate(i*Math.PI/4),n.fillStyle=i%2===0?"rgba(255, 209, 102, 0.85)":"rgba(244, 140, 114, 0.78)",n.beginPath(),n.ellipse(0,-e*.14,e*.055,e*.125,0,0,Math.PI*2),n.fill(),n.restore();n.fillStyle="#fff8e7",n.beginPath(),n.arc(e*.5,e*.43,e*.068,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.textAlign="center",n.font=`700 ${Math.round(e*.095)}px Georgia, serif`,n.fillText("BLOOM",e*.5,e*.82),n.font=`500 ${Math.round(e*.039)}px "Helvetica Neue", sans-serif`,n.fillStyle="#ffd166",n.fillText("JOSH WOODWARD · INDIE FOLK",e*.5,e*.9)}function iv(n,e){const t=n.createLinearGradient(0,0,e,e);t.addColorStop(0,"#1b0b12"),t.addColorStop(.5,"#6a1228"),t.addColorStop(1,"#d94f2b"),n.fillStyle=t,n.fillRect(0,0,e,e),n.fillStyle="rgba(255, 232, 182, 0.18)",n.beginPath(),n.moveTo(e*.12,0),n.lineTo(e*.52,0),n.lineTo(e*.92,e),n.lineTo(e*.45,e),n.closePath(),n.fill();const i=n.createRadialGradient(e*.5,e*.42,e*.02,e*.5,e*.42,e*.22);i.addColorStop(0,"#fff7d6"),i.addColorStop(.5,"#ff9f43"),i.addColorStop(1,"rgba(217, 79, 43, 0)"),n.fillStyle=i,n.beginPath(),n.arc(e*.5,e*.42,e*.22,0,Math.PI*2),n.fill(),n.fillStyle="#fff5eb",n.textAlign="center",n.font=`900 ${Math.round(e*.095)}px "Helvetica Neue", sans-serif`,n.fillText("SHOW ME",e*.5,e*.8),n.font=`600 ${Math.round(e*.039)}px "Helvetica Neue", sans-serif`,n.fillStyle="#ffd8a8",n.fillText("JOSH WOODWARD · INDIE POP",e*.5,e*.89)}function rv(n,e,t){const i=n.createLinearGradient(0,0,e,e);i.addColorStop(0,"#2a2d38"),i.addColorStop(1,"#111318"),n.fillStyle=i,n.fillRect(0,0,e,e),n.strokeStyle="rgba(255,255,255,0.08)",n.lineWidth=1.5;for(let r=e*.18;r<e*.44;r+=e*.028)n.beginPath(),n.arc(e*.5,e*.5,r,0,Math.PI*2),n.stroke();n.fillStyle="#3b8df8",n.beginPath(),n.arc(e*.5,e*.5,e*.14,0,Math.PI*2),n.fill(),n.fillStyle="#111318",n.beginPath(),n.arc(e*.5,e*.5,e*.025,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.textAlign="center",n.font=`600 ${Math.round(e*.052)}px "Helvetica Neue", sans-serif`,n.fillText(t.slice(0,16),e*.5,e*.9)}const Se=640,Ve=480,lt=44,wn=8,va=["Flat","Bass Boost","Acoustic","Electronic","Late Night"],_a=["All","One","Off"],ya=["ivory","peach","slate","obsidian"],xa=[1,.78,.58];function cn(n,e,t,i,r,s){const a=Math.min(s,i*.5,r*.5);n.beginPath(),n.moveTo(e+a,t),n.lineTo(e+i-a,t),n.arcTo(e+i,t,e+i,t+a,a),n.lineTo(e+i,t+r-a),n.arcTo(e+i,t+r,e+i-a,t+r,a),n.lineTo(e+a,t+r),n.arcTo(e,t+r,e,t+r-a,a),n.lineTo(e,t+a),n.arcTo(e,t,e+a,t,a),n.closePath()}class sv{constructor(e,t){$(this,"canvas");$(this,"ctx");$(this,"texture");$(this,"stack",[{screen:"home",selectedIndex:0,scrollOffset:0}]);$(this,"prevCanvas");$(this,"prevCtx");$(this,"slideT",1);$(this,"slideDir",1);$(this,"coverFlowPos",0);$(this,"coverFlowTarget",0);$(this,"volumeOverlayTimer",0);$(this,"nowPlayingMode","cover");$(this,"seekingDir",0);$(this,"lyricsScrollY",0);$(this,"lyricsMaxScrollY",0);$(this,"lyricsManualTimer",0);$(this,"lastLyricsTrackId","");$(this,"dirty",!0);$(this,"lastDrawMs",0);$(this,"settings",{finish:"space-gray",backdrop:"ivory",eq:"Flat",shuffle:!1,repeat:"All",clicker:!0,backlight:1});this.getPlayer=e,this.actions=t,this.canvas=document.createElement("canvas"),this.canvas.width=Se,this.canvas.height=Ve,this.ctx=this.canvas.getContext("2d"),this.prevCanvas=document.createElement("canvas"),this.prevCanvas.width=Se,this.prevCanvas.height=Ve,this.prevCtx=this.prevCanvas.getContext("2d"),this.texture=new Nc(this.canvas),this.texture.colorSpace=It,this.texture.minFilter=vt,this.texture.magFilter=vt,this.texture.generateMipmaps=!1,this.render(0)}get current(){return this.stack[this.stack.length-1]}markDirty(){this.dirty=!0}captureForSlide(e){this.prevCtx.clearRect(0,0,Se,Ve),this.prevCtx.drawImage(this.canvas,0,0),this.slideT=0,this.slideDir=e}push(e,t=0){if(this.captureForSlide(1),this.stack.push({screen:e,selectedIndex:t,scrollOffset:0}),e==="coverflow"){const i=this.getPlayer().currentIndex;this.coverFlowPos=i,this.coverFlowTarget=i}this.dirty=!0}openNowPlaying(){this.current.screen!=="nowplaying"&&this.push("nowplaying"),this.dirty=!0}isNowPlaying(){return this.current.screen==="nowplaying"}getNowPlayingMode(){return this.nowPlayingMode}isLyricsVisible(){return this.current.screen==="nowplaying"&&this.nowPlayingMode==="lyrics"}setSeekingDir(e){this.seekingDir!==e&&(this.seekingDir=e,this.dirty=!0)}toggleLyrics(){if(this.current.screen!=="nowplaying"){this.nowPlayingMode="lyrics",this.lyricsScrollY=0,this.lyricsManualTimer=0,this.push("nowplaying");return}this.nowPlayingMode=this.nowPlayingMode==="lyrics"?"cover":"lyrics",this.nowPlayingMode==="lyrics"&&(this.lyricsManualTimer=0),this.dirty=!0}menuBack(){this.stack.length>1&&(this.current.screen==="nowplaying"&&(this.nowPlayingMode="cover"),this.captureForSlide(-1),this.stack.pop(),this.dirty=!0)}scroll(e){if(e===0)return;const t=this.current,i=this.getPlayer();if(t.screen==="nowplaying"){const s=i.tracks[i.currentIndex]??i.tracks[0];if(this.nowPlayingMode==="scrub"){this.actions.seekBy(e*3),this.dirty=!0;return}if(this.nowPlayingMode==="lyrics"&&(s!=null&&s.lyrics)&&s.lyrics.length>0&&this.lyricsMaxScrollY>0){this.lyricsScrollY=Math.max(0,Math.min(this.lyricsMaxScrollY,this.lyricsScrollY+e*34)),this.lyricsManualTimer=4.5,this.dirty=!0;return}const a=Math.max(0,Math.min(1,i.volume+e*.045));this.actions.setVolume(a),this.volumeOverlayTimer=1.8,this.dirty=!0;return}if(t.screen==="coverflow"){const s=Math.max(0,i.tracks.length-1);this.coverFlowTarget=Math.max(0,Math.min(s,this.coverFlowTarget+e)),t.selectedIndex=this.coverFlowTarget,this.dirty=!0;return}const r=this.getMenuEntries(t.screen);r.length!==0&&(t.selectedIndex=Math.max(0,Math.min(r.length-1,t.selectedIndex+e)),t.selectedIndex<t.scrollOffset&&(t.scrollOffset=t.selectedIndex),t.selectedIndex>=t.scrollOffset+wn&&(t.scrollOffset=t.selectedIndex-wn+1),this.dirty=!0)}select(){const e=this.current;if(e.screen==="nowplaying"){this.nowPlayingMode==="cover"?this.nowPlayingMode="scrub":this.nowPlayingMode==="scrub"?(this.nowPlayingMode="lyrics",this.lyricsManualTimer=0):this.nowPlayingMode="cover",this.dirty=!0;return}if(e.screen==="coverflow"){this.actions.playTrack(e.selectedIndex),this.push("nowplaying");return}if(e.screen==="about"||e.screen==="photos"||e.screen==="videos"||e.screen==="podcasts"){this.menuBack();return}const i=this.getMenuEntries(e.screen)[e.selectedIndex];i&&(i.onSelect(),this.dirty=!0)}getMenuEntries(e){const t=this.getPlayer(),i=t.tracks[t.currentIndex]??t.tracks[0];if(e==="home")return[{label:"Music",chevron:!0,artKey:(i==null?void 0:i.artKey)??"day-and-age",onSelect:()=>this.push("music")},{label:"Videos",chevron:!0,onSelect:()=>this.push("videos")},{label:"Photos",chevron:!0,onSelect:()=>this.push("photos")},{label:"Podcasts",chevron:!0,onSelect:()=>this.push("podcasts")},{label:"Extras",chevron:!0,onSelect:()=>this.push("about")},{label:"Settings",chevron:!0,onSelect:()=>this.push("settings")},{label:"Shuffle Songs",chevron:!1,artKey:(i==null?void 0:i.artKey)??"day-and-age",onSelect:()=>{this.actions.shuffleAndPlay(),this.push("nowplaying")}},{label:"Now Playing",chevron:!0,artKey:(i==null?void 0:i.artKey)??"day-and-age",onSelect:()=>this.push("nowplaying")}];if(e==="music")return[{label:"Cover Flow",chevron:!0,artKey:i==null?void 0:i.artKey,onSelect:()=>this.push("coverflow",t.currentIndex)},{label:"Songs",chevron:!0,artKey:i==null?void 0:i.artKey,onSelect:()=>this.push("songs",t.currentIndex)},{label:"Albums",chevron:!0,artKey:i==null?void 0:i.artKey,onSelect:()=>this.push("albums",t.currentIndex)},{label:"Shuffle All",chevron:!1,artKey:i==null?void 0:i.artKey,onSelect:()=>{this.actions.shuffleAndPlay(),this.push("nowplaying")}},{label:"Now Playing",chevron:!0,artKey:i==null?void 0:i.artKey,onSelect:()=>this.push("nowplaying")}];if(e==="songs")return t.tracks.map((r,s)=>({label:r.title,chevron:s===t.currentIndex,artKey:r.artKey,onSelect:()=>{this.actions.playTrack(s),this.push("nowplaying")}}));if(e==="albums")return t.tracks.map((r,s)=>({label:r.album,chevron:!0,artKey:r.artKey,onSelect:()=>{this.actions.playTrack(s),this.push("nowplaying")}}));if(e==="settings"){const r=this.settings;return[{label:"Shell Color",value:r.finish==="custom"?"Custom":Bo(r.finish).label,onSelect:()=>{const a=Ii.findIndex(l=>l.id===r.finish),o=Ii[(a+1)%Ii.length];r.finish=o.id,r.customHex=void 0,this.actions.onSettingsChange(r)}},{label:"Studio Paper",value:r.backdrop==="ivory"?"Ivory":r.backdrop==="peach"?"Peach":r.backdrop==="slate"?"Slate":"Obsidian",onSelect:()=>{const a=(ya.indexOf(r.backdrop)+1)%ya.length;r.backdrop=ya[a],this.actions.onSettingsChange(r)}},{label:"EQ",value:r.eq,onSelect:()=>{const a=(va.indexOf(r.eq)+1)%va.length;r.eq=va[a],this.actions.onSettingsChange(r)}},{label:"Shuffle",value:r.shuffle?"Songs":"Off",onSelect:()=>{r.shuffle=!r.shuffle,this.actions.onSettingsChange(r)}},{label:"Repeat",value:r.repeat,onSelect:()=>{const a=(_a.indexOf(r.repeat)+1)%_a.length;r.repeat=_a[a],this.actions.onSettingsChange(r)}},{label:"Clicker",value:r.clicker?"On":"Off",onSelect:()=>{r.clicker=!r.clicker,this.actions.onSettingsChange(r)}},{label:"Backlight",value:`${Math.round(r.backlight*100)}%`,onSelect:()=>{const a=(xa.indexOf(r.backlight)+1)%xa.length;r.backlight=xa[a],this.actions.onSettingsChange(r)}},{label:"About",chevron:!0,onSelect:()=>this.push("about")}]}return[]}render(e){const t=this.getPlayer();let i=!1;this.slideT<1&&(this.slideT=Math.min(1,this.slideT+e*5.8),i=!0),this.volumeOverlayTimer>0&&(this.volumeOverlayTimer=Math.max(0,this.volumeOverlayTimer-e),i=!0),this.lyricsManualTimer>0&&(this.lyricsManualTimer=Math.max(0,this.lyricsManualTimer-e));const r=t.tracks[t.currentIndex]??t.tracks[0];if(r&&r.id!==this.lastLyricsTrackId&&(this.lastLyricsTrackId=r.id,this.lyricsScrollY=0,this.lyricsManualTimer=0,this.dirty=!0),this.current.screen==="coverflow"){const c=this.coverFlowTarget-this.coverFlowPos;Math.abs(c)>.002?(this.coverFlowPos+=c*Math.min(1,e*11),i=!0):this.coverFlowPos=this.coverFlowTarget}const s=performance.now(),a=this.nowPlayingMode==="lyrics"?50:85,o=this.current.screen==="nowplaying"&&t.playing&&s-this.lastDrawMs>a;if(!this.dirty&&!i&&!o)return!1;this.dirty=!1,this.lastDrawMs=s;const l=this.ctx;if(l.save(),l.clearRect(0,0,Se,Ve),this.slideT<1){const c=1-Math.pow(1-this.slideT,3),h=Math.round(Se*(1-c))*this.slideDir;l.drawImage(this.prevCanvas,h-Se*this.slideDir,0),l.save(),l.translate(h,0),this.drawCurrentScreen(l,t),l.restore()}else this.drawCurrentScreen(l,t);return l.restore(),this.texture.needsUpdate=!0,!0}drawCurrentScreen(e,t){const i=this.current,r={home:"iPod",music:"Music",songs:"Songs",albums:"Albums",coverflow:"Cover Flow",nowplaying:"Now Playing",settings:"Settings",about:"About",photos:"Photos",videos:"Videos",podcasts:"Podcasts"};i.screen==="home"||i.screen==="music"||i.screen==="albums"?this.drawSplitMenu(e,r[i.screen],i,t):i.screen==="songs"||i.screen==="settings"?this.drawFullMenu(e,r[i.screen],i,t):i.screen==="nowplaying"?this.drawNowPlaying(e,t):i.screen==="coverflow"?this.drawCoverFlow(e,t):i.screen==="about"?this.drawAbout(e,t):this.drawGalleryPreview(e,r[i.screen],i.screen,t)}drawTopBar(e,t,i,r=Se){const s=e.createLinearGradient(0,0,0,lt);s.addColorStop(0,"#fcfdfd"),s.addColorStop(.48,"#e1e5ea"),s.addColorStop(.52,"#cfd5dc"),s.addColorStop(1,"#bcc4ce"),e.fillStyle=s,e.fillRect(0,0,r,lt),e.fillStyle="#8b939d",e.fillRect(0,lt-2,r,2),e.fillStyle="rgba(255,255,255,0.75)",e.font='700 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',e.textAlign="left",e.textBaseline="middle",e.fillText(t,14,lt/2+1),e.fillStyle="#111316",e.fillText(t,14,lt/2);const a=r-58,o=12,l=42,c=20,h=a-30,u=13;if(e.save(),i.playing){const p=e.createLinearGradient(h,u,h,u+18);p.addColorStop(0,"#62b2ff"),p.addColorStop(1,"#1964d4"),e.fillStyle=p,e.strokeStyle="#104496",e.lineWidth=1.5,e.beginPath(),e.moveTo(h,u),e.lineTo(h+16,u+9),e.lineTo(h,u+18),e.closePath(),e.fill(),e.stroke()}else e.fillStyle="#5a6572",e.fillRect(h,u+1,5,16),e.fillRect(h+8,u+1,5,16);e.restore(),e.fillStyle="#6c737d",e.fillRect(a-2,o-2,l+4,c+4),e.fillRect(a+l+2,o+5,4,c-10),e.fillStyle="#d4d8dd",e.fillRect(a,o,l,c);const f=e.createLinearGradient(0,o,0,o+c);f.addColorStop(0,"#96f279"),f.addColorStop(.45,"#4ed43b"),f.addColorStop(.55,"#2bb220"),f.addColorStop(1,"#4be03d"),e.fillStyle=f,e.fillRect(a+2,o+2,Math.round((l-4)*.88),c-4),e.fillStyle="rgba(255,255,255,0.45)",e.fillRect(a+2,o+2,Math.round((l-4)*.88),5)}drawSplitMenu(e,t,i,r){const s=Se/2;e.fillStyle="#ffffff",e.fillRect(0,0,s,Ve),this.drawTopBar(e,t,r,s);const a=this.getMenuEntries(i.screen),o=lt,l=Math.floor((Ve-lt)/wn);for(let p=0;p<wn;p++){const g=i.scrollOffset+p;if(g>=a.length)break;const v=a[g],m=o+p*l,d=g===i.selectedIndex;if(d){const _=e.createLinearGradient(0,m,0,m+l);_.addColorStop(0,"#6dbaff"),_.addColorStop(.48,"#3687f0"),_.addColorStop(.52,"#1f6ee0"),_.addColorStop(1,"#2f82ee"),e.fillStyle=_,e.fillRect(0,m,s,l)}e.font='700 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',e.textAlign="left",e.textBaseline="middle",e.fillStyle=d?"#ffffff":"#111214";const M=17,E=v.label.length>M?v.label.slice(0,M-1)+"…":v.label;e.fillText(E,16,m+l/2+1),d&&v.chevron!==!1&&(e.strokeStyle="#ffffff",e.lineWidth=3.5,e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(s-26,m+l/2-8),e.lineTo(s-16,m+l/2),e.lineTo(s-26,m+l/2+8),e.stroke())}e.save(),e.beginPath(),e.rect(s,0,s,Ve),e.clip();const c=a[i.selectedIndex],h=r.tracks[r.currentIndex]??r.tracks[0],u=(c==null?void 0:c.artKey)??(h==null?void 0:h.artKey)??"day-and-age";if(i.screen==="home"&&i.selectedIndex===5)this.drawSplitFeatureCard(e,s,"#e9edf2","#b9c4d1","Settings","160GB Classic");else if(i.screen==="home"&&i.selectedIndex===4)this.drawSplitFeatureCard(e,s,"#eef3f9","#c2d3e8","Extras","Clock · About");else{const p=rr(u,360),g=Ve/p.height,v=p.width*g;e.drawImage(p,s-(v-s)*.5,0,v,Ve)}const f=e.createLinearGradient(s,0,s+14,0);f.addColorStop(0,"rgba(0,0,0,0.26)"),f.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=f,e.fillRect(s,0,14,Ve),e.restore()}drawSplitFeatureCard(e,t,i,r,s,a){const o=e.createLinearGradient(t,0,t,Ve);o.addColorStop(0,i),o.addColorStop(1,r),e.fillStyle=o,e.fillRect(t,0,Se-t,Ve);const l=t+(Se-t)*.5,c=Ve*.44,h=e.createLinearGradient(l-64,c-64,l+64,c+64);h.addColorStop(0,"#ffffff"),h.addColorStop(.5,"#8a95a5"),h.addColorStop(1,"#4c5664"),e.fillStyle=h,e.beginPath(),e.arc(l,c,62,0,Math.PI*2),e.fill(),e.fillStyle="#dce2ea",e.beginPath(),e.arc(l,c,24,0,Math.PI*2),e.fill(),e.fillStyle="#1f242c",e.textAlign="center",e.font="700 24px -apple-system, sans-serif",e.fillText(s,l,Ve*.7),e.fillStyle="#4e5866",e.font="500 18px -apple-system, sans-serif",e.fillText(a,l,Ve*.77)}drawFullMenu(e,t,i,r){var c;e.fillStyle="#ffffff",e.fillRect(0,0,Se,Ve),this.drawTopBar(e,t,r,Se);const s=this.getMenuEntries(i.screen),a=s.length>wn,o=a?Se-20:Se,l=Math.floor((Ve-lt)/wn);for(let h=0;h<wn;h++){const u=i.scrollOffset+h;if(u>=s.length)break;const f=s[u],p=lt+h*l,g=u===i.selectedIndex;if(g){const v=e.createLinearGradient(0,p,0,p+l);v.addColorStop(0,"#6dbaff"),v.addColorStop(.48,"#3687f0"),v.addColorStop(.52,"#1f6ee0"),v.addColorStop(1,"#2f82ee"),e.fillStyle=v,e.fillRect(0,p,o,l)}else h>0&&(e.fillStyle="#eceef1",e.fillRect(14,p,o-28,1));e.font='700 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="left",e.textBaseline="middle",e.fillStyle=g?"#ffffff":"#111214",e.fillText(f.label,18,p+l/2+1),f.value?(e.textAlign="right",e.font='500 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillStyle=g?"#eaf4ff":"#5b6572",e.fillText(f.value,o-20,p+l/2+1)):i.screen==="songs"&&u===r.currentIndex?(e.fillStyle=g?"#ffffff":"#1f6ee0",e.beginPath(),e.moveTo(o-36,p+l/2-8),e.lineTo(o-20,p+l/2),e.lineTo(o-36,p+l/2+8),e.closePath(),e.fill()):i.screen==="songs"&&((c=r.tracks[u])!=null&&c.lyrics)&&r.tracks[u].lyrics.length>0?(e.textAlign="right",e.font='700 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillStyle=g?"rgba(255,255,255,0.9)":"#4e83cc",e.fillText("LYRICS",o-18,p+l/2+1)):g&&f.chevron&&(e.strokeStyle="#ffffff",e.lineWidth=3.5,e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(o-26,p+l/2-8),e.lineTo(o-16,p+l/2),e.lineTo(o-26,p+l/2+8),e.stroke())}if(a){e.fillStyle="#eef1f5",e.fillRect(Se-18,lt,18,Ve-lt),e.fillStyle="#cdd3db",e.fillRect(Se-18,lt,1,Ve-lt);const h=Ve-lt-12,u=Math.max(44,wn/s.length*h),f=Math.max(1,s.length-wn),p=lt+6+i.scrollOffset/f*(h-u),g=e.createLinearGradient(Se-15,0,Se-3,0);g.addColorStop(0,"#89c4ff"),g.addColorStop(1,"#2676e6"),e.fillStyle=g,cn(e,Se-15,p,12,u,6),e.fill()}}drawNowPlaying(e,t){const i=t.tracks[t.currentIndex]??t.tracks[0];if(!i)return;if(this.nowPlayingMode==="lyrics"){this.drawNowPlayingLyrics(e,t,i);return}const r=e.createLinearGradient(0,lt,0,Ve);r.addColorStop(0,"#ffffff"),r.addColorStop(.75,"#f6f8fb"),r.addColorStop(1,"#e6ebf2"),e.fillStyle=r,e.fillRect(0,0,Se,Ve),this.drawTopBar(e,t.playing?"Now Playing":"Paused",t,Se),e.fillStyle="#4e5662",e.font='600 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="left",e.textBaseline="middle",e.fillText(`${t.currentIndex+1} of ${t.tracks.length}`,22,lt+24);let s=Se-22;e.textAlign="right",e.font="700 15px -apple-system, sans-serif",this.seekingDir!==0&&(e.fillStyle="#1b6be0",e.fillText(this.seekingDir>0?"FF »":"« REW",s,lt+24),s-=64),this.settings.repeat!=="Off"&&(e.fillStyle="#2575e6",e.fillText(this.settings.repeat==="One"?"RPT 1":"RPT",s,lt+24),s-=58),this.settings.shuffle&&(e.fillStyle="#2575e6",e.fillText("SHUF",s,lt+24));const a=rr(i.artKey,300),o=216,l=28,c=lt+48;e.save(),e.translate(l,c+o+2),e.scale(1,-.34),e.globalAlpha=.28,e.drawImage(a,0,0,o,o),e.restore();const h=e.createLinearGradient(0,c+o,0,c+o+72);h.addColorStop(0,"rgba(246,248,251,0.15)"),h.addColorStop(1,"rgba(240,244,249,1.0)"),e.fillStyle=h,e.fillRect(l-2,c+o,o+4,76),e.save(),e.shadowColor="rgba(0,0,0,0.22)",e.shadowBlur=14,e.shadowOffsetY=6,e.drawImage(a,l,c,o,o),e.restore(),e.strokeStyle="rgba(0,0,0,0.14)",e.lineWidth=1.5,e.strokeRect(l,c,o,o);const u=l+o+26,f=Se-u-24;e.textAlign="left",e.fillStyle="#111216",e.font='700 28px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText(this.truncateText(e,i.title,f),u,c+58),e.fillStyle="#3b424d",e.font='600 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText(this.truncateText(e,i.artist,f),u,c+98),e.fillStyle="#6c7582",e.font='500 19px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText(this.truncateText(e,i.album,f),u,c+132),e.fillStyle="#8b94a0",e.font="500 15px -apple-system, sans-serif",e.fillText(`${i.genre}  ·  EQ: ${this.settings.eq}`,u,c+168);const p=performance.now()*.008;for(let M=0;M<5;M++){const E=t.playing?5+Math.abs(Math.sin(p*(1.2+M*.35)+M*1.4))*18:4;e.fillStyle=t.playing?"#2c80ee":"#b7c0cc",e.fillRect(u+M*11,c+210-E,7,E)}if(this.nowPlayingMode==="scrub"){const M=u+74,E=c+188,_=148,P=26,w=e.createLinearGradient(0,E,0,E+P);w.addColorStop(0,"#5fb2ff"),w.addColorStop(1,"#1e6de0"),e.fillStyle=w,cn(e,M,E,_,P,13),e.fill(),e.fillStyle="#ffffff",e.font='700 12.5px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillText("◆ SCRUB · WHEEL",M+_*.5,E+P*.5+.5)}else if(i.lyrics&&i.lyrics.length>0){const M=u+74,E=c+188,_=112,P=26,w=e.createLinearGradient(0,E,0,E+P);w.addColorStop(0,"#eaf4ff"),w.addColorStop(1,"#d4e8ff"),e.fillStyle=w,cn(e,M,E,_,P,13),e.fill(),e.strokeStyle="#8cbdf5",e.lineWidth=1.2,cn(e,M,E,_,P,13),e.stroke(),e.fillStyle="#1b64d1",e.font='700 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillText("● SCRUB / LRC",M+_*.5,E+P*.5+.5)}const g=Ve-64,v=96,m=Se-192,d=18;if(this.volumeOverlayTimer>0&&this.nowPlayingMode!=="scrub")e.fillStyle="#4e5662",e.font="700 17px -apple-system, sans-serif",e.textAlign="right",e.fillText("VOL",v-16,g+d/2+1),e.textAlign="left",e.fillText(`${Math.round(t.volume*100)}%`,v+m+16,g+d/2+1),this.drawAquaBar(e,v,g,m,d,t.volume,"#47c96b","#1f9e42");else{const M=Math.max(1,t.duration||i.duration),E=Math.max(0,Math.min(1,t.elapsed/M));e.fillStyle="#2c313a",e.font='700 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="right",e.fillText(this.formatTime(t.elapsed),v-16,g+d/2+1),e.textAlign="left",e.fillText("-"+this.formatTime(Math.max(0,M-t.elapsed)),v+m+16,g+d/2+1),this.nowPlayingMode==="scrub"||this.seekingDir!==0?this.drawDiamondScrubber(e,v,g,m,d,E):this.drawAquaBar(e,v,g,m,d,E,"#64b8ff","#1c68dc")}}drawNowPlayingLyrics(e,t,i){const r=e.createLinearGradient(0,lt,0,Ve);r.addColorStop(0,"#ffffff"),r.addColorStop(.85,"#f6f8fb"),r.addColorStop(1,"#e8edf4"),e.fillStyle=r,e.fillRect(0,0,Se,Ve),this.drawTopBar(e,t.playing?"Now Playing":"Paused",t,Se);const s=lt,a=60,o=e.createLinearGradient(0,s,0,s+a);o.addColorStop(0,"#f8fafc"),o.addColorStop(1,"#e8edf4"),e.fillStyle=o,e.fillRect(0,s,Se,a),e.fillStyle="#c4ccd6",e.fillRect(0,s+a-1,Se,1);const l=42,c=18,h=s+9,u=rr(i.artKey,128);e.drawImage(u,c,h,l,l),e.strokeStyle="rgba(0,0,0,0.18)",e.lineWidth=1,e.strokeRect(c,h,l,l);const f=c+l+14,p=92,g=Se-f-p-26;e.textAlign="left",e.textBaseline="middle",e.fillStyle="#111317",e.font='700 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText(this.truncateText(e,i.title,g),f,s+21),e.fillStyle="#5a6370",e.font='500 16px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText(this.truncateText(e,i.artist,g),f,s+43);const v=Se-p-18,m=s+17,d=26,M=e.createLinearGradient(0,m,0,m+d);M.addColorStop(0,"#5fb2ff"),M.addColorStop(1,"#1e6de0"),e.fillStyle=M,cn(e,v,m,p,d,13),e.fill(),e.fillStyle="#ffffff",e.font='700 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="center";const E=this.seekingDir>0?"FF »":this.seekingDir<0?"« REW":"● COVER";e.fillText(E,v+p*.5,m+d*.5+.5);const _=s+a,P=56,w=Ve-_-P;if(!!!(i.lyrics&&i.lyrics.length>0))this.lyricsMaxScrollY=0,this.lyricsScrollY=0,e.textAlign="center",e.textBaseline="middle",e.fillStyle="#8b95a5",e.font="700 38px -apple-system, sans-serif",e.fillText("♪",Se*.5,_+w*.34),e.fillStyle="#2a303a",e.font='700 23px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText("Instrumental Track",Se*.5,_+w*.5),e.fillStyle="#6c7582",e.font='500 17px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.fillText("No lyrics embedded for this track",Se*.5,_+w*.62),e.fillStyle="#2575e6",e.font="600 15px -apple-system, sans-serif",e.fillText("Press ⏭ for vocal tracks · Press ● for Cover Art",Se*.5,_+w*.74);else{const W=Se-52-18-6,Y=i.lyrics;e.font='600 20px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';const V=[],J=new Map;let H=26;const ae=31,fe=14;for(let ne=0;ne<Y.length;ne++){const ye=Y[ne].text.trim();if(!ye){H+=fe;continue}const Ue=ye.startsWith("♪"),be=ye.split(/\s+/);let Qe="";const ct=H,He=bt=>{V.push({text:bt,lineIdx:ne,isInterlude:Ue,y:H}),H+=ae};for(const bt of be){const Ge=Qe?`${Qe} ${bt}`:bt;Qe&&e.measureText(Ge).width>W?(He(Qe),Qe=bt):Qe=Ge}Qe&&He(Qe);const R=H-ae;J.set(ne,{minY:ct,maxY:R}),Ue&&(H+=4)}const xe=H+26;this.lyricsMaxScrollY=Math.max(0,xe-w);const Ne=t.elapsed+.18;let We=-1;for(let ne=0;ne<Y.length&&Y[ne].time<=Ne;ne++)We=ne;if(this.lyricsManualTimer<=0&&We>=0&&this.lyricsMaxScrollY>0){const ne=J.get(We);if(ne){const te=(ne.minY+ne.maxY)*.5,Ue=Math.max(0,Math.min(this.lyricsMaxScrollY,te-w*.38))-this.lyricsScrollY;Math.abs(Ue)>160?this.lyricsScrollY+=Ue*.35:this.lyricsScrollY+=Ue*.16}}else this.lyricsScrollY=Math.max(0,Math.min(this.lyricsMaxScrollY,this.lyricsScrollY));if(e.save(),e.beginPath(),e.rect(0,_,Se-18,w),e.clip(),We>=0){const ne=J.get(We);if(ne){const te=_+ne.minY-this.lyricsScrollY-15,ye=ne.maxY-ne.minY+30;te+ye>=_&&te<=_+w&&(e.fillStyle="rgba(30, 114, 232, 0.085)",cn(e,14,te,Se-18-28,ye,8),e.fill())}}e.textAlign="left",e.textBaseline="middle";for(let ne=0;ne<V.length;ne++){const te=V[ne],ye=_+te.y-this.lyricsScrollY;if(ye<_-24||ye>_+w+24)continue;const Ue=te.lineIdx===We,be=We>=0&&te.lineIdx<We;te.isInterlude?(e.fillStyle=Ue?"#2c7be5":"#94a0b2",e.font='600 italic 16px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'):Ue?(e.fillStyle="#145fd1",e.font='700 20.5px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'):(e.fillStyle=be?"#7c8696":"#20252e",e.font='600 20px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'),e.fillText(te.text,26,ye)}const X=e.createLinearGradient(0,_,0,_+20);X.addColorStop(0,"rgba(255,255,255,0.92)"),X.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=X,e.fillRect(0,_,Se-18,20);const re=e.createLinearGradient(0,_+w-22,0,_+w);if(re.addColorStop(0,"rgba(244,247,251,0)"),re.addColorStop(1,"rgba(244,247,251,0.95)"),e.fillStyle=re,e.fillRect(0,_+w-22,Se-18,22),e.restore(),this.lyricsMaxScrollY>0){e.fillStyle="#eef1f5",e.fillRect(Se-18,_,18,w),e.fillStyle="#cfd5dd",e.fillRect(Se-18,_,1,w);const ne=w-12,te=Math.max(38,w/xe*ne),ye=this.lyricsScrollY/this.lyricsMaxScrollY,Ue=_+6+ye*(ne-te),be=e.createLinearGradient(Se-15,0,Se-3,0);be.addColorStop(0,"#89c4ff"),be.addColorStop(1,"#2676e6"),e.fillStyle=be,cn(e,Se-15,Ue,12,te,6),e.fill()}}e.fillStyle="#cfd6e0",e.fillRect(0,Ve-P,Se,1);const L=Ve-37,b=94,S=Se-188,C=16;if(this.volumeOverlayTimer>0)e.fillStyle="#4e5662",e.font="700 16px -apple-system, sans-serif",e.textAlign="right",e.textBaseline="middle",e.fillText("VOL",b-14,L+C/2+1),e.textAlign="left",e.fillText(`${Math.round(t.volume*100)}%`,b+S+14,L+C/2+1),this.drawAquaBar(e,b,L,S,C,t.volume,"#47c96b","#1f9e42");else{const z=Math.max(1,t.duration||i.duration),O=Math.max(0,Math.min(1,t.elapsed/z));e.fillStyle="#2c313a",e.font='700 16px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',e.textAlign="right",e.textBaseline="middle",e.fillText(this.formatTime(t.elapsed),b-14,L+C/2+1),e.textAlign="left",e.fillText("-"+this.formatTime(Math.max(0,z-t.elapsed)),b+S+14,L+C/2+1),this.seekingDir!==0?this.drawDiamondScrubber(e,b,L,S,C,O):this.drawAquaBar(e,b,L,S,C,O,"#64b8ff","#1c68dc")}}drawDiamondScrubber(e,t,i,r,s,a){this.drawAquaBar(e,t,i,r,s,a,"#80c6ff","#2b78e8");const o=t+Math.max(8,Math.min(r-8,Math.round(r*a))),l=i+s*.5,c=s*.62;e.save(),e.shadowColor="rgba(15, 70, 160, 0.38)",e.shadowBlur=6,e.shadowOffsetY=2;const h=e.createLinearGradient(o,l-c,o,l+c);h.addColorStop(0,"#b8e2ff"),h.addColorStop(.45,"#3b92f6"),h.addColorStop(1,"#1250b8"),e.fillStyle=h,e.beginPath(),e.moveTo(o,l-c),e.lineTo(o+c*.85,l),e.lineTo(o,l+c),e.lineTo(o-c*.85,l),e.closePath(),e.fill(),e.restore(),e.strokeStyle="#ffffff",e.lineWidth=1.6,e.beginPath(),e.moveTo(o,l-c),e.lineTo(o+c*.85,l),e.lineTo(o,l+c),e.lineTo(o-c*.85,l),e.closePath(),e.stroke()}drawAquaBar(e,t,i,r,s,a,o,l){const c=e.createLinearGradient(0,i,0,i+s);c.addColorStop(0,"#c8cfd8"),c.addColorStop(.5,"#e8ecf2"),c.addColorStop(1,"#f7f9fc"),e.fillStyle=c,cn(e,t,i,r,s,4),e.fill();const h=Math.max(0,Math.round(r*a));if(h>2){const u=e.createLinearGradient(0,i,0,i+s);u.addColorStop(0,o),u.addColorStop(.48,l),u.addColorStop(1,o),e.fillStyle=u,cn(e,t,i,h,s,4),e.fill(),e.fillStyle="rgba(255,255,255,0.42)",e.fillRect(t+2,i+2,Math.max(0,h-4),5)}e.strokeStyle="rgba(0,0,0,0.22)",e.lineWidth=1.5,cn(e,t,i,r,s,4),e.stroke()}drawCoverFlow(e,t){const i=e.createLinearGradient(0,lt,0,Ve);i.addColorStop(0,"#ffffff"),i.addColorStop(.66,"#f2f5f9"),i.addColorStop(.68,"#d9e0ea"),i.addColorStop(1,"#ffffff"),e.fillStyle=i,e.fillRect(0,0,Se,Ve),this.drawTopBar(e,"Cover Flow",t,Se);const r=t.tracks;if(r.length===0)return;const s=r.map((h,u)=>u).sort((h,u)=>Math.abs(u-this.coverFlowPos)-Math.abs(h-this.coverFlowPos)),a=Se*.5,o=Ve*.45,l=204;for(const h of s){const u=h-this.coverFlowPos;if(Math.abs(u)>3.5)continue;const f=Math.abs(u),p=Math.sign(u),g=Math.max(.62,1-f*.16),v=f<.2?1-f*.6:Math.max(.46,.78-f*.08),m=a+p*(Math.min(1,f)*145+Math.max(0,f-1)*76),d=l*g*v,M=l*g,E=o-M*.5,_=rr(r[h].artKey,256);e.save(),e.translate(m-d*.5,E+M+3),e.scale(1,-.32),e.globalAlpha=Math.max(.06,.24-f*.06),e.drawImage(_,0,0,d,M),e.restore(),e.save(),e.shadowColor="rgba(0,0,0,0.28)",e.shadowBlur=14,e.shadowOffsetY=6,e.drawImage(_,m-d*.5,E,d,M),e.restore(),f>.15&&(e.fillStyle=`rgba(12, 18, 28, ${Math.min(.42,f*.16)})`,e.fillRect(m-d*.5,E,d,M)),e.strokeStyle="rgba(0,0,0,0.22)",e.lineWidth=1.5,e.strokeRect(m-d*.5,E,d,M)}const c=r[Math.round(this.coverFlowTarget)]??r[0];e.fillStyle="#14161a",e.textAlign="center",e.font="700 22px -apple-system, sans-serif",e.fillText(c.album,Se*.5,Ve-62),e.fillStyle="#5c6572",e.font="500 18px -apple-system, sans-serif",e.fillText(`${c.artist} — ${c.title}`,Se*.5,Ve-34)}drawAbout(e,t){e.fillStyle="#ffffff",e.fillRect(0,0,Se,Ve),this.drawTopBar(e,"About",t,Se),[["Name","iPod Classic"],["Songs",`${t.tracks.length}`],["Capacity","148.8 GB"],["Available","147.9 GB"],["Version","2.0.4 WebGL"],["Model","MC297LL (6th/7th Gen)"],["Music Credits","J. Woodward · Snowflake · K. MacLeod"]].forEach(([r,s],a)=>{const o=lt+34+a*54;e.textAlign="left",e.fillStyle="#14161a",e.font="700 22px -apple-system, sans-serif",e.fillText(r,24,o),e.textAlign="right",e.fillStyle="#5b6470",e.font="500 21px -apple-system, sans-serif",e.fillText(s,Se-24,o),e.fillStyle="#eceef2",e.fillRect(20,o+26,Se-40,1)})}drawGalleryPreview(e,t,i,r){e.fillStyle="#ffffff",e.fillRect(0,0,Se,Ve),this.drawTopBar(e,t,r,Se),i==="photos"?["day-and-age","golden-hour","tokyo-rain","midnight-drive","orbital-drift","velvet-rhodes"].forEach((a,o)=>{const l=o%3,c=Math.floor(o/3),h=rr(a,180);e.drawImage(h,28+l*198,lt+26+c*198,182,182)}):(e.fillStyle="#3c4450",e.textAlign="center",e.font="700 24px -apple-system, sans-serif",e.fillText(`No ${t} Synced`,Se*.5,Ve*.48),e.fillStyle="#7b8491",e.font="500 18px -apple-system, sans-serif",e.fillText("Press MENU to return · Drop audio files to play",Se*.5,Ve*.56))}formatTime(e){const t=Math.max(0,Math.floor(e)),i=Math.floor(t/60),r=t%60;return`${i}:${r<10?"0":""}${r}`}truncateText(e,t,i){if(e.measureText(t).width<=i)return t;let r=t;for(;r.length>2&&e.measureText(r+"…").width>i;)r=r.slice(0,-1);return r+"…"}}const Qc={ivory:{hex:"#EDEAE4",dark:!1},peach:{hex:"#F3CDB8",dark:!1},slate:{hex:"#282B31",dark:!0},obsidian:{hex:"#101217",dark:!0}},ys={"apple-ad":{azimuth:-34,elevation:34,keyPower:1.65,envFill:1.32,rimPower:1.05,glassGlare:.24,tempK:5800,shadow:.3,bloom:.036},softbox:{azimuth:-24,elevation:27,keyPower:1.15,envFill:1.18,rimPower:.55,glassGlare:.28,tempK:5600,shadow:.28,bloom:.028},dramatic:{azimuth:-68,elevation:18,keyPower:1.75,envFill:.45,rimPower:1.15,glassGlare:.48,tempK:5200,shadow:.52,bloom:.052},warm:{azimuth:-35,elevation:32,keyPower:1.25,envFill:.92,rimPower:.42,glassGlare:.36,tempK:3700,shadow:.36,bloom:.044},gallery:{azimuth:18,elevation:44,keyPower:1.1,envFill:1.28,rimPower:.62,glassGlare:.28,tempK:7200,shadow:.22,bloom:.024}};function nc(n){const e=(n-3200)/5300,t=new Me("#ffcf9e"),i=new Me("#fffaf4"),r=new Me("#cfe4ff");return e<=.45?t.clone().lerp(i,e/.45):i.clone().lerp(r,(e-.45)/.55)}const kt=document.getElementById("stage"),av=document.getElementById("sidebar-open"),ov=document.getElementById("sidebar-close"),ic=document.getElementById("np-status"),lv=document.getElementById("np-title"),cv=document.getElementById("np-artist"),hv=document.getElementById("act-prev"),eh=document.getElementById("act-play"),uv=document.getElementById("act-next"),dv=document.getElementById("act-menu"),mo=document.getElementById("act-select"),xr=document.getElementById("btn-flip"),fv=document.getElementById("btn-reset-view"),pv=document.getElementById("btn-upload"),wi=document.getElementById("file-input"),mv=document.getElementById("finish-name"),gv=document.getElementById("color-swatches"),go=document.getElementById("color-custom"),vv=go.parentElement,th=Array.from(document.querySelectorAll("[data-backdrop]")),vo=document.getElementById("btn-light-sweep"),_v=document.getElementById("btn-reset-light"),nh=Array.from(document.querySelectorAll("[data-light-preset]")),ih=document.getElementById("light-azimuth"),rh=document.getElementById("light-elevation"),sh=document.getElementById("light-key"),ah=document.getElementById("light-env"),oh=document.getElementById("light-rim"),lh=document.getElementById("light-glare"),ch=document.getElementById("light-temp"),hh=document.getElementById("light-shadow"),uh=document.getElementById("light-bloom"),yv=document.getElementById("val-azimuth"),xv=document.getElementById("val-elevation"),Sv=document.getElementById("val-key"),Mv=document.getElementById("val-env"),Ev=document.getElementById("val-rim"),bv=document.getElementById("val-glare"),Tv=document.getElementById("val-temp"),wv=document.getElementById("val-shadow"),Av=document.getElementById("val-bloom"),on=new ug({canvas:kt,antialias:!1,powerPreference:"high-performance",alpha:!1}),_o=Math.min(window.devicePixelRatio||1,2);on.setPixelRatio(_o);on.setSize(window.innerWidth,window.innerHeight,!1);on.toneMapping=Dn;on.outputColorSpace=It;const ln=new Cr,Wn=new $t(28,window.innerWidth/window.innerHeight,.5,120);function zo(){const n=window.innerWidth/window.innerHeight;Wn.aspect=n;const e=window.innerWidth<=820,t=e?n<.72?14.2:13.4:13.6,i=Wn.fov*Math.PI/180,r=t*.5/Math.tan(i*.5),s=e?8.4:9,a=Math.atan(Math.tan(i*.5)*n),o=s*.5/a,l=!e&&!document.body.classList.contains("sidebar-collapsed")&&window.innerWidth>960?1.05:0;Wn.position.set(l,-.12,Math.max(r,o)),Wn.lookAt(l,-.12,0),Wn.updateProjectionMatrix()}window.innerWidth<=820&&document.body.classList.add("sidebar-collapsed");zo();let fs=jc(on,Qc.ivory.hex);ln.environment=fs;ln.environmentIntensity=1;const xs=new Xc("#fffaf2",.95);ln.add(xs);const Sr=new Xc("#dbe8ff",.38);Sr.position.set(16,8,-14);ln.add(Sr);const Pr=new vg;ln.add(Pr.mesh);const Mr=Pg(),Ls=new Ag(on),pn=new wg(Mr,Ls);ln.add(pn.root);const Ho=new Lg(on,Math.round(window.innerWidth*_o),Math.round(window.innerHeight*_o)),it=new Ig,$e={...ys["apple-ad"]},sr=new I;let mn=!0,Ss=0;function Go(n){const e=n*Math.PI/180,t=$e.elevation*Math.PI/180;sr.set(Math.sin(e)*Math.cos(t),Math.sin(t),Math.cos(e)*Math.cos(t)).normalize(),xs.position.copy(sr).multiplyScalar(25),ln.environmentRotation.y=(n+28)*Math.PI/180,Sr.position.set(-sr.x*20,Math.max(4,sr.y*12+6),-14),Pr.setLightDir(sr)}function Vo(){vo.classList.toggle("active",mn),vo.textContent=mn?"Sweep On":"Sweep Off"}function Is(n=null){Go($e.azimuth),xs.intensity=$e.keyPower,xs.color.copy(nc($e.tempK)),ln.environmentIntensity=$e.envFill,Sr.intensity=$e.rimPower,Sr.color.copy(nc(Math.min(8500,$e.tempK+1400))),Pr.setShadowStrength($e.shadow),Mr.setGlassGlare($e.glassGlare),Ho.setBloom($e.bloom),ih.value=String($e.azimuth),rh.value=String($e.elevation),sh.value=String($e.keyPower),ah.value=String($e.envFill),oh.value=String($e.rimPower),lh.value=String($e.glassGlare),ch.value=String($e.tempK),hh.value=String($e.shadow),uh.value=String($e.bloom),yv.textContent=`${$e.azimuth}°`,xv.textContent=`${$e.elevation}°`,Sv.textContent=$e.keyPower.toFixed(2),Mv.textContent=$e.envFill.toFixed(2),Ev.textContent=$e.rimPower.toFixed(2),bv.textContent=`${Math.round($e.glassGlare*100)}%`,Tv.textContent=`${$e.tempK}K`,wv.textContent=`${Math.round($e.shadow*100)}%`,Av.textContent=`${($e.bloom*100).toFixed(1)}%`,nh.forEach(e=>{e.classList.toggle("active",n!==null&&e.dataset.lightPreset===n)}),Vo()}Is("apple-ad");const xt=new dg,Je=new mg,dh=new Map;let rc="ivory";function fh(n,e){for(const[t,i]of dh){const r=t===n;i.classList.toggle("active",r),i.setAttribute("aria-checked",String(r))}vv.classList.toggle("active",n==="custom"),mv.textContent=n==="custom"?e?e.toUpperCase():"Custom":Bo(n).label}function Cv(n){th.forEach(e=>{e.classList.toggle("active",e.dataset.backdrop===n)})}function ph(){const n=Je.getSnapshot(),e=n.tracks[n.currentIndex];e&&(lv.textContent=e.title,cv.textContent=`${e.artist} · ${e.album}`),ic.textContent=n.playing?"Playing":"Paused",ic.classList.toggle("playing",n.playing),eh.textContent=n.playing?"⏸ Pause":"▶ Play"}function Rv(n){const e=n.replace("#",""),t=parseInt(e.slice(0,2),16)/255,i=parseInt(e.slice(2,4),16)/255,r=parseInt(e.slice(4,6),16)/255;return .299*t+.587*i+.114*r}const Ds=n=>{if(n.finish==="custom"&&n.customHex){const e=Rv(n.customHex)>.56;Mr.setAppearance(n.customHex,e,.36)}else{const e=Bo(n.finish);Mr.setAppearance(e.shellHex,e.wheelLight,e.roughness)}if(fh(n.finish,n.customHex),Cv(n.backdrop),n.backdrop!==rc){rc=n.backdrop;const e=Qc[n.backdrop];Pr.setPaperColor(e.hex,e.dark),document.body.style.background=e.hex,fs.dispose(),fs=jc(on,e.hex),ln.environment=fs}Je.setEq(n.eq),Je.shuffle=n.shuffle,Je.repeat=n.repeat,xt.enabled=n.clicker,Ls.setBacklight(n.backlight)},Re=new sv(()=>Je.getSnapshot(),{playTrack:n=>Je.playTrack(n),togglePlay:()=>Je.togglePlay(),nextTrack:()=>Je.nextTrack(),prevTrack:()=>Je.prevTrack(),seekBy:n=>Je.seekBy(n),setVolume:n=>Je.setVolume(n),shuffleAndPlay:()=>Je.shuffleAndPlay(),onSettingsChange:Ds});Je.onChange=()=>{Re.markDirty(),ph()};Ls.updateTexture(Re.texture);ph();for(const n of Ii){const e=document.createElement("button");e.type="button",e.className="color-swatch",e.style.background=n.swatch,e.title=n.label,e.setAttribute("role","radio"),e.setAttribute("aria-label",`${n.label} iPod finish`),e.addEventListener("click",()=>{Re.settings.finish=n.id,Re.settings.customHex=void 0,Ds(Re.settings),Re.markDirty(),xt.tick()}),gv.appendChild(e),dh.set(n.id,e)}fh(Re.settings.finish);go.addEventListener("input",()=>{Re.settings.finish="custom",Re.settings.customHex=go.value,Ds(Re.settings),Re.markDirty()});th.forEach(n=>{n.addEventListener("click",()=>{const e=n.dataset.backdrop;e&&(Re.settings.backdrop=e,Ds(Re.settings),Re.markDirty(),xt.tick())})});function mh(n){document.body.classList.toggle("sidebar-collapsed",n),zo()}ov.addEventListener("click",()=>mh(!0));av.addEventListener("click",()=>mh(!1));function un(n){it.pressWheel(n),xt.buttonPress(),window.setTimeout(()=>it.pressWheel(null),120)}function gh(n,e,t,i){let r=null,s=null,a=!1,o=!1,l=!1,c=0;const h=u=>{r!==null&&(window.clearTimeout(r),r=null),s!==null&&(window.clearInterval(s),s=null),a&&(a=!1,it.pressWheel(null),Re.setSeekingDir(0),u&&!o&&(xt.buttonPress(),i()),o=!1)};n.addEventListener("contextmenu",u=>u.preventDefault()),n.addEventListener("pointerdown",u=>{u.button!==0&&u.pointerType==="mouse"||(a=!0,o=!1,l=!0,c=0,it.pressWheel(e),r=window.setTimeout(()=>{r=null,o=!0,Re.openNowPlaying(),Re.setSeekingDir(t),Je.seekBy(t*3),xt.tick(),s=window.setInterval(()=>{c++;const f=Math.min(6,2.5+c*.35);Je.seekBy(t*f),xt.tick()},130)},300))}),n.addEventListener("pointerup",()=>h(!0)),n.addEventListener("pointercancel",()=>h(!1)),n.addEventListener("pointerleave",()=>h(!1)),n.addEventListener("click",()=>{if(l){l=!1;return}un(e),i()})}gh(hv,"left",-1,()=>{Je.prevTrack(),Re.openNowPlaying()});eh.addEventListener("click",()=>{un("bottom"),Je.togglePlay(),Re.markDirty()});gh(uv,"right",1,()=>{Je.nextTrack(),Re.openNowPlaying()});dv.addEventListener("click",()=>{un("top"),Re.menuBack()});mo.addEventListener("click",()=>{un("center"),Re.select()});xr.addEventListener("click",()=>{it.toggleFlip(),xr.textContent=it.flippedToBack?"Flip Front":"Flip Back"});fv.addEventListener("click",()=>{it.resetView(),xr.textContent="Flip Back"});pv.addEventListener("click",()=>wi.click());wi.addEventListener("change",()=>{wi.files&&wi.files.length>0&&(Je.addAudioFiles(wi.files)>=0&&Re.openNowPlaying(),wi.value="")});vo.addEventListener("click",()=>{mn=!mn,mn||Go($e.azimuth),Vo(),xt.tick()});nh.forEach(n=>{n.addEventListener("click",()=>{const e=n.dataset.lightPreset;!e||!ys[e]||(Object.assign($e,ys[e]),mn=e==="apple-ad",Ss=0,Is(e),xt.tick())})});_v.addEventListener("click",()=>{Object.assign($e,ys["apple-ad"]),mn=!0,Ss=0,Is("apple-ad"),xt.tick()});const Fn=(n,e)=>{n.addEventListener("input",()=>{e==="azimuth"&&mn&&(mn=!1,Vo()),$e[e]=parseFloat(n.value),Is(null)})};Fn(ih,"azimuth");Fn(rh,"elevation");Fn(sh,"keyPower");Fn(ah,"envFill");Fn(oh,"rimPower");Fn(lh,"glassGlare");Fn(ch,"tempK");Fn(hh,"shadow");Fn(uh,"bloom");const Ms=new Ad,Es=new se,Cn=new I;let Zt="none",Er=-1,yo=0,xo=0,So=0,bs=0,Ts=0,sc=0,Mo=0,cr=0,br=!1,Rn=null,pr=null,ps=null,ws=!1,Sa=0;function ac(n){Wo(),ws=!1,Sa=0,pr=window.setTimeout(()=>{pr=null,!(Zt!=="wheel"||br)&&(ws=!0,Re.openNowPlaying(),Re.setSeekingDir(n),Je.seekBy(n*3),xt.tick(),ps=window.setInterval(()=>{Sa++;const e=Math.min(6,2.5+Sa*.35);Je.seekBy(n*e),xt.tick()},130))},300)}function Wo(){pr!==null&&(window.clearTimeout(pr),pr=null),ps!==null&&(window.clearInterval(ps),ps=null);const n=ws;return ws=!1,Re.setSeekingDir(0),n}function vh(n,e){const t=kt.getBoundingClientRect();Es.x=(n-t.left)/t.width*2-1,Es.y=-((e-t.top)/t.height)*2+1}function Pv(n,e){return Math.abs(e)>=Math.abs(n)?e>=0?"top":"bottom":n>=0?"right":"left"}function _h(n,e){const t=(it.out.yaw%(Math.PI*2)+Math.PI*2)%(Math.PI*2);if(t>Math.PI*.45&&t<Math.PI*1.55)return{target:"none"};vh(n,e),Ms.setFromCamera(Es,Wn);const i=Ms.intersectObjects([pn.centerMesh,pn.wheelMesh],!1);if(i.length===0)return{target:"none"};const r=i[0];return r.object===pn.centerMesh?{target:"center"}:(Cn.copy(r.point),pn.wheelMesh.worldToLocal(Cn),{target:"wheel",local:Cn.clone()})}kt.addEventListener("pointerdown",n=>{if(Er!==-1)return;Er=n.pointerId,kt.setPointerCapture(n.pointerId),yo=n.clientX,xo=n.clientY,So=performance.now(),bs=0,Ts=0;const e=_h(n.clientX,n.clientY);e.target==="center"?(Zt="center",it.pressWheel("center"),xt.buttonPress()):e.target==="wheel"&&e.local?(Zt="wheel",sc=Math.atan2(e.local.y,e.local.x),Mo=sc,cr=0,br=!1,Rn=Pv(e.local.x,e.local.y),it.pressWheel(Rn),Rn==="right"?ac(1):Rn==="left"&&ac(-1)):(Zt="rotate",it.grab(),kt.classList.add("dragging"))});kt.addEventListener("pointermove",n=>{const e=kt.getBoundingClientRect();if(it.leanX=((n.clientX-e.left)/e.width-.5)*2,it.leanY=((n.clientY-e.top)/e.height-.5)*2,Zt==="none"){const r=_h(n.clientX,n.clientY);kt.classList.toggle("pointer",r.target!=="none");return}if(n.pointerId!==Er)return;const t=performance.now(),i=Math.max(.004,(t-So)/1e3);if(So=t,Zt==="rotate"){const r=n.clientX-yo,s=n.clientY-xo;yo=n.clientX,xo=n.clientY;const a=r*.0085,o=s*.0075;it.drag(a,o),bs=bs*.5+a/i*.5,Ts=Ts*.5+o/i*.5}else if(Zt==="wheel"){vh(n.clientX,n.clientY),Ms.setFromCamera(Es,Wn);const r=Ms.intersectObjects([pn.wheelMesh,pn.frontMesh,pn.centerMesh],!1);if(r.length>0&&(Cn.copy(r[0].point),pn.wheelMesh.worldToLocal(Cn),Math.hypot(Cn.x,Cn.y)>.35)){const s=Math.atan2(Cn.y,Cn.x);let a=s-Mo;a>Math.PI&&(a-=Math.PI*2),a<-Math.PI&&(a+=Math.PI*2),Mo=s,cr-=a;const o=.27;for(;Math.abs(cr)>=o;){const l=Math.sign(cr);cr-=l*o,br||(br=!0,Wo(),it.pressWheel(null)),Re.scroll(l),xt.tick()}}}});function yh(n){if(n.pointerId===Er){if(kt.hasPointerCapture(n.pointerId)&&kt.releasePointerCapture(n.pointerId),Zt==="center")it.pressWheel(null),Re.select();else if(Zt==="wheel"){const e=Wo();it.pressWheel(null),!br&&!e&&Rn&&(xt.buttonPress(),Rn==="top"?Re.menuBack():Rn==="bottom"?(Je.togglePlay(),Re.markDirty()):Rn==="left"?(Je.prevTrack(),Re.openNowPlaying()):Rn==="right"&&(Je.nextTrack(),Re.openNowPlaying()))}else Zt==="rotate"&&(it.release(bs,Ts),kt.classList.remove("dragging"),xr.textContent=it.flippedToBack?"Flip Front":"Flip Back");Zt="none",Er=-1}}kt.addEventListener("pointerup",yh);kt.addEventListener("pointercancel",yh);kt.addEventListener("pointerleave",()=>{Zt==="none"&&(it.leanX=0,it.leanY=0)});let ss=0;kt.addEventListener("wheel",n=>{n.preventDefault(),ss+=n.deltaY;const e=36;for(;Math.abs(ss)>=e;){const t=Math.sign(ss);ss-=t*e,Re.scroll(t),xt.tick()}},{passive:!1});window.addEventListener("keydown",n=>{n.target instanceof HTMLInputElement&&n.target.type!=="range"||(n.key==="ArrowDown"||n.key==="s"||n.key==="S"?(n.preventDefault(),Re.scroll(1),xt.tick()):n.key==="ArrowUp"||n.key==="w"||n.key==="W"?(n.preventDefault(),Re.scroll(-1),xt.tick()):n.key==="Enter"?(n.preventDefault(),un("center"),Re.select()):n.key==="Escape"||n.key==="Backspace"||n.key==="m"||n.key==="M"?(n.preventDefault(),un("top"),Re.menuBack()):n.key===" "?(n.preventDefault(),un("bottom"),Je.togglePlay(),Re.markDirty()):n.key==="ArrowRight"?(n.preventDefault(),n.shiftKey||n.repeat?(Re.openNowPlaying(),Je.seekBy(n.shiftKey?10:5),xt.tick()):(un("right"),Je.nextTrack(),Re.openNowPlaying())):n.key==="ArrowLeft"?(n.preventDefault(),n.shiftKey||n.repeat?(Re.openNowPlaying(),Je.seekBy(n.shiftKey?-10:-5),xt.tick()):(un("left"),Je.prevTrack(),Re.openNowPlaying())):n.key==="l"||n.key==="L"?(n.preventDefault(),un("center"),Re.toggleLyrics()):(n.key==="f"||n.key==="F")&&(it.toggleFlip(),xr.textContent=it.flippedToBack?"Flip Front":"Flip Back"))});window.addEventListener("dragover",n=>{n.preventDefault(),document.body.classList.add("drop-active")});window.addEventListener("dragleave",n=>{n.relatedTarget===null&&document.body.classList.remove("drop-active")});window.addEventListener("drop",n=>{var e;n.preventDefault(),document.body.classList.remove("drop-active"),(e=n.dataTransfer)!=null&&e.files&&n.dataTransfer.files.length>0&&Je.addAudioFiles(n.dataTransfer.files)>=0&&Re.openNowPlaying()});window.addEventListener("resize",()=>{const n=Math.min(window.devicePixelRatio||1,2);on.setPixelRatio(n),on.setSize(window.innerWidth,window.innerHeight,!1),Ho.resize(Math.round(window.innerWidth*n),Math.round(window.innerHeight*n)),zo()});let oc=performance.now();function xh(n){requestAnimationFrame(xh);const e=Math.min(.05,(n-oc)/1e3);if(oc=n,Je.update(e),Mr.stepTransition(e),mn){Ss+=e*.55;const t=$e.azimuth+Math.sin(Ss)*26;Go(t)}if(it.update(e),pn.applyRig(it.out.yaw,it.out.pitch,it.out.roll,it.wheelTiltX,it.wheelTiltY,it.centerPress),Re.render(e)){Ls.updateTexture(Re.texture);let t="Select";if(Re.isNowPlaying()){const i=Re.getNowPlayingMode();t=i==="cover"?"Scrub":i==="scrub"?"Lyrics":"Cover Art"}mo.textContent!==t&&(mo.textContent=t)}Pr.updateShadow(on,ln),Ho.render(ln,Wn,n*.001)}requestAnimationFrame(xh);
