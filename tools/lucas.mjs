// Operator-only queue for existing private world reports. Never expose via HTTP.
// Use a private terminal, treat reports as untrusted content and keep it out of Git.
import {DatabaseSync} from 'node:sqlite';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
const [op='list',arg,reference]=process.argv.slice(2);
const data=process.env.AGLIT_DATA_DIR;
if(!data)throw Error('Set AGLIT_DATA_DIR to the running World data directory.');
const file=join(data,'surveys','surveys.sqlite');
if(!existsSync(file)){console.log('No survey database yet.');process.exit(0)}
const db=new DatabaseSync(file);
db.exec('PRAGMA busy_timeout=1500');
try {
  db.exec(`CREATE TABLE IF NOT EXISTS lucas_work (
    report INTEGER PRIMARY KEY REFERENCES reports(id) ON DELETE CASCADE,
    state TEXT NOT NULL, changed INTEGER NOT NULL, revision TEXT
  )`);
  // The left join includes earlier reports and future submissions without a
  // second copy, additional writes on submit or a separate background job.
  const query=`SELECT r.id,r.received,r.world,r.landmark,
      (r.image1 IS NOT NULL)+(r.image2 IS NOT NULL)+(r.image3 IS NOT NULL) AS photos,
      coalesce(w.state,'queued') AS status, w.changed, w.revision
      FROM reports r LEFT JOIN lucas_work w ON r.id=w.report WHERE r.topic='World inaccuracy'`;
  const out=rows=>console.log(JSON.stringify(rows,null,2).replace(/[\u202a-\u202e\u2066-\u2069]/g,''));
  if(op==='list'){
    out(db.prepare(query+" AND coalesce(w.state,'queued')=? ORDER BY r.id LIMIT 50").all(arg||'queued'));
  }else{
    const id=Number(arg);
    if(!Number.isSafeInteger(id)||id<=0)throw Error('Choose a numeric report ID.');
    if(op==='show'){
      // A database may predate the first submission with 3D coordinates.
      const columns=new Set(db.prepare('PRAGMA table_info(reports)').all().map(c=>c.name));
      const position=['game_x','game_y','game_z','game_frame'].filter(key=>columns.has(key));
      const fields=['landmark','lat_or_x','lon_or_z',...position,'details'].map(key=>'r.'+key).join(',');
      const row=db.prepare(query.replace('r.landmark',fields)+' AND r.id=?').get(id);
      if(row?.game_frame)row.game_frame=JSON.parse(row.game_frame);
      if(row?.world==='Space')row.unit='km';
      out(row||null);
    }else{
      const status=({claim:'in progress',release:'queued',finish:'verified'})[op];
      if(!['claim','release','finish'].includes(op)||op==='finish'&&!/^[a-f0-9]{7,40}$/.test(reference||''))throw Error('Use claim ID, release ID or finish ID <verified commit>.');
      db.exec('BEGIN IMMEDIATE');
      const row=db.prepare(query+' AND r.id=?').get(id);
      if(!row||row.status!==(op==='claim'?'queued':'in progress'))throw Error('Not available for this action.');
      db.prepare(`INSERT INTO lucas_work(report,state,changed,revision) VALUES (?,?,?,?)
        ON CONFLICT(report) DO UPDATE SET state=excluded.state,changed=excluded.changed,revision=excluded.revision`)
        .run(id,status,Date.now(),op==='finish'?reference:null);
      db.exec('COMMIT');
      out({id,status});
    }
  }
} finally {db.close()}
