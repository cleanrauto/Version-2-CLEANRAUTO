import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHandler, prepareBooking, renderEmails } from '../netlify/functions/booking-email.mts';
import { BOOKING_TIME_SLOTS, todayInParis, isValidBookingDate, normalizeAddonIds, toggleAddonId } from '../src/utils/bookingRules.js';

// Tests must not inherit deployment credentials or perform real network I/O.
process.env.BOOKING_EMAIL_PROVIDER = 'brevo';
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
  assert.equal(booking.total, '110,50 €');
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
test('missing configuration fails closed', async () => {
  delete process.env.BREVO_API_KEY;
  assert.equal((await handler(req())).status, 503);
});
test('delivery success and partial failures report the true reception state', async () => {
  process.env.BREVO_API_KEY = 'test-not-a-secret';
  process.env.BOOKING_SENDER_EMAIL = 'sender@example.com';
  process.env.BOOKING_OWNER_EMAIL = 'owner@example.com';
  const original = globalThis.fetch;
  try {
    let sent: any[] = [];
    globalThis.fetch = async (_url, options) => { sent.push(JSON.parse(String(options?.body))); return new Response('{}', { status: 201 }); };
    const success = await handler(req());
    assert.deepEqual({ ...(await success.json()), reference: undefined }, { ok: true, confirmationSent: true, reference: undefined });
    assert.equal(sent.length, 3);
    assert.equal(sent[0].updateEnabled, true);
    assert.deepEqual(sent[0].listIds, [5]);
    assert.equal(sent[0].attributes.VEHICULE, sample.vehicleModelDetails);
    assert.equal(sent[0].attributes.VILLE, sample.cityName);
    assert.equal(sent[0].attributes.TELEPHONE, sample.phone);
    assert.equal(sent[1].to[0].email, 'contact@cleanrauto.fr');
    assert.equal(sent[1].replyTo.email, sample.email);
    assert.equal(sent[2].to[0].email, sample.email);
    globalThis.fetch = async () => new Response('{}', { status: 500 });
    assert.equal((await handler(req())).status, 502);
    let calls = 0;
    globalThis.fetch = async () => new Response('{}', { status: ++calls <= 2 ? 201 : 500 });
    const partial = await (await handler(req())).json();
    assert.equal(partial.ok, true);
    assert.equal(partial.confirmationSent, false);
  } finally { globalThis.fetch = original; }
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
  assert.equal(booking.total, '135,50 €');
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
  assert.equal(booking.total,'194,50 €');
  assert.equal(booking.rows.filter(([k])=>k==='Déplacement estimé').length,1);
  for(const mail of Object.values(renderEmails(booking,'DUO'))){
    assert.ok(mail.htmlContent.includes('T-Roc &lt;demo&gt;'));
    assert.ok(mail.textContent.includes('194,50 €'));
  }
  assert.equal(prepareBooking({...input,distanceKm:8}).total,'188,00 €');
  assert.equal(prepareBooking({...input,secondVehicle:{...secondVehicle,vehicleType:'remise_a_neuf'}}).total,'Sur devis');
  assert.throws(()=>prepareBooking({...input,secondVehicle:{...secondVehicle,formulaId:'unknown'}}));
  assert.throws(()=>prepareBooking({...input,secondVehicle:{...secondVehicle,selectedAddonIds:['sand','sand']}}));
});

test('Devis professionnel avec deux groupes et une fréquence', async()=>{
 const payload={kind:'fleet',fullName:'Test',email:'client@example.com',phone:'0612345678',company:'Test <Flotte>',city:'Orange',freq:'Mensuel',note:'Rotation',rows:[{n:'5',cat:'Citadine',model:'Clio',service:'Intérieur'},{n:'2',cat:'Fourgon',model:'Master',service:'Extérieur'}]}
 const booking=prepareBooking(payload)
 for(const mail of Object.values(renderEmails(booking,'FLOTTE'))){
  assert.match(mail.htmlContent,/Test &lt;Flotte&gt;/)
  assert.match(mail.textContent,/Nombre de véhicules : 7/)
  assert.match(mail.textContent,/Master/)
 }
 assert.throws(()=>prepareBooking({...payload,rows:[]}))
 assert.throws(()=>prepareBooking({...payload,rows:[{...payload.rows[0],n:'-2'}]}))
 const orig=globalThis.fetch, saved={...process.env}
 const sends:any[]=[]
 try{
  process.env.BREVO_API_KEY='test';process.env.BOOKING_SENDER_EMAIL='test@example.com'
  globalThis.fetch=async (url,opt)=>{assert.match(String(url),/smtp\/email$/);sends.push(JSON.parse(String(opt?.body)));return new Response('{}',{status:201})}
  const res=await handler(req(payload as any))
  assert.equal(res.status,200);assert.equal(sends.length,2)
  assert.equal(sends[0].replyTo.email,payload.email);assert.equal(sends[1].to[0].email,payload.email)
 }finally{globalThis.fetch=orig;process.env=saved}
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
