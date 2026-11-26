import{H as e,O as t,Ot as n,Y as r,_ as i,b as a,g as o,h as s,k as c,l,rt as u,st as d,t as f,z as p}from"./OJ6VSZUq.js";var m=e=>Math.round(e*100)/100,h=(e,t,n)=>`M${m(e-n)},${m(t)}a${n},${n} 0 1,0 ${2*n},0a${n},${n} 0 1,0 ${-2*n},0`;function g(e,t,n,r=0){return Array.from({length:e},(i,a)=>({d:t,r:r+360/e*a,layer:n}))}function _(e,t,n,r,i=0){return Array.from({length:e},(a,o)=>{let s=(i+360/e*o)*Math.PI/180;return{d:h(Math.sin(s)*t,-Math.cos(s)*t,n),r:0,layer:r,dot:!0}})}function v(e,t,n){let r=``;for(let i=0;i<=360;i+=3){let a=i*Math.PI/180,o=e+t*Math.sin(n*a);r+=`${i?`L`:`M`}${m(Math.sin(a)*o)},${m(-Math.cos(a)*o)}`}return r+`Z`}var y=e=>`M0,${-e}A${e},${e} 0 1,1 0,${e}A${e},${e} 0 1,1 0,${-e}`,b=[{d:h(0,0,3.2),r:0,layer:0,dot:!0},{d:y(7),r:0,layer:0},...g(8,`M0,-8C8,-13 8,-24 0,-31C-8,-24 -8,-13 0,-8Z`,0),...g(8,`M0,-12C3.5,-16 3.5,-22 0,-26`,0),...g(8,`M0,-10C6,-14 9,-20 7,-24`,0,22.5),{d:y(36),r:0,layer:1},..._(16,40.5,1.8,1,11.25),...g(12,`M0,-44C9,-45 14,-53 9,-60C5,-65 -2,-63 -1,-58C0,-55 4,-55 4,-58`,2),...g(12,`M0,-44C-4,-50 -4,-56 -1,-58`,2),{d:y(66),r:0,layer:3},...g(24,`M0,-68C3,-71 3,-77 0,-80C-3,-77 -3,-71 0,-68Z`,3),..._(24,75,1.4,3,7.5),{d:v(86,3.6,16),r:0,layer:4},...g(16,`M0,-89.6C4,-92 5,-96 3,-99C0,-97 -1,-93 0,-89.6Z`,4,5.6),..._(48,97,1.5,5)],x=[`M4,56C4,28 28,4 56,4`,`M12,56C12,33 33,12 56,12`,`M20,20C28,14 38,18 36,26C34,32 26,31 27,26C28,23 31,23 31,25`,`M14,40C10,34 12,28 18,28C22,28 23,33 20,35`,`M40,14C34,10 28,12 28,18C28,22 33,23 35,20`,`M44,24C50,22 54,26 52,30C50,28 46,28 44,24Z`,`M24,44C22,50 26,54 30,52C28,50 28,46 24,44Z`,h(48,46,2),h(40,52,1.6),h(52,38,1.6)],S=e(`<path pathLength="1"></path>`),C=e(`<svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="rough svelte-q7lds1"></g></svg>`),w={hash:`svelte-q7lds1`,code:`.alpona.svelte-q7lds1 {display:block;overflow:visible;}path.svelte-q7lds1 {fill:none;stroke:var(--c);stroke-width:var(--w);stroke-linecap:round;stroke-linejoin:round;}path.dot.svelte-q7lds1 {fill:var(--c);stroke:none;}.bloom.svelte-q7lds1 path:where(.svelte-q7lds1) {stroke-dasharray:1;stroke-dashoffset:1;
		animation: svelte-q7lds1-draw 0.9s cubic-bezier(0.5, 0, 0.3, 1) var(--d) forwards;}.bloom.svelte-q7lds1 path.dot:where(.svelte-q7lds1) {opacity:0;transform-box:fill-box;transform-origin:center;
		animation: svelte-q7lds1-pop 0.4s ease-out var(--d) forwards;}
	@keyframes svelte-q7lds1-draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes svelte-q7lds1-pop {
		from {
			opacity: 0;
			scale: 0.2;
		}
		to {
			opacity: 1;
			scale: 1;
		}
	}.spin.svelte-q7lds1 .rough:where(.svelte-q7lds1) {
		animation: svelte-q7lds1-turn 90s linear infinite;}
	@keyframes svelte-q7lds1-turn {
		to {
			rotate: 360deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {.bloom.svelte-q7lds1 path:where(.svelte-q7lds1),
		.bloom.svelte-q7lds1 path.dot:where(.svelte-q7lds1) {animation-duration:0.01s;}.spin.svelte-q7lds1 .rough:where(.svelte-q7lds1) {
			animation: none;}
	}`};function T(e,m){a(e,w);let h=f(m,`bloom`,3,!1),g=f(m,`step`,3,.32),_=f(m,`spin`,3,!1),v=f(m,`color`,3,`#fffaf0`),y=f(m,`width`,3,2.4),x=f(m,`class`,3,``);var T=C();let E;var D=d(T);t(D,21,()=>b,c,(e,t,n)=>{var i=S();let a,c;u(()=>{l(i,`d`,r(t).d),l(i,`transform`,r(t).r?`rotate(${r(t).r})`:void 0),a=o(i,0,`svelte-q7lds1`,null,a,{dot:r(t).dot}),c=s(i,``,c,{"--d":`${r(t).layer*g()+n%12*.012}s`})}),p(e,i)}),n(D),n(T),u(()=>{o(T,0,i([`alpona`,h()&&`bloom`,_()&&`spin`,x()]),`svelte-q7lds1`),E=s(T,``,E,{"--c":v(),"--w":y()})}),p(e,T)}export{x as n,T as t};