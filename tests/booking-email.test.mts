import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHandler, prepareBooking, renderEmails } from '../netlify/functions/booking-email.mts';
import { BOOKING_TIME_SLOTS, todayInParis, isValidBookingDate, normalizeAddonIds, toggleAddonId } from '../src/utils/bookingRules.js';

// Tests must not inherit deployment credentials or perform real network I/O.
process.env.BOOKING_EMAIL_PROVIDER = 'ovh';
for (const key of ['BREVO_API_KEY', 'BOOKING_SENDER_EMAIL', 'BOOKING_OWNER_EMAIL', 'OVH_SMTP_PASSWORD', 'OVH_TEST_TOKEN']) delete process.env[key];
globalThis.fetch = async () => { throw new Error('Unmocked network request forbidden in booking tests'); };
const handler = makeHandler(() => { throw new Error('Unmocked SMTP transport forbidden in booking tests'); });
const sample = { fullName: 'Client test', phone: '0612345678', email: 'client@example.com', formulaId: 'int-prestige', vehicleType: 'citadine', selectedAddonIds: ['sand'], distanceKm: 20, isWorkplace: false, date: todayInParis(new Date(Date.now() + 86400000)), timeSlot: BOOKING_TIME_SLOTS[0].value, cityName: 'Camaret-sur-Aigues', customAddress: 'Adresse de démonstration', vehicleModelDetails: 'Hyundai i30', comments: '' };
// Use a real existing option identifier, independent of its display name.
const { ADDONS } = await import('../src/data/addons.ts');
sample.selectedAddonIds = [ADDONS.find(item => item.name === 'Sable')!.id];
const req = (body = sample, origin = 'https://cleanrauto.fr') => new Request('https://cleanrauto.fr/.netlify/functions/booking-email', { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('server calculates prices and escapes customer HTML', () => {
  const booking = prepareBooking({ ...sample, fullName: '<script>alert(1)</script>', total: '0€' });
  assert.equal(booking.total, '115,50 €');
  const mail = renderEmails(booking, 'CRA-TEST').customer;
  assert.ok(mail.htmlContent.includes('&lt;script&gt;'));
  assert.ok(!mail.htmlContent.includes('<script>'));
  assert.ok(mail.textContent.includes('reste à confirmer'));
});
test('invalid booking and cross-origin requests send no emails', async () => {
  assert.equal((await handler(req(sample, 'https://example.com'))).status, 403);
  assert.equal((await handler(req({ ...sample, email: 'invalid' }))).status, 400);
  assert.equal((await handler(req({ ...sample, distanceKm: -1 }))).status, 400);
});
test('missing configuration fails closed, even with obsolete credentials', async () => {
  const old = {...process.env};
  try {
    delete process.env.OVH_SMTP_PASSWORD;
    process.env.BREVO_API_KEY = 'obsolete-test-key';
    assert.equal((await handler(req())).status, 503);
    process.env.OVH_SMTP_PASSWORD = 'mock-password';
    delete process.env.BOOKING_EMAIL_PROVIDER;
    assert.equal((await handler(req())).status, 503);
    process.env.BOOKING_EMAIL_PROVIDER = 'brevo';
    assert.equal((await handler(req())).status, 503);
  } finally { process.env = old; }
});
test('delivery success and partial failures report the true reception state', async () => {
  const old = {...process.env};
  try {
    process.env.OVH_SMTP_PASSWORD = 'mock-password';
    let sent: any[] = [];
    const success = await makeHandler(() => async mail => {sent.push(mail)})(req());
    assert.deepEqual({ ...(await success.json()), reference: undefined }, { ok: true, confirmationSent: true, reference: undefined });
    assert.equal(sent.length, 2);
    assert.equal(sent[0].to, 'contact@cleanrauto.fr');
    assert.equal(sent[0].replyTo.address, sample.email);
    assert.equal(sent[1].to, sample.email);
    assert.equal((await makeHandler(() => async () => { throw new Error('owner failed'); })(req())).status, 502);
    let calls = 0;
    const partial = await (await makeHandler(() => async () => { if (++calls===2) throw new Error('confirmation failed'); })(req())).json();
    assert.equal(partial.ok, true);
    assert.equal(partial.confirmationSent, false);
  } finally { process.env = old; }
});

test('compound first and last names are preserved; legacy names are not guessed', () => {
  const booking = prepareBooking({ ...sample, firstName: 'Jean Pierre', lastName: 'De la Tour' });
  assert.equal(booking.name, 'Jean Pierre De la Tour');
  assert.equal(booking.firstName, 'Jean Pierre');
  assert.equal(booking.lastName, 'De la Tour');
  assert.equal(prepareBooking(sample).firstName, '');
  assert.throws(() => prepareBooking({ ...sample, firstName: 'Jean', lastName: '' }));
});

test('booking dates follow Paris time and reject past or impossible dates', () => {
  const now = new Date('2026-10-15T23:30:00Z');
  assert.equal(todayInParis(now), '2026-10-16');
  assert.equal(isValidBookingDate('2026-10-15', now), false);
  assert.equal(isValidBookingDate('2026-10-16', now), true);
  assert.equal(isValidBookingDate('2027-02-30', now), false);
  assert.equal(isValidBookingDate('2028-02-29', now), true);
  assert.throws(() => prepareBooking({ ...sample, date: '2020-01-01' }));
});

test('exterior options replace each other in either order and never charge twice', () => {
  const essential = 'ext-essentiel-option';
  const premium = 'ext-premium-option';
  assert.deepEqual(toggleAddonId(['sand', essential], premium), ['sand', premium]);
  assert.deepEqual(toggleAddonId(['dog-hair', premium], essential), ['dog-hair', essential]);
  assert.deepEqual(toggleAddonId([premium], premium), []);
  assert.deepEqual(normalizeAddonIds([essential, premium]), [premium]);
  assert.throws(() => prepareBooking({ ...sample, selectedAddonIds: [essential, premium] }));
  assert.throws(() => prepareBooking({ ...sample, selectedAddonIds: ['sand', 'sand'] }));
  const booking = prepareBooking({ ...sample, selectedAddonIds: toggleAddonId([essential], premium) });
  assert.equal(booking.total, '145,50 €');
});

test('displayed and submitted time slots match, including older open forms', () => {
  assert.equal(BOOKING_TIME_SLOTS[0].value, '08h30 - 11h30');
  for (const slot of BOOKING_TIME_SLOTS) {
    const booking = prepareBooking({ ...sample, timeSlot: slot.value });
    assert.equal(booking.rows.find(row => row[0] === 'Créneau souhaité')?.[1], slot.value);
  }
  const legacy = prepareBooking({ ...sample, timeSlot: '09h00 - 12h00' });
  assert.equal(legacy.rows.find(row => row[0] === 'Créneau souhaité')?.[1], '08h30 - 11h30');
  assert.throws(() => prepareBooking({ ...sample, timeSlot: '02h00 - 03h00' }));
});

test('Deux voitures indépendantes, un trajet et deux récapitulatifs', () => {
  const secondVehicle = {vehicleType:'suv',formulaId:'int-confort',selectedAddonIds:['dog-hair'],model:'T-Roc <demo>'};
  const input={...sample,selectedAddonIds:[],secondVehicle};
  const booking=prepareBooking(input);
  assert.equal(booking.total,'214,50 €');
  assert.equal(booking.rows.filter(([k])=>k==='Déplacement estimé').length,1);
  for(const mail of Object.values(renderEmails(booking,'DUO'))){
    assert.ok(mail.htmlContent.includes('T-Roc &lt;demo&gt;'));
    assert.ok(mail.textContent.includes('214,50 €'));
  }
  assert.equal(prepareBooking({...input,distanceKm:8}).total,'208,00 €');
  assert.equal(prepareBooking({...input,secondVehicle:{...secondVehicle,vehicleType:'remise_a_neuf'}}).total,'Sur devis');
  assert.throws(()=>prepareBooking({...input,secondVehicle:{...secondVehicle,formulaId:'unknown'}}));
  assert.throws(()=>prepareBooking({...input,secondVehicle:{...secondVehicle,selectedAddonIds:['sand','sand']}}));
});

test('Devis professionnel avec deux groupes et une fréquence', async()=>{
 const payload={kind:'fleet',fullName:'Test',email:'client@example.com',phone:'0612345678',company:'Test <Flotte>',city:'Orange',freq:'Mensuel',note:'Rotation',rows:[{n:'5',cat:'Citadine',model:'Clio',service:'Intérieur'},{n:'2',cat:'Fourgon',model:'Master',service:'Intérieur et extérieur'}]}
 const booking=prepareBooking(payload)
 for(const mail of Object.values(renderEmails(booking,'FLOTTE'))){
  assert.match(mail.htmlContent,/Test &lt;Flotte&gt;/)
  assert.match(mail.textContent,/Nombre de véhicules : 7/)
  assert.match(mail.textContent,/Master/)
 }
 assert.throws(()=>prepareBooking({...payload,rows:[]}))
 assert.throws(()=>prepareBooking({...payload,rows:[{...payload.rows[0],n:'-2'}]}))
 const saved={...process.env}
 const sends:any[]=[]
 try{
  process.env.OVH_SMTP_PASSWORD='mock-password'
  const ovh=makeHandler(() => async mail=>{sends.push(mail)})
  const res=await ovh(req(payload as any))
  assert.equal(res.status,200);assert.equal(sends.length,2)
  assert.equal(sends[0].replyTo.address,payload.email);assert.equal(sends[1].to,payload.email)
 }finally{process.env=saved}
})

test('OVH transport preserves both emails without sharing contacts with Brevo', async () => {
  const { makeHandler } = await import('../netlify/functions/booking-email.mts');
  const old = { ...process.env };
  const orig = globalThis.fetch;
  const sent: any[] = [];
  try {
    process.env.BOOKING_EMAIL_PROVIDER = 'ovh';
    delete process.env.OVH_SMTP_PASSWORD;
    const ovh = makeHandler(() => async mail => { sent.push(mail); });
    assert.equal((await ovh(req())).status, 503);
    process.env.OVH_SMTP_PASSWORD = 'mock-password';
    globalThis.fetch = async () => { throw new Error('external request forbidden in this test'); };
    const res = await ovh(req());
    assert.equal(res.status, 200);
    assert.equal((await res.json()).confirmationSent, true);
    assert.equal(sent.length, 2);
    assert.equal(sent[0].to, 'contact@cleanrauto.fr');
    assert.equal(sent[0].replyTo.address, sample.email);
    assert.equal(sent[1].to, sample.email);
    assert.equal(sent[0].headers['Auto-Submitted'], 'auto-generated');
    assert.equal(sent[0].headers['X-Auto-Response-Suppress'], 'All');
    assert.equal(sent[0].headers.Precedence, 'bulk');
    assert.equal(sent[1].headers.Precedence, undefined);
    assert.match(sent[1].text, /reste à confirmer/);
    assert.equal((await makeHandler(() => async () => { throw new Error('owner failed'); })(req())).status, 502);
    let n = 0;
    const partial = await makeHandler(() => async () => { if (++n === 2) throw new Error('customer failed'); })(req());
    assert.equal((await partial.json()).confirmationSent, false);
    const fleet = {kind:'fleet',fullName:'Test',email:'client@example.com',phone:'0612345678',company:'Test',city:'Orange',freq:'Mensuel',note:'Rotation',rows:[{n:'5',cat:'Citadine',model:'Clio',service:'Intérieur'}]};
    assert.equal((await ovh(req(fleet as any))).status, 200);
    assert.equal(sent[2].to, 'contact@cleanrauto.fr');
    assert.match(sent[2].subject, /Devis flotte/);
  } finally { globalThis.fetch = orig; process.env = old; }
});

test('isolated preview refuses unauthenticated calls or any real recipient', async () => {
  const old = {...process.env};
  const sent:any[] = [];
  try {
    process.env.OVH_TEST_TOKEN='a-unique-preview-secret';
    process.env.OVH_SMTP_PASSWORD='mock';
    process.env.BOOKING_EMAIL_PROVIDER='brevo';
    const fake = makeHandler(() => async mail => {sent.push(mail)}, true);
    const signed = (body:any) => {const r=req(body);r.headers.set('x-cleanr-test-token', process.env.OVH_TEST_TOKEN!); return r;};
    assert.equal((await fake(req(sample))).status,403);
    assert.equal((await fake(signed({...sample,fullName:'TEST TECHNIQUE',email:'external@example.com'}))).status,403);
    assert.equal((await fake(signed({...sample,fullName:'Normal',email:'contact@cleanrauto.fr'}))).status,403);
    assert.equal(sent.length,0);
    assert.equal((await fake(signed({...sample,fullName:'TEST TECHNIQUE - AUCUN RENDEZ-VOUS',email:'contact@cleanrauto.fr'}))).status,200);
    assert.equal(sent.length,2);
    assert.ok(sent.every(m=>m.to==='contact@cleanrauto.fr'&&m.subject.startsWith('[TEST - AUCUN RENDEZ-VOUS]')));
  } finally {process.env=old}
});

test('16 approved utility rates are identical on the website and server', async () => {
  const { FORMULAS, VEHICLE_OPTIONS, getFormulaDuration } = await import('../src/data/packages.ts');
  const expected: Record<string,[number,number]> = {
    'int-essentiel':[79,89], 'int-confort':[89,109], 'int-prestige':[119,139],
    'ext-essentiel':[65,82], 'ext-premium':[93,112],
    'pack-essentiel':[129,149], 'pack-confort':[149,169], 'pack-prestige':[169,199],
  };
  const names=['utilitaire_cat1','utilitaire_cat2'] as const;
  for (const [id,prices] of Object.entries(expected)) for (const [i,vehicleType] of names.entries()) {
    const formula = FORMULAS.find(f=>f.id===id)!;
    assert.equal(formula.prices[vehicleType],prices[i]);
    assert.match(getFormulaDuration(formula,vehicleType),/^Env\. /);
    const booking=prepareBooking({...sample,formulaId:id,vehicleType,selectedAddonIds:[],distanceKm:5});
    assert.equal(booking.total,prices[i]+',00 €');
    assert.ok(booking.rows.some(([k,v])=>k==='Véhicule'&&v===VEHICLE_OPTIONS.find(x=>x.id===vehicleType)?.label));
    for (const mail of Object.values(renderEmails(booking,'UTILITAIRE-TEST'))) assert.ok(mail.textContent.includes(prices[i]+',00 €'));
  }
  for(const formulaId of Object.keys(expected)) {
    assert.equal(prepareBooking({...sample,formulaId,vehicleType:'utilitaire_sportive',selectedAddonIds:[]}).total,'Sur devis');
  }
});
test('cargo surcharge depends on each vehicle independently, not available on exterior or car', async () => {
  const { CARGO_ADDON_ID, getBookingAddons } = await import('../src/data/addons.ts');
  const {FORMULAS}=await import('../src/data/packages.ts');
  for(const category of ['interieur','pack_integral'] as const) {
    const formula=FORMULAS.find(f=>f.category===category)!;
    assert.equal(getBookingAddons('utilitaire_cat1',formula).find(a=>a.id===CARGO_ADDON_ID)?.price,20);
    assert.equal(getBookingAddons('utilitaire_cat2',formula).find(a=>a.id===CARGO_ADDON_ID)?.price,30);
  }
  const input={...sample,formulaId:'pack-essentiel',vehicleType:'utilitaire_cat1',selectedAddonIds:[CARGO_ADDON_ID],secondVehicle:{vehicleType:'utilitaire_cat2',formulaId:'pack-prestige',selectedAddonIds:[CARGO_ADDON_ID],model:'Master'},distanceKm:20};
  assert.equal(prepareBooking(input).total,'384,50 €');
  assert.equal(prepareBooking(input).rows.filter(([k])=>k==='Déplacement estimé').length,1);
  assert.throws(()=>prepareBooking({...input,selectedAddonIds:[CARGO_ADDON_ID,CARGO_ADDON_ID]}));
  assert.throws(()=>prepareBooking({...input,formulaId:'ext-essentiel'}));
  assert.throws(()=>prepareBooking({...input,vehicleType:'citadine'}));
  assert.throws(()=>prepareBooking({...input,selectedAddonIds:['ext-essentiel-option']}));
  assert.throws(()=>prepareBooking({...input,selectedAddonIds:['ext-premium-option']}));
  assert.throws(()=>prepareBooking({...input,secondVehicle:{...input.secondVehicle,formulaId:'ext-premium'}}));
});
test('all car formula prices use approved matrices', async () => {
 const { FORMULAS } = await import('../src/data/packages.ts');
 const expected:Record<string,[number,number,number]>={
  'int-essentiel':[59,69,79], 'int-confort':[79,89,99], 'int-prestige':[99,109,119],
  'ext-essentiel':[50,55,60], 'ext-premium':[70,75,80],
  'pack-essentiel':[89,99,109], 'pack-confort':[119,129,149], 'pack-prestige':[139,149,169],
 };
 for(const [id,prices] of Object.entries(expected)) for(const [i,vehicleType] of (['citadine','routiere','suv'] as const).entries()){
   const formula=FORMULAS.find(f=>f.id===id)!;
   assert.equal(formula.prices[vehicleType],prices[i]);
   assert.equal(prepareBooking({...sample,formulaId:id,vehicleType,selectedAddonIds:[],distanceKm:5}).total,prices[i]+',00 €');
 }
});

test('monthly utility offer is indicative only; fleet requests never book or calculate a price', async () => {
 const {monthlyUtilityOffer} = await import('../src/fleet.js');
 assert.deepEqual(monthlyUtilityOffer.rows.map(r=>[r.cat1,r.cat2]), [[75,85],[99.5,119]]);
 assert.match(monthlyUtilityOffer.condition,/2 véhicules au même endroit/);
 assert.match(monthlyUtilityOffer.terms,/devis/);
 const sampleFleet={kind:'fleet',fullName:'TEST DÉMONSTRATION',email:'client@example.com',phone:'0612345678',company:'Test',city:'Orange',freq:'Mensuel',note:'',rows:[{n:'2',cat:'Utilitaire compact',model:'Kangoo',service:'Intérieur et extérieur'},{n:'3',cat:'Fourgon',model:'Master',service:'Intérieur et extérieur'}]};
 const booking=prepareBooking(sampleFleet);
 assert.equal(booking.total,'Sur devis');
 assert.ok('fleet' in booking && booking.fleet);
 assert.match(renderEmails(booking,'FLOTTE-TEST').customer.htmlContent,/Aucun rendez-vous/);
});

test('monthly company car offer stays quote-only', async () => {
 const {monthlyCompanyOffer} = await import('../src/fleet.js');
 assert.deepEqual(monthlyCompanyOffer.rows.map(r=>r.price), [70,80,90]);
 assert.match(monthlyCompanyOffer.condition,/deux véhicules sur un même site/);
 assert.match(monthlyCompanyOffer.terms,/hors remise en état exceptionnelle/);
 const sampleFleet={kind:'fleet',fullName:'TEST DÉMONSTRATION',email:'client@example.com',phone:'0612345678',company:'Test',city:'Orange',freq:'Mensuel',note:'',rows:[{n:'2',cat:'Citadine',model:'Clio',service:'Intérieur'},{n:'2',cat:'SUV / break',model:'SUV',service:'Intérieur'}]};
 const booking=prepareBooking(sampleFleet);
 assert.equal(booking.total,'Sur devis');
 assert.ok('fleet' in booking && booking.fleet);
 assert.match(renderEmails(booking,'FLOTTE-TEST').customer.htmlContent,/Aucun rendez-vous/);
});

test('car interior duration estimates depend on gabarit', async()=>{
 const {FORMULAS,getFormulaDuration}=await import('../src/data/packages.ts');
 const expected=[['1h30','1h45','2h'],['1h45','2h','2h15'],['1h45 – 2h','2h – 2h20','2h30 – 2h45']];
 for(const [i,id] of ['int-essentiel','int-confort','int-prestige'].entries()) for(const [j,gabarit] of (['citadine','routiere','suv'] as const).entries()){
   const f=FORMULAS.find(f=>f.id===id)!;
   assert.equal(getFormulaDuration(f,gabarit),'Env. '+expected[i][j]);
 }
});


test('car exterior duration estimates are consistent across gabarits', async()=>{
 const {FORMULAS,getFormulaDuration}=await import('../src/data/packages.ts');
 for(const [id,duration] of [['ext-essentiel','1h'],['ext-premium','1h30 max.']]) for(const gabarit of ['citadine','routiere','suv'] as const){
  const formula=FORMULAS.find(f=>f.id===id)!;
  assert.equal(getFormulaDuration(formula,gabarit),duration);
 }
});


test('professional exterior-only requests are rejected for every frequency and vehicle category, private booking remains available', async()=>{
 const {treatments,frequencies,categories}=await import('../src/fleet.js');
 assert.ok(!treatments.includes('Extérieur'));
 assert.ok(treatments.includes('Intérieur'));
 assert.ok(treatments.includes('Intérieur et extérieur'));
 const input={kind:'fleet',fullName:'TEST DÉMONSTRATION',email:'client@example.com',phone:'0612345678',company:'Test',city:'Orange',note:''};
 for(const freq of [...frequencies,''])for(const cat of categories){
  const row={n:'2',cat,model:'Test',service:'Extérieur'};
  assert.throws(()=>prepareBooking({...input,freq,rows:[row]}));
  if(freq){
   assert.equal(prepareBooking({...input,freq,rows:[{...row,service:'Intérieur'}]}).total,'Sur devis');
   assert.equal(prepareBooking({...input,freq,rows:[{...row,service:'Intérieur et extérieur'}]}).total,'Sur devis');
  }
 }
 for(const [vehicleType,essential,premium] of [['citadine',50,70],['routiere',55,75],['suv',60,80],['utilitaire_cat1',65,93],['utilitaire_cat2',82,112]]){
  assert.equal(prepareBooking({...sample,formulaId:'ext-essentiel',vehicleType,selectedAddonIds:[],distanceKm:5}).total,essential+',00 €');
  assert.equal(prepareBooking({...sample,formulaId:'ext-premium',vehicleType,selectedAddonIds:[],distanceKm:5}).total,premium+',00 €');
 }
});


test('all 18 car exterior add-on combinations agree with server prices; equivalent packages cannot be bypassed', async()=>{
 const {FORMULAS}=await import('../src/data/packages.ts');
 const {getBookingAddons}=await import('../src/data/addons.ts');
 const essential='ext-essentiel-option',premium='ext-premium-option';
 for(const vehicleType of ['citadine','routiere','suv'] as const) for(const formulaId of ['int-essentiel','int-confort','int-prestige']){
  const formula=FORMULAS.find(f=>f.id===formulaId)!;
  for(const option of [essential,premium]){
   const expected=option===essential?30:(vehicleType==='suv'?50:40);
   assert.equal(getBookingAddons(vehicleType,formula).find(a=>a.id===option)?.price,expected);
   const booking=prepareBooking({...sample,formulaId,vehicleType,selectedAddonIds:[option],distanceKm:5});
   assert.equal(booking.total,Number(formula.prices[vehicleType])+expected+',00 €');
   if((formulaId==='int-essentiel'&&option===essential)||(formulaId!=='int-essentiel'&&option===premium)){
    const pack=FORMULAS.find(f=>f.id===formulaId.replace('int-','pack-'))!;
    assert.equal(Number(formula.prices[vehicleType])+expected,pack.prices[vehicleType]);
   }
  }
  assert.throws(()=>prepareBooking({...sample,formulaId,vehicleType,selectedAddonIds:[essential,premium]}));
 }
 for(const vehicleType of ['utilitaire_cat1','utilitaire_cat2','utilitaire_sportive','remise_a_neuf','citadine','routiere','suv'] as const) for(const formula of FORMULAS){
  if(['citadine','routiere','suv'].includes(vehicleType)&&formula.category==='interieur')continue;
  for(const option of [essential,premium])assert.throws(()=>prepareBooking({...sample,formulaId:formula.id,vehicleType,selectedAddonIds:[option]}));
 }
 const duo=prepareBooking({...sample,formulaId:'int-essentiel',vehicleType:'citadine',selectedAddonIds:[essential],distanceKm:5,secondVehicle:{vehicleType:'suv',formulaId:'int-prestige',selectedAddonIds:[premium],model:'SUV'}});
 assert.equal(duo.total,'258,00 €');
});
test('car packs show exact time and savings against like-for-like standalone prices', async()=>{
 const {FORMULAS,getFormulaDuration,getPackSavings}=await import('../src/data/packages.ts');
 const times=[['2h','2h15','2h30'],['2h45','3h','3h15'],['3h','3h20','3h45']];
 const savings=[[20,25,30],[30,35,30],[30,35,30]];
 for(const [i,id] of ['pack-essentiel','pack-confort','pack-prestige'].entries()) for(const [j,gabarit] of (['citadine','routiere','suv'] as const).entries()){
  const formula=FORMULAS.find(f=>f.id===id)!;
  assert.equal(getFormulaDuration(formula,gabarit),'Env. '+times[i][j]);
  assert.equal(getPackSavings(formula,gabarit),savings[i][j]);
  assert.equal(getPackSavings(formula,'utilitaire_cat1'),null);
 }
});

test('Prestige includes both seat shampoo options across every vehicle category and rejects attempts to add them', async()=>{
 const {FORMULAS,VEHICLE_OPTIONS}=await import('../src/data/packages.ts');
 const {getBookingAddons,includesSeatShampoo}=await import('../src/data/addons.ts');
 const seatIds=['seat-shampoo-front','seat-shampoo-rear'];
 for(const vehicle of VEHICLE_OPTIONS) for(const formula of FORMULAS){
  const included=['int-prestige','pack-prestige'].includes(formula.id);
  assert.equal(includesSeatShampoo(formula),included);
  const alternatives=getBookingAddons(vehicle.id,formula);
  for(const seatId of seatIds){
   assert.equal(alternatives.some(a=>a.id===seatId),!included);
   if(!included)assert.equal(alternatives.find(a=>a.id===seatId)?.price,15);
  }
  if(!included)continue;
  const expected=typeof formula.prices[vehicle.id]==='number'?formula.prices[vehicle.id]+',00 €':'Sur devis';
  const input={...sample,formulaId:formula.id,vehicleType:vehicle.id,selectedAddonIds:[],distanceKm:5};
  const b=prepareBooking(input);
  assert.equal(b.total,expected);
  for(const selectedAddonIds of [[seatIds[0]],[seatIds[1]],seatIds]){
   assert.throws(()=>prepareBooking({...input,selectedAddonIds}));
   assert.equal((await handler(req({...input,selectedAddonIds}))).status,400);
   assert.throws(()=>prepareBooking({...sample,distanceKm:5,secondVehicle:{vehicleType:vehicle.id,formulaId:formula.id,selectedAddonIds,model:'Exemple'}}));
   const invalidSecond={...sample,distanceKm:5,secondVehicle:{vehicleType:vehicle.id,formulaId:formula.id,selectedAddonIds,model:'Exemple'}};
   assert.equal((await handler(req(invalidSecond))).status,400);
  }
  const rendered=renderEmails(b,'CRA-FICTIF');
  assert.ok(!rendered.customer.textContent.includes('Shampouinage Sièges Avant'));
  assert.ok(!rendered.owner.textContent.includes('Shampouinage Sièges Arrière'));
 }
 const duo=prepareBooking({...sample,formulaId:'int-prestige',vehicleType:'citadine',selectedAddonIds:[],distanceKm:5,secondVehicle:{vehicleType:'suv',formulaId:'pack-prestige',selectedAddonIds:[],model:'Fictif'}});
 assert.equal(duo.total,'268,00 €');
 const nonPrestige=prepareBooking({...sample,formulaId:'int-confort',vehicleType:'citadine',selectedAddonIds:seatIds,distanceKm:5});
 assert.equal(nonPrestige.total,'109,00 €');
});
