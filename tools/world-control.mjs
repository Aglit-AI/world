// Usage: node tools/world-control.mjs new [latitude longitude]
//        node tools/world-control.mjs ID get_player_state
//        node tools/world-control.mjs ID look_at '{"heading":90}'
import {randomBytes} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const [key,command,argument,flag] = process.argv.slice(2);
const origin = 'http://localhost:8801';
if (key === 'new') {
  const id = randomBytes(16).toString('hex');
  const url = new URL('/dev/world-agent',origin);
  if (command || argument) {
    if (!command || !argument || !Number.isFinite(+command) || !Number.isFinite(+argument) ||
        Math.abs(+command)>85 || Math.abs(+argument)>180) throw Error('Expected latitude longitude');
    url.searchParams.set('start',Number(command)+','+Number(argument));
  }
  url.hash = id;
  console.log(JSON.stringify({id,open:url.href,mcp:origin+'/dev/world-mcp'}));
} else {
  if (!/^[a-f0-9]{32}$/.test(key) || !command) throw Error('Use new or ID command [JSON]');
  const list = command === 'list';
  const args = argument ? JSON.parse(argument) : {};
  const response = await fetch(origin+'/dev/world-mcp',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',
      ...(flag === '--dispatch' && command === 'send_message' ? {'X-World-Dispatch':'1'} : {})},
    body:JSON.stringify({id:1,jsonrpc:'2.0',method:list?'tools/list':'tools/call',
      params:list?{}:{name:command,arguments:args}})
  });
  if (!response.ok) throw Error('Local World HTTP '+response.status);
  const {error,result} = await response.json();
  if (error) throw Error(error.message);
  if (list) console.log(JSON.stringify(result.tools,null,2));
  else if (result.isError) throw Error(result.content[0].text);
  else if (result.content[0].type === 'image') {
    const file = flag || 'world-view-'+Date.now()+'.jpg';
    writeFileSync(file,Buffer.from(result.content[0].data,'base64'),{flag:'wx',mode:0o600});
    console.log(file);
  } else console.log(result.content[0].text);
}

