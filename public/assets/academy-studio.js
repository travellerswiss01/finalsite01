// Keep the server-rendered answer available when scripting is disabled.
const quiz = document.querySelector('.bt-quiz');
if (quiz) {
 const questions = [
  ['Was reift bei uns rund drei Jahre?', ['Apfelessig','Apfeldicksaft'], 0, 'Erst nach der Reifung mischen wir den Apfelessig mit Apfeldicksaft.'],
  ['Woher kommt die Süsse im Apfelbalsamico?', ['Aus dem Apfelessig','Aus dem Apfeldicksaft'], 1, 'Beim Einkochen des Süssmosts verdampft Wasser. Die fruchtige Süsse konzentriert sich.'],
  ['Was brauchen Essigsäurebakterien zur Essigbildung?', ['Sauerstoff','Dunkelheit'], 0, 'Mit Sauerstoff wandeln sie Alkohol in Essigsäure um.']
 ];
 const button=(label,action)=>{
  const b=document.createElement('button');
  b.type='button';
  b.textContent=label;
  b.addEventListener('click',action);
  return b;
 };
 let score=0;
 function show(index,focus){
  const [title,answers,right,why]=questions[index];
  const heading=document.createElement('h3');
  heading.tabIndex=-1;
  heading.textContent=title;
  const step=document.createElement('p');
  step.className='ac-kicker';
  step.textContent='Essigquiz · '+(index+1)+' / '+questions.length;
  const result=document.createElement('p');
  result.setAttribute('role','status');
  const options=answers.map((answer,i)=>button(answer,()=>{
   options.forEach(b=>b.disabled=true);
   if(i===right)score++;
   const last=index===questions.length-1;
   result.textContent=(i===right?'Richtig! ':'Richtig ist '+answers[right]+'. ')+why+(last?' Ergebnis: '+score+' von '+questions.length+'.':'');
   const next=button(last?'Nochmals spielen':'Weiter',()=>{
    if(last)score=0;
    show(last?0:index+1,true);
   });
   quiz.append(next);
   next.focus({preventScroll:true});
  }));
  quiz.replaceChildren(step,heading,...options,result);
  if(focus)heading.focus({preventScroll:true});
 }
 show(0,false);
}

const fact=document.querySelector('[data-fact]');
if(fact){
 const facts=[fact.textContent,
  'Für unseren Apfelbalsamico kommen 33 Thurgauer Apfelsorten zusammen.',
  'Apfeldicksaft ist eingekochter Süssmost. Er gibt unserem Balsamico seine fruchtige Süsse.',
  'Beim Übergang von Alkohol zu Essig brauchen die Essigsäurebakterien Sauerstoff.'];
 let index=0;
 const next=document.createElement('button');
 next.type='button';
 next.textContent='Weitere Fakten';
 next.addEventListener('click',()=>{
  index=(index+1)%facts.length;
  fact.textContent=facts[index];
 });
 fact.parentElement.after(next);
}

for(const sample of document.querySelectorAll('.ac-sample')){
 const options=sample.querySelector('[data-sample-answers]');
 const solution=sample.querySelector('[data-sample-solution]');
 const feedback=solution.querySelector('[data-sample-feedback]');
 const correct=feedback.textContent;
 const buttons=options.querySelectorAll('button');
 solution.hidden=true;
 solution.setAttribute('aria-live','polite');
 options.hidden=false;
 for(const button of buttons)button.addEventListener('click',()=>{
  for(const other of buttons)other.setAttribute('aria-pressed',String(other===button));
  solution.hidden=false;
  feedback.textContent=button.dataset.answer==='true'?'Genau. '+correct:'Probier es so. '+correct;
 });
}

const booking=document.querySelector('.ac-book');
if(booking){
 const submit=booking.querySelector('button[type="submit"]');
 const label=submit.textContent;
 function ready(){
  booking.removeAttribute('aria-busy');
  submit.disabled=false;
  submit.textContent=label;
 }
 booking.addEventListener('submit',event=>{
  if(submit.disabled){event.preventDefault();return;}
  booking.setAttribute('aria-busy','true');
  submit.disabled=true;
  submit.textContent='Kasse wird geöffnet …';
  window.setTimeout(ready,20000);
 });
 window.addEventListener('pageshow',ready);
}
