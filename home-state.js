/* Infer meaningful saved learner activity without mutating or normalizing progress. */
(function (host) {
  "use strict";
  const known = new Set(['backend','fde','ai','data','platform','security','embedded']);
  const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const own = (v,k) => record(v) && Object.prototype.hasOwnProperty.call(v,k) ? v[k] : undefined;
  const some = (v,f) => record(v) && Object.values(v).some(f);
  const any = (v,f) => Array.isArray(v) && v.some(f);
  const words = v => typeof v === 'string' && v.trim().length > 0;
  const truth = v => v === true;
  const checkpoint = v => typeof v === 'string' && /^[0-2]-[01]$/.test(v);
  const stamp = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
  const session = v => checkpoint(own(v,'checkpoint')) && stamp(own(v,'started')) && [15,30,60].includes(own(v,'budget'));
  const evidence = v => words(own(v,'title')) && (words(own(v,'note')) || words(own(v,'url')));
  const application = v => words(own(v,'role')) && words(own(v,'company'));
  const recall = v => Number.isInteger(own(v,'attempts')) && own(v,'attempts') >= 1 && own(v,'attempts') <= 999 && ['miss','hint','recall'].includes(own(v,'outcome'));
  const goalKeys = ['explore','portfolio','interview'];
  const planner = (v,ids) => ids.includes(own(v,'path')) && goalKeys.includes(own(v,'goal')) && [15,30,60].includes(own(v,'minutes')) && [2,3,5].includes(own(v,'days')) && typeof own(v,'planning') === 'boolean';
  const found = (reason,pathId=null) => ({returning:true,reason,pathId});
  function activity(book) {
    const program=own(book,'program');if(own(program,'focusTask')||own(program,'landing')==='plan')return 'program-plan';if(words(own(program,'resume'))||any(own(program,'work'),n=>words(own(n,'observation'))&&words(own(n,'method'))))return 'program-module';if(own(program,'minutes')||any(own(program,'planNotes'),n=>words(own(n,'observation'))))return 'program-plan';
    if(any(own(book,'gateNotes'),n=>words(own(n,'observation'))&&words(own(n,'method'))))return 'gate-observation';
    if(some(own(book,'checks'),truth) || some(own(book,'proofs'),words)) return 'checkpoint';
    if(any(own(book,'evidence'),evidence)) return 'portfolio-evidence';
    const project = own(book,'project');
    if(['0','1'].includes(project) || (project==='custom' && words(own(book,'custom')))) return 'project';
    if(any(own(book,'applications'),application)) return 'application';
    if(some(own(book,'interviews'),words)) return 'interview';
    if(some(own(book,'notes'),words)) return 'lesson-note';
    const s=own(book,'sessions');
    if(any(own(s,'history'),v=>session(v)&&stamp(own(v,'ended'))&&v.ended>=v.started&&words(own(v,'working')))) return 'session-history';
    if(some(own(book,'practice'),recall)) return 'review-practice';
    const r=own(book,'rehearsal');
    if(['observation','decision','next'].some(k=>words(own(r,k))) || any(own(r,'checks'),truth)) return 'rehearsal';
    if([0,1,2].includes(own(book,'quiz'))) return 'quiz';
    if(some(own(book,'favoriteResources'),truth)) return 'reading-bookmark';
    if(some(own(book,'fits'),truth)) return 'role-fit';
    return null;
  }
  function resolve(tracks,state) {
    const ids=Array.isArray(tracks)?[...new Set(tracks.map(t=>own(t,'id')).filter(id=>known.has(id)))]:[];
    const paths=own(state,'paths'), last=own(state,'last');
    const recent=ids.includes(last)?[last,...ids.filter(id=>id!==last)]:ids;
    for(const id of recent)if(session(own(own(own(paths,id),'sessions'),'active')))return found('active-session',id);
    if(ids.includes(last)) {
      const signal=activity(own(paths,last));
      if(signal)return found(signal,last);
    }
    const profile=own(own(state,'settings'),'planner');
    if(planner(profile,ids))return found('study-plan',profile.path);
    for(const id of ids){
      const signal=activity(own(paths,id));
      if(signal)return found(signal,id);
    }
    const p=own(state,'prefs'), pick=own(p,'interest');
    if(ids.includes(pick))return found('saved-interest',pick);
    for(const key of ['shortlist','bookmarks']){
      const saved=own(p,key);
      const match=Array.isArray(saved)?saved.find(id=>ids.includes(id)):undefined;
      if(match)return found('path-bookmark',match);
    }
    if(words(own(p,'goal')))return found('weekly-goal');
    return {returning:false,reason:'no-activity',pathId:null};
  }
  host.FieldHomeState=Object.freeze({resolve});
})(window);
