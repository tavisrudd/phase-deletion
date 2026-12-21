'use strict';

// Exact example of Theorem 1.1. Put H on the middle wire, multiply
// |111> by exp(2πi/3), repeat H, and send the first two wires.
// For first bit 1 and last bit 1, H diag(1,ω) H rotates the middle
// Bloch vector by 120° around X. Draw the great circle in the YZ plane.
function overlapDiagram($,element){
  const bits=(n,width=3)=>n.toString(2).padStart(width,'0');
  const block=n=>n>>2;
  const angle=n=>180*((n>>1)&1)+120*(block(n)&n);
  const dot=(n,r=44)=>{
    const t=angle(n)*Math.PI/180;
    return [65+r*Math.sin(t),65-r*Math.cos(t)];
  };
  const cases=[[0,1],[4,5],[4,7],[4,6]];
  let pair=[0,1],draw;
  function show(scene){
    if(scene!=='overlap')return;
    const model=$('model'),box=element('div','','figure-body');
    model.replaceChildren(box);
    $('figtitle').textContent='One phase, two encoders';
    $('caption').replaceChildren();
    box.innerHTML=`
      <div class="figure-controls" role="group" aria-label="Compare a pair of inputs"></div>
      <div class="pair-map" style="display:grid;grid-template-columns:minmax(0,1fr) 3.6em 3.6em minmax(0,1fr);text-align:center;align-items:center">
        <span>State</span><span style="grid-column:2/4">Inputs</span><span>Label</span>
      </div>
      <div class="figure-result" role="status"></div>
      <p>Select an input to move ◆. Select ● to swap the markers.</p>
      <p>The circles show the second qubit when the first bit is zero (top) or one (bottom). Opposite points or different circles mean perfectly distinguishable messages.</p>
      <details><summary>How the sender prepares the states</summary>
      <p>Apply a Hadamard gate to the middle bit, turn the phase of 111 by one third of a turn, then apply the same Hadamard again. Send the first two qubits and discard the last.</p>
      <p>The phase acts only when both outer bits are 1. It turns the middle qubit’s arrow by 120°. Without the phase the Hadamards cancel. The label is just the first two bits.</p>
      <p>On a single circle the squared overlap is the squared cosine of half the angle between the arrows. At 60° it is ¾. At 120° it is ¼.</p></details>`;
    const grid=box.querySelector('.pair-map'),result=box.querySelector('[role=status]');
    const circles=[],inputs=[],labels=[],buttons=[];
    function select(a,b){pair=[a,b];draw()}
    for(const [a,b] of cases){
      const button=element('button',bits(a)+' / '+bits(b));
      button.type='button';button.onclick=()=>select(a,b);
      box.firstElementChild.append(button);buttons.push(button);
    }
    for(let k=0;k<2;k++){
      const disc=element('div','');
      disc.style.cssText='grid-column:1;grid-row:'+(2+2*k)+' / span 2;max-width:7.3em;width:100%;justify-self:center';
      grid.append(disc);circles.push(disc);
      for(let j=0;j<4;j++){
        const n=4*k+j,button=element('button',bits(n));
        button.type='button';button.style.cssText='grid-column:'+(2+n%2)+';grid-row:'+(2+(n>>1));
        button.onclick=()=>n===pair[0]?select(pair[1],n):select(pair[0],n);
        grid.append(button);inputs.push(button);
        if(j%2===0){
          const label=element('div','');
          label.style.cssText='grid-column:4;grid-row:'+(2+(n>>1))+';display:flex;align-items:center;gap:.45em';
          grid.append(label);labels.push(label);
        }
      }
    }
    draw=()=>{
      const [a,b]=pair;
      const tone=n=>n===a?'var(--blue)':n===b?'var(--rust)':'var(--muted)';
      const d=Math.abs(angle(a)-angle(b))%360;
      // Four times cos²(half the separation) on one circle.
      const quarter=block(a)===block(b)?[4,3,1,0,1,3][d/60]:0;
      const same=(a>>1)===(b>>1);
      const outcome=same?'Both labels are '+bits(a>>1,2)+'.':'The labels are '+bits(a>>1,2)+' and '+bits(b>>1,2)+'.';
      let reason;
      if(quarter===4)reason='These states are identical. Every parity that gives them the same value must ignore the last bit.';
      else if(quarter===0)reason='The states are perfectly distinguishable, so their labels must differ.';
      else if(same)reason='The states differ. Yet 000 and 001 give identical messages, so every parity that respects their equality must ignore the last bit here too.';
      else reason='These states are closer than 100 and 101 (squared overlap ¼), yet get different labels. The sender keeps the middle bit and drops the last.';
      result.textContent=bits(a)+' and '+bits(b)+' have squared overlap '+['0','¼','','¾','1'][quarter]+'. '+outcome+' '+reason;
      buttons.forEach((el,i)=>el.setAttribute('aria-pressed',cases[i].includes(a)&&cases[i].includes(b)));
      inputs.forEach((button,n)=>{
        button.setAttribute('aria-pressed',pair.includes(n));
        button.style.color=tone(n);
        button.textContent=(a===n?'● ':b===n?'◆ ':'')+bits(n);
        button.setAttribute('aria-label',bits(n)+(n===a?', fixed input. Select to swap':', compare with '+bits(a)));
      });
      const mark=(n,x,y)=>n===a?`<circle cx="${x}" cy="${y}" r="5" fill="${tone(n)}"/>`:`<path d="M${x} ${y-6}l6 6 -6 6 -6 -6Z" fill="${tone(n)}"/>`;
      circles.forEach((el,k)=>{
        let art='<circle cx="65" cy="65" r="44" stroke="var(--muted)" fill="none"/>';
        for(const n of k?[4,5,6,7]:[0,2]){
          const [x,y]=dot(n);
          art+=`<circle cx="${x}" cy="${y}" r="2.5" fill="var(--muted)"/>`;
        }
        for(const n of pair.filter(n=>block(n)===k)){
          const [x,y]=dot(n);
          art+=`<path class="state-ray" d="M65 65L${x} ${y}" stroke="${tone(n)}" stroke-width="2"/>`;
          if(quarter===4&&n===b)art+=`<path d="M${x} ${y-11}l11 11 -11 11 -11 -11Z" fill="none" stroke="var(--rust)" stroke-width="2"/>`;
          else art+=mark(n,x,y);
        }
        el.innerHTML=`<svg role="img" aria-label="First bit ${k}, middle qubit on its Bloch circle" viewBox="0 0 130 130">${art}</svg>`;
      });
      labels.forEach((el,i)=>{
        const selected=pair.filter(n=>(n>>1)===i);
        const color=selected.length===1?tone(selected[0]):selected.length?'var(--ink)':'var(--muted)';
        el.innerHTML=`<svg aria-hidden="true" style="max-width:54%" viewBox="0 0 64 24"><path d="M2 12H59M51 5L59 12 51 19" fill="none" stroke="${color}" stroke-width="1.5"/></svg><span style="color:${color}">${bits(i,2)}</span>`;
      });
    };
    draw();
  }
  return {show,save:()=>pair.slice(),restore(scene,state){if(scene==='overlap'&&state){pair=state.slice();draw?.()}}};
}

