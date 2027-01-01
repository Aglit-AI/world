// Wat Muang approaches, 14.593451 N 100.3784285 E. Overture z14, 2026-12-30.
// Tier 3 inferred finishes only. Exclude the three sculpted temple courts.
// North range, south range, eastern approach and outer service roofs.
const finishes = [
  ['#ead9b7','#a44f33'],
  ['#e0cda8','#924933'],
  ['#efe1c7','#a95938'],
  ['#d6cbb6','#727f7c']
]

const ranges = new Map([
  ['overture-03de94e2-e688-4cb7-8865-30910be293f9',0],
  ['overture-07399a91-fe79-4180-b127-6fff5cdab4ac',0],
  ['overture-097f06fd-f639-457f-868b-bc4af75fca71',1],
  ['overture-0be475ed-8a8e-4a37-b308-f8e43339faa4',0],
  ['overture-1194e83c-2435-4f92-a28a-4ef4a1b14bd6',3],
  ['overture-14dd3658-85d3-476b-a9e7-afee1b5f2e81',1],
  ['overture-1dc76dda-ea58-4c5a-8b06-e819cb6e67ee',0],
  ['overture-2642e1b5-3142-46e2-bad5-dd9e1d9f6724',0],
  ['overture-2b0fc3a7-2cfc-48b8-9e57-05dec48c7919',3],
  ['overture-2cd5f7a3-7632-4a96-9f03-6b18727d993a',2],
  ['overture-361cd70b-5982-4f3c-9cf8-d97a185a2937',0],
  ['overture-36ced95c-7e60-44f1-8a8b-1480858e6083',0],
  ['overture-36da748f-50bb-4eb0-939c-e5e71cc79707',3],
  ['overture-3e2b2733-2094-490f-b8b3-13c794912bf1',0],
  ['overture-446d4a4c-1bcc-40e6-89b4-980089435c39',2],
  ['overture-45e15c66-a852-4081-a821-f41bbf8d85df',0],
  ['overture-467114cb-d942-407c-b238-efe95453799a',1],
  ['overture-4df26713-a754-4f59-a632-565c7dff93be',3],
  ['overture-4e9c8e75-3155-459f-b90c-f7f7a52de91b',0],
  ['overture-5035c881-85a5-4e39-94cd-bbd4e9798228',2],
  ['overture-5a191ef4-717c-4493-b783-ef838b181863',0],
  ['overture-5b83dc4d-a3da-4fff-9331-b18155de3f6d',0],
  ['overture-5f09a386-787c-4b76-a48b-7ede9a5f0690',0],
  ['overture-60e156c6-77f9-432d-92f8-9c9deb836e4e',0],
  ['overture-62c19c11-74d5-4dda-afd7-1ad88c9e906a',2],
  ['overture-64e814b8-22bc-4a1f-ad56-febf9a67b3fe',3],
  ['overture-677330ad-b1b5-42aa-8c39-a47c915cbf0d',1],
  ['overture-69184c00-c339-4eb3-92b6-3cbad55c68ec',0],
  ['overture-72647acf-0077-4525-b41f-2edcde3680b5',3],
  ['overture-74483e95-632c-46de-b776-9e2d9931d9e3',1],
  ['overture-748af235-f282-49fb-9029-559dcf01aceb',1],
  ['overture-75365957-9736-4705-83d1-959b34cb86ec',1],
  ['overture-776bc8dd-9e9d-47d2-b3af-366f2d7ffcfd',3],
  ['overture-7775f46e-7117-45ed-9a14-0fc8fe8b6c3e',0],
  ['overture-778602f2-8980-4b6a-9f4a-d935956c8bc8',0],
  ['overture-7bcbf2ae-183c-482f-869f-937f64cf2405',0],
  ['overture-7cdcf73a-e7dc-46b4-a30c-3b94df773f31',3],
  ['overture-80d55a76-9ab2-416f-9a0a-5e25bfe1fd66',1],
  ['overture-8708307d-e5bc-4e80-9064-3fb9d0cebe97',1],
  ['overture-8775741b-a9be-4bbc-a93b-71bdcdfc661a',0],
  ['overture-899da3f4-150a-4662-a7ed-d7f69bc37db4',3],
  ['overture-8a519031-999b-4a2c-abdc-e76a102fc11c',0],
  ['overture-8a55d27f-024b-478d-95ca-74f4e44d12be',1],
  ['overture-8d921820-371a-4a47-96e4-c8ee34caed32',1],
  ['overture-96a5d681-d0dc-4c74-837d-3d7204b975f6',0],
  ['overture-99001ca4-8419-4fc4-a271-35b18d3d7d1d',2],
  ['overture-9a0c1cd7-60ab-4f05-aa01-b2307d8bdeff',2],
  ['overture-a1e77453-089f-4e2d-89c8-1178689294e5',0],
  ['overture-af388b8f-7cd3-40bb-bbec-b0b1794af48d',3],
  ['overture-bb9e3282-b633-46b9-b2c9-5a44d5b10581',3],
  ['overture-bcfd5664-dd27-4168-9296-bee85ff0cc89',3],
  ['overture-bd7a0b79-aa64-41e0-9f3d-ac044e5533ec',1],
  ['overture-c7c31506-d1b0-46f6-80d0-cceaabfc637c',0],
  ['overture-c88692bf-7241-45e3-8535-afe9da82bf3c',3],
  ['overture-cc8104f0-ad2f-4781-a4b9-0fe129019c17',1],
  ['overture-ce5f87aa-87eb-4424-afe5-d33ec650529b',0],
  ['overture-d58ab4f7-0347-485f-aa5d-e975b7640baf',1],
  ['overture-dbceace4-e13c-429f-a27b-81c936f7638c',0],
  ['overture-ddd274b3-9410-437a-a4fa-7519496c9d54',0],
  ['overture-dfe4e3f4-1b5a-4741-aa92-bfac3843c7e4',1],
  ['overture-e73efce5-927d-4d9a-9b03-ffe371f0c6e8',0],
  ['overture-eb3350b8-1b48-4360-b33b-1603ba212bf3',0],
  ['overture-ec780da3-3d26-4627-b0a1-e046804c22ac',0],
  ['overture-ecbcc5af-4f35-4b5a-a1dd-64ab770039ba',0],
  ['overture-ed4b02cd-7306-4568-9b82-9a055b2a2c1c',1],
  ['overture-ed86d48a-78b1-4e4e-b923-85ca8dce4131',3],
  ['overture-ee2388dd-f04d-4098-9c55-9c067f0ba19d',3],
  ['overture-ee8f1925-25f0-4379-9058-aa0b570a592b',0],
  ['overture-f0616763-08d3-4e4e-9e1b-6ec210075bdd',3],
  ['overture-f2ad0d47-0e0a-4de7-a20d-96563a78f19d',1],
  ['overture-fb7463f5-8cd6-4985-9729-a4e08bb22620',2],
  ['overture-ff443071-60cb-43b4-a3f7-72f6e218e825',1],
  ['overture-ff96594d-1286-485e-8bd8-1e43bdb085af',0]
])

export function apply(data,frame,key,i,j){
  if(i!==12760 || j!==7520)return
  for(const cell of data.cells.values())for(const h of cell.houses){
    const range=ranges.get(h.id)
    if(range===undefined || h.rim?.length!==1 || h.protected || h.authored ||
       h.campusArt || h.model || h.profile || h.part || h.lift || h.residence ||
       h.tiered || h.entryId || h.draw || h.edited || h.measured ||
       h.detailTier<=2 || h.coverageTier<=2 || h.glass || h.styleInfo ||
       h.material || h.metadata?.['building:material'] || h.colour || h.nearCoat ||
       h.streetscape?.wallTone || h.tile || h.nearTile || h.roofEvidence ||
       h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial ||
       h.streetscape?.roofTone)continue
    const [colour,tile]=finishes[range]
    Object.assign(h,{colour,tile})
  }
}
