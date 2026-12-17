'use strict';
const assert=require('node:assert/strict');
const {Mesa}=require('../js/core/engine.js');
const person={q:'Name any SDSU professor or lecturer.',a:[
 {names:['Ana de la Cruz']},{names:['Jamie Lee Jr.','Lee']},{names:['Taylor Lee']},
 {names:['Áine O’Neill']},{names:['To Ng']},{names:['Sam Smith-Jones']},
]};
const lookup=(q,value)=>Mesa.surnameSuggestions(q,value).map(({names})=>names[0]);
assert.deepEqual(lookup(person,'Lee'),['Jamie Lee Jr.','Taylor Lee']);
assert.deepEqual(lookup(person,'NG'),['To Ng']);
assert.deepEqual(lookup(person,'Cruz'),['Ana de la Cruz']);
assert.deepEqual(lookup(person,'de la cruz'),['Ana de la Cruz']);
assert.deepEqual(lookup(person,"O'Neill"),['Áine O’Neill']);
assert.deepEqual(lookup(person,'Smith-Jones'),['Sam Smith-Jones']);
assert.deepEqual(lookup(person,'Áine'),[]);
assert.equal(Mesa.match(person,'Jamie Lee Jr.').names[0],'Jamie Lee Jr.');
for(const q of ['Name an SDSU building.', 'Name an NFL franchise that drafted an Aztec football player.', 'Name a course in SDSU’s catalog about coaches.']){
 assert.deepEqual(lookup({...person,q},'Lee'),[]);
}
for(const q of ['Name someone on an SDSU roster.', 'Name a former SDSU football player.', 'Name an Aztec listed as a pitcher.']){
 assert.deepEqual(lookup({...person,q},'Ng'),['To Ng']);
}
console.log('Surname shorthand, ambiguity, punctuation, particles and non-person scope pass.');