// Keep the live controls in their Reader pane. Reattaching the same nodes
// preserves the selection across scrolls and has no asynchronous layout step.
function parityDiagram(){
  const box=document.createElement('div');
  box.className='figure-body';
  box.innerHTML=`<p>Choose the input bits in each parity. Try removing the third bit from what the receiver knows.</p>
<table data-part="masks">
<thead><tr><th scope="col">Parity</th><th scope="col">First</th><th scope="col">Second</th><th scope="col">Third</th></tr></thead>
<tbody></tbody>
</table>
<section aria-live="polite">
<div class="figure-result">
<h2 data-part="verdict"></h2>
<p data-part="reason"></p>
</div>
<table data-part="witness"><thead><tr><th>Input</th><th>Sent</th><th>Known</th><th>Wanted</th></tr></thead><tbody></tbody></table>
<p data-part="span"></p>
</section>
<p class="figure-controls"><button type="button" data-part="reset">Reset</button></p>`;
  const get=name=>box.querySelector('[data-part="'+name+'"]');
  let selection;
  const names = ['Sent','Known','Wanted'];
  const rows = names.map(name => {
    const row = get('masks').tBodies[0].insertRow();
    row.innerHTML = '<th scope="row">'+name+'</th>';
    return ['first','second','third'].map(bit => {
      const cell = row.insertCell();
      cell.innerHTML = '<label style="display:grid;place-items:center;min-height:2.5em"><input style="width:1.25em;height:1.25em" type="checkbox" aria-label="'+name+' parity, '+bit+' bit"></label>';
      const input = cell.querySelector('input');
      input.onchange = refresh;
      return input;
    });
  });
  const bits = x => x.toString(2).padStart(3,'0');
  const parity = v => (v ^ (v >> 1) ^ (v >> 2)) & 1;
  function refresh(){
    const [s,k,w] = rows.map(row => row.reduce((a,b) => 2*a + Number(b.checked),0));
    selection = [s,k,w];
    const span = [0,s,k,s^k];
    const i = span.indexOf(w);
    get('verdict').textContent = i < 0 ? 'Two inputs give different answers' : 'The receiver can decode';
    get('verdict').parentElement.classList.toggle('figure-warm',i < 0);
    get('span').textContent = 'Recoverable masks (1 selects a bit): '+[...new Set(span)].map(bits).join(', ')+'.';
    get('witness').hidden = i >= 0;
    if (i >= 0) {
      get('reason').textContent = ['The answer is always zero.','Use the transmitted bit.','Use the known bit.','Add the sent and known bits modulo two.'][i];
      return;
    }
    const v = [1,2,3,4,5,6,7].find(x => !parity(s&x) && !parity(k&x) && parity(w&x));
    get('reason').textContent = 'The receiver sees the same pair of bits in both cases.';
    const body = get('witness').tBodies[0];
    body.replaceChildren();
    for (const x of [0,v]){
      const row = body.insertRow();
      for (const value of [bits(x),parity(s&x),parity(k&x),parity(w&x)]) row.insertCell().textContent = value;
      row.lastElementChild.className = 'figure-warm';
    }
  }
  function set(masks){
    rows.forEach((row,i)=>row.forEach((input,j)=>{input.checked=Boolean(masks[i] & (4 >> j))}));
    refresh();
  }
  const reset=()=>set([6,3,5]);
  get('reset').onclick=reset;
  reset();
  return {box,save:()=>selection.slice(),restore:set};
}

