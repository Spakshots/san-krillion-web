/* Display copy only. Question IDs, qualifying criteria, and answers are unchanged. */
function sanPlainPrompt(text, ride) {
 if(!text || (ride?.mode !== 'practice' && ride?.day && ride.day < '2026-12-15')) return text;
 return text
  .replace(/^Name a professor SDSU lists in (.+)\.$/, 'Name a professor at SDSU in $1.')
  .replace(/^Name an SDSU professor listed in (?:any of these departments: )?(.+)\.$/, (_, subjects) => {
   const departments=subjects.split('; ');
   return 'Name a professor at SDSU in '+(departments.length>1?new Intl.ListFormat('en-US',{type:'disjunction'}).format(departments):subjects)+'.';
  })
  .replace(/^Name a professor in SDSU’s tenured or tenure-track faculty directory\.$/, 'Name a tenured or tenure-track professor in SDSU’s faculty directory.')
  .replace(/\bwhose listed name starts with\b/g, 'whose name starts with')
  .replace(/\bin its (?:listed|published) name\b/g, 'in its name')
  .replace(/\bwith a title between (\w+) and (\w+) words\b/g, 'with a $1- to $2-word title')
  .replace(/\bName a public artwork in San Diego’s Civic Art Collection whose title starts with\b/, 'Name a public artwork in San Diego’s Civic Art Collection with a title starting with')
  .replace(/^Name a (.+) labeled in the regional SanGIS basemap\.$/, 'Name a $1 shown on the SanGIS regional map.')
  .replace(/^Name a named shopping center or plaza on the SanGIS regional basemap\.$/, 'Name a shopping center or plaza shown on the SanGIS regional map.')
  .replace(/^Name a City of San Diego park the city lists with (.+)\.$/, 'Name a City of San Diego park listed as having $1.')
  .replace(/^Name a titled artwork in San Diego’s Civic Art Collection displayed at (.+)\.$/, 'Name a work from San Diego’s Civic Art Collection on display at $1.')
  .replace(/^Name a work of art listed as viewable in San Diego’s Civic Art Collection\.$/, 'Name a work on view from San Diego’s Civic Art Collection.')
  .replace(/^Name a course listed by SDSU for its (.+)\.$/, 'Name an SDSU course offered in $1.')
  .replace(/^Name an SDSU recognized student organization/, 'Name an SDSU-recognized student organization')
  .replace(/^Name an SDSU classroom whose podium requires a key\.$/, 'Name an SDSU classroom with a podium that needs a key.')
  .replace(/^Name a room from the SDSU ITS classroom directory\.$/, 'Name a room in SDSU’s ITS classroom directory.')
  .replace(/^Name a bachelor’s major in SDSU’s published (.+) program listings\.$/, 'Name an SDSU bachelor’s major from the $1 program listings.')
  .replace(/^Name a subject in the SDSU Graduate Admissions master’s program directory\.$/, 'Name a field of study in SDSU’s Graduate Admissions directory of master’s programs.')
  .replace(/^Name an exhibition featured in The Nat’s archive of past shows\.$/, 'Name a past exhibition in The Nat’s archive.');
}
