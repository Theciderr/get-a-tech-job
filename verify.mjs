import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('./',import.meta.url));
for(const args of [['tests.js'],['visual-tests.js'],['challenges.test.mjs'],['pilot.test.mjs'],['persistence-v4.test.mjs'],['v4-flow.test.mjs'],['sessions.test.mjs'],['persistence-v5.test.mjs'],['quickfind.test.mjs'],['v5-flow.test.mjs'],['release-metrics.mjs'],['practice-bank.test.mjs'],['practice.test.mjs'],['counterfactual.test.mjs'],['persistence-v6.test.mjs'],['v6-flow.test.mjs'],['home-state.test.mjs'],['starter-context.test.mjs'],['v7-flow.test.mjs'],['return-home.test.mjs'],['career-v8.test.mjs'],['v9-flow.test.mjs'],['bridge.test.mjs'],['fundamentals.test.mjs'],['application-brief.test.mjs'],['today.test.mjs'],['design-integrity-tests.js'],['v2-tests.js'],['labs-tests.js'],['backend-tests.mjs'],['erase-tests.mjs'],['distribution-tests.mjs'],['dev-server.mjs','--self-test']]){const s=spawnSync(process.execPath,args,{cwd,stdio:'inherit'});if(s.status!==0)process.exit(s.status??1);}
console.log('All Fieldwork release suites passed.');