function createGuide($,element,jump,root){
  const overlap=overlapDiagram($,element);
  const decoder=parityDiagram();
  const steps=profile.visuals, keys=Object.keys(steps);
  function show(key,claim,node){
    const step=steps[key];
    if(!step)return;
    showPlate($,element,step,node);
    for(const a of root.querySelectorAll('.chapters a:not(#indexLink)')){
      if(a.hash.slice(1)===key)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    if(step.scene==='overlap')overlap.show(step.scene);
    else {
      $('model').replaceChildren(decoder.box);
      $('figtitle').textContent=step.title;
      $('caption').replaceChildren();
    }
    const next=keys[(keys.indexOf(key)+1)%keys.length];
    $('text').append(jump(next,steps[next].title+' →'));
  }
  return {show,identify(){},save:()=>({pair:overlap.save(),masks:decoder.save()}),
    restore(state){
      if(state?.masks)decoder.restore(state.masks);
      if(state?.pair)overlap.restore('overlap',state.pair);
    }};
}

// The paper's standalone entry point shares this very same decoder.
const PUBLIC=false;
const standaloneParity=document.querySelector('[data-parity-page]');
if(standaloneParity){
  if(PUBLIC){
    const style=document.createElement('link');
    style.rel='stylesheet';
    style.href='../../proof/reader.css';
    document.head.append(style);
    document.getElementById('proof').href='../../read/#ex:decoding';
    try{
      document.documentElement.dataset.theme=parent.document.documentElement.dataset.theme||localStorage.theme||'atlas';
    }catch{}
  }
  standaloneParity.append(parityDiagram().box);
}
