import {audienceEvent} from './utils/analytics'
import {routes} from './routes'
import img0 from './assets/images/hyundai-i30-apres.webp'
import img1 from './assets/images/hyundai-i30-avant.webp'
import img2 from './assets/images/porsche-cayenne-apres.webp'
import img3 from './assets/images/porsche-cayenne-avant.webp'
import img4 from './assets/images/porsche-exterieur-apres.webp'
import img5 from './assets/images/porsche-exterieur-avant.webp'
import img6 from './assets/images/utilitaire-interieur-apres.webp'
import img7 from './assets/images/utilitaire-interieur-avant.webp'
import img8 from './assets/images/utilitaire-renault-apres.webp'
import img9 from './assets/images/utilitaire-renault-avant.webp'
const pictures:Record<string,string>={'hyundai-i30-apres':img0,'hyundai-i30-avant':img1,'porsche-cayenne-apres':img2,'porsche-cayenne-avant':img3,'porsche-exterieur-apres':img4,'porsche-exterieur-avant':img5,'utilitaire-interieur-apres':img6,'utilitaire-interieur-avant':img7,'utilitaire-renault-apres':img8,'utilitaire-renault-avant':img9}
import React,{useState,useEffect} from 'react'
import {Truck,Plus,Trash2,MapPin,CalendarDays,Check,ArrowRight,Building2,ChevronLeft,ChevronRight} from 'lucide-react'
import {FORMULAS,VEHICLE_OPTIONS,UTILITY_CARGO_INCLUDED,UTILITY_CARGO_EXTRA} from './data/packages'
export const services=[
['flotte','Entretien de flotte','Entreprises, artisans et collectivités','Organisez le nettoyage de vos véhicules sur votre site, à Orange et aux alentours. Précisez vos besoins par catégorie pour recevoir un devis adapté à votre parc.','utilitaire-interieur'],
['utilitaires','Nettoyage d’utilitaires','Cabine et espace de chargement','Nettoyage à domicile ou sur votre lieu de travail. Choisissez une formule selon le gabarit et l’état de votre utilitaire : cabine, zone de chargement, extérieur ou pack intégral.','utilitaire-renault','Indiquez le modèle et la longueur du fourgon.','Précisez si le chargement sera vidé avant le rendez-vous.','Signalez une zone de chargement très encrassée lors de la réservation.','Sur devis','Préparer mon devis'],
['leasing','Restitution de leasing','Avant le retour en concession','Préparez votre véhicule avant la fin de votre LOA ou LLD. Un habitacle propre et une carrosserie lavée facilitent le contrôle visuel lors de la restitution.','porsche-exterieur','Retirez les effets personnels et videz le coffre.','Vérifiez les sièges, les tapis et les seuils de porte.','Prévoyez le séchage des textiles avant la restitution.','Pack Intégral Confort','Le nettoyage ne répare pas les rayures et ne garantit pas l’absence de frais de restitution.'],
['poils','Retrait des poils d’animaux','Sièges, tapis et coffre','Les fibres du coffre et les tapis retiennent les poils. Indiquez où voyage votre animal pour concentrer le travail sur les zones les plus touchées.','porsche-cayenne','Sélectionnez une formule intérieure.','Ajoutez l’option poils d’animaux à 10 €.','En cas de forte accumulation, un supplément peut être proposé après diagnostic.','Essentiel Intérieur','Le montant dépend du gabarit et de l’état du véhicule. Illustration d’un nettoyage intérieur.'],
['textiles','Nettoyage des sièges et moquettes','Entretien des textiles automobiles','Une auréole sur le siège passager ou des tapis encrassés ? Choisissez le soin selon la surface à nettoyer et le revêtement de vos sièges.','hyundai-i30','Moquettes et tapis • formule Confort.','Sièges en tissu • formule Prestige ou option ciblée.','Précisez la nature et l’ancienneté des taches.','Prestige Intérieur','Le séchage dépend de la météo. Certaines marques anciennes peuvent rester visibles.'],
['vente','Préparation à la vente','Avant les photos et les visites','Présentez votre voiture sous son meilleur jour. Planifiez le nettoyage avant les photos de votre annonce pour montrer les sièges, le coffre et la carrosserie en détail.','porsche-exterieur','Videz les rangements et retirez les accessoires personnels.','Choisissez un soin intérieur et extérieur.','Photographiez la voiture à la lumière du jour après séchage.','Pack Intégral Essentiel','Pour des sièges tachés, privilégiez une formule avec shampoing adapté.'],
['entretien','Entretien régulier','Un rythme adapté à votre usage','Trajets quotidiens, enfants ou déplacements professionnels, choisissez le rythme qui convient à votre véhicule. Chaque prochain rendez-vous reste à confirmer.','hyundai-i30','Mensuel pour un véhicule très sollicité.','Tous les deux mois pour les trajets du quotidien.','Trimestriel pour une voiture peu utilisée.','Essentiel Intérieur','Aucun abonnement automatique. Précisez le rythme souhaité dans vos remarques.']]
export const cities=[
['orange','Orange','Vous stationnez en centre-ville ? Précisez si une cour ou une place privée est accessible pour l’intervention.','entretien'],
['piolenc','Piolenc','Deux voitures à la maison ? Choisissez une formule pour chacune et regroupez le déplacement à la même adresse.','entretien'],
['courthezon','Courthézon','Pour une intervention au domaine ou à votre entreprise, indiquez le portail à utiliser et les horaires d’accès.','utilitaires'],
['camaret','Camaret-sur-Aigues','Votre utilitaire est disponible entre deux chantiers ? Précisez son heure de retour au dépôt et l’heure du prochain départ.','utilitaires'],
['serignan','Sérignan-du-Comtat','Après une sortie avec votre chien, pensez à vérifier les tissus des sièges arrière et la moquette du coffre.','poils'],
['caderousse','Caderousse','Si votre adresse se situe sur un chemin ou un lieu-dit, ajoutez un repère pour faciliter l’arrivée sur place.','textiles'],
['chateauneuf','Châteauneuf-du-Pape','Pour vos véhicules de domaine ou de société, indiquez ceux qui peuvent être immobilisés ensemble sur le même site.','flotte'],
['jonquieres','Jonquières','Vous préparez une annonce de vente ? Prévoyez le nettoyage avant la séance photo et les premières visites.','vente'],
['bollene','Bollène','Pour un parc professionnel, regroupez les véhicules disponibles au même dépôt et précisez les horaires de rotation.','flotte'],
['bagnols','Bagnols-sur-Cèze','Pour deux utilitaires au même endroit, un seul trajet est compté. Pour un parc plus important, demandez un devis par catégorie.','flotte']]
export const all=[...services,...cities]
export const href=(id:string)=>'/'+routes[id as keyof typeof routes]+'/'
import {categories,treatments,frequencies,monthlyUtilityOffer,monthlyCompanyOffer} from './fleet'
const names=['Mercedes Sprinter','Renault Master','Hyundai i30','Porsche Cayenne','Porsche Cayenne']
const images=['utilitaire-interieur','utilitaire-renault','hyundai-i30','porsche-cayenne','porsche-exterieur']
function Photos({photo}:{photo:string}){
 const [pos,set]=useState(48)
 return <figure><div className="pair"><img src={pictures[photo+'-avant']} alt="Avant nettoyage"/><img src={pictures[photo+'-apres']} style={{clipPath:'inset(0 0 0 '+pos+'%)'}} alt="Après nettoyage"/><span>Avant</span><span>Après</span><i style={{left:pos+'%'}}><b><ChevronLeft/><ChevronRight/></b></i><input aria-label="Comparer avant et après" type="range" min="0" max="100" value={pos} onChange={e=>set(+e.target.value)}/></div><figcaption>{names[images.indexOf(photo)]} · Réalisation Clean’R Auto</figcaption></figure>
}
function Intro({tag,title,green,body}:{tag:string,title:string,green:string,body:string}){return <div className="intro"><small>{tag}</small><h1>{title} <span className="green-gradient-text">{green}</span></h1><p>{body}</p></div>}
const group=(key:number)=>({key,n:'1',cat:categories[3],service:treatments[0],model:''})
function Select({label,items,value,set,display}:{label:string,items:string[],value:string,set:(v:string)=>void,display?:(v:string)=>string}){return <label>{label}<select value={value} onChange={e=>set(e.target.value)}>{items.map(x=><option key={x} value={x}>{display?display(x):x}</option>)}</select></label>}
const fleetCategoryLabel=(v:string)=>v===categories[3]?'Utilitaire catégorie 1 (compact)':v===categories[4]?'Utilitaire catégorie 2 (fourgon)':v
function MonthlyUtilityOffer({onSelect}:{onSelect?:()=>void}){
 const euro=(n:number)=>n.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})+' €'
 return <section className="glass-card box my-6 border border-[#25D366]/30" aria-labelledby="monthly-utility-offer-title">
  <small>Offre professionnels · entretien régulier</small>
  <h2 id="monthly-utility-offer-title">{monthlyUtilityOffer.title}</h2>
  <p>{monthlyUtilityOffer.condition}</p>
  <div className="overflow-x-auto"><table className="w-full text-sm text-left">
   <thead><tr><th className="p-3" scope="col">Formule</th><th className="p-3" scope="col">Catégorie 1 · Kangoo, Partner, Berlingo, Caddy</th><th className="p-3" scope="col">Catégorie 2 · Trafic, Sprinter, Transporter, Master, Ducato, Boxer…</th></tr></thead>
   <tbody>{monthlyUtilityOffer.rows.map(r=><tr key={r.label} className="border-t border-white/10"><th scope="row" className="p-3">{r.label}</th><td className="p-3 font-semibold text-[#25D366]">{euro(r.cat1)}</td><td className="p-3 font-semibold text-[#25D366]">{euro(r.cat2)}</td></tr>)}</tbody>
  </table></div>
  <p>{monthlyUtilityOffer.terms}</p>
  <a className="action green-gradient-bg" href={onSelect?'#devis-flotte':href('flotte')+'?offre=entretien-mensuel#devis-flotte'} onClick={onSelect}>Demander mon devis mensuel <ArrowRight size={16}/></a>
 </section>
}
function MonthlyCompanyOffer({onSelect}:{onSelect:()=>void}){
 return <section className="glass-card box my-6 border border-[#25D366]/30" aria-labelledby="monthly-company-offer-title">
  <small>Offre professionnels · entretien régulier</small>
  <h2 id="monthly-company-offer-title">{monthlyCompanyOffer.title}</h2>
  <p>{monthlyCompanyOffer.condition}</p>
  <div className="overflow-x-auto"><table className="w-full text-sm text-left">
   <thead><tr><th className="p-3" scope="col">Catégorie</th><th className="p-3" scope="col">Prix par véhicule et par passage</th></tr></thead>
   <tbody>{monthlyCompanyOffer.rows.map(r=><tr key={r.label} className="border-t border-white/10"><th scope="row" className="p-3">{r.label}</th><td className="p-3 font-semibold text-[#25D366]">{r.price} €</td></tr>)}</tbody>
  </table></div>
  <p>{monthlyCompanyOffer.terms}</p>
  <a className="action green-gradient-bg" href="#devis-flotte" onClick={onSelect}>Demander mon devis mensuel <ArrowRight size={16}/></a>
 </section>
}
export function Fleet(){
 const [rows,update]=useState([group(1)]),[freq,f]=useState(frequencies[0]),[city,c]=useState(''),[review,show]=useState(false),[note,setNote]=useState(''),[company,setCompany]=useState('')
 const [busy,lock]=useState(false),[error,warn]=useState(''),[sent,done]=useState('')
 function changeFrequency(value:string){
  f(value);show(false)
 }
 function selectMonthlyOffer(kind:'utility'|'company'='utility'){
  changeFrequency('Mensuel')
  const targetCategory=kind==='company'?categories[0]:categories[3]
  // Preselect the minimum quantity and relevant vehicle type only on an otherwise empty first group.
  update(existing=>existing.length===1&&['1','2'].includes(existing[0].n)&&!existing[0].model&&[categories[0],categories[3]].includes(existing[0].cat)&&existing[0].service===treatments[0]?existing.map(r=>({...r,n:'2',cat:targetCategory})):existing)
 }
 useEffect(()=>{const offer=new URLSearchParams(window.location.search).get('offre');if(offer==='entretien-mensuel')selectMonthlyOffer('utility');else if(offer==='societe-mensuel')selectMonthlyOffer('company')},[])

 async function submit(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault()
   if(busy)return
   if(!review){show(true);requestAnimationFrame(()=>document.getElementById("fleet-review")?.scrollIntoView({block:"center"}));return}
   const form=new FormData(e.currentTarget)
   const payload={kind:'fleet',rows,city,company,freq,note,fullName:form.get('contact'),email:form.get('email'),phone:form.get('phone'),website:form.get('website')}
   lock(true);warn('')
   try{
     const response=await fetch('/.netlify/functions/booking-email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
     const data=await response.json()
     if(!response.ok||!data.ok)throw Error(data.error||'Demande non confirmée. Contactez-nous au 06 17 20 05 16.')
     if(!/^TEST\b/i.test(String(payload.fullName).trim())) audienceEvent('generate_lead')
     done(data.reference+(data.confirmationSent?' · Une copie vous a été envoyée.':' · Votre demande est enregistrée malgré l’absence de copie par e-mail.'))
     window.scrollTo(0,0)
   }catch(err){warn(err instanceof Error && /^(Vérifiez|Envoi|L’en|La réception|Demande)/.test(err.message)?err.message:'Envoi non confirmé. Contactez-nous au 06 17 20 05 16.')}
   finally{lock(false)}
 }
 if(sent)return <div role="status"><Intro tag="Devis de flotte" title="Votre demande est" green="bien reçue" body={sent}/><p className="text-center">Nous vous recontacterons pour préciser les modalités. Aucun rendez-vous n’est encore fixé.</p></div>
 const total=rows.reduce((s,r)=>s+Number(r.n),0)
 return <><Intro tag="Espace professionnels" title="Entretien de" green="flotte automobile" body={services[0][3]}/>
 <MonthlyCompanyOffer onSelect={()=>selectMonthlyOffer('company')}/>
 <MonthlyUtilityOffer onSelect={()=>selectMonthlyOffer('utility')}/>
 <div className="cols"><form id="devis-flotte" className="glass-card box scroll-mt-24" onSubmit={submit} onChange={()=>{show(false);warn('')}}><input hidden name="website" autoComplete="off"/><fieldset className="formBody" disabled={busy}>
 <small><Truck/> 1. Composition de votre flotte</small>
 {rows.map((r,i)=>{const change=(key:string,value:string)=>update(rows.map(a=>a.key===r.key?{...a,[key]:value,...(key==='cat'&&a.service===treatments[2]&&![categories[3],categories[4]].includes(value)?{service:treatments[0]}:{})}:a));return <fieldset key={r.key}><div className="bar"><strong>Groupe {i+1}</strong>{rows.length>1&&<button type="button" aria-label={'Retirer le groupe '+(i+1)} onClick={()=>{update(rows.filter(a=>a.key!==r.key));show(false)}}><Trash2 size={17}/> Retirer</button>}</div>
 <div className="fields"><label>Nombre de véhicules<input type="number" inputMode="numeric" min="1" max="9999" required value={r.n} onChange={e=>change('n',e.target.value)}/></label>
 <Select label="Catégorie" items={categories} value={r.cat} set={v=>change('cat',v)} display={fleetCategoryLabel}/><label>Modèles <input maxLength={90} placeholder="Ex. Ford Transit Connect" value={r.model} onChange={e=>change('model',e.target.value)}/></label>
 <Select label="Prestation souhaitée" items={treatments.filter(t=>t!==treatments[2]||r.cat===categories[3]||r.cat===categories[4]||r.service===treatments[2])} value={r.service} set={v=>change('service',v)}/></div></fieldset>})}
 <button disabled={rows.length>=20} type="button" className="more" onClick={()=>{update([...rows,group(rows[rows.length-1].key+1)]);show(false)}}><Plus size={18}/>Ajouter une catégorie de véhicules</button>
 <small><CalendarDays/> 2. Organisation des passages</small>
 <div className="fields"><Select label="Fréquence" items={frequencies} value={freq} set={changeFrequency}/><label>Commune d’intervention<input required maxLength={120} placeholder="Ex. Orange" value={city} onChange={e=>c(e.target.value)}/></label></div>
 <p className="hint">Pour les demandes professionnelles : nettoyage intérieur ou intégral.</p>
 <label>Contraintes et précisions<textarea maxLength={1000} placeholder="Plusieurs sites, horaires de rotation, état des véhicules, date souhaitée…" value={note} onChange={e=>setNote(e.target.value)}/></label>
 <small><Building2/> 3. Vos coordonnées</small><div className="fields"><label>Société<input required maxLength={120} placeholder="Nom de l’entreprise" value={company} onChange={e=>setCompany(e.target.value)}/></label><label>Contact<input name="contact" required maxLength={120} placeholder="Prénom et nom"/></label><label>Téléphone<input type="tel" name="phone" required maxLength={30} minLength={8} placeholder="06 …"/></label><label>E-mail professionnel<input type="email" name="email" required maxLength={254} placeholder="contact@entreprise.fr"/></label></div>
 {!review&&<button className="action green-gradient-bg">Vérifier ma demande <ArrowRight size={17}/></button>}<p className="hint">Demande de devis sans engagement. Vos coordonnées servent à traiter votre demande.</p>
 {review&&<div id="fleet-review" role="status" className="review"><b><Check/> Récapitulatif de la demande</b><p>{company} {city} · {freq}</p>{rows.map(r=><p key={r.key}>{r.n} × {fleetCategoryLabel(r.cat)} {r.model} · {r.service}</p>)}<p>{note}</p><strong>{total} véhicule{total>1?'s':''} · Devis personnalisé</strong><button type="submit" className="action green-gradient-bg" disabled={busy}>{busy?'Envoi en cours…':'Envoyer ma demande de devis'}</button></div>}
 {error&&<p role="alert" className="text-red-300">{error}</p>}</fieldset></form>
 <aside><div className="glass-card box"><small>Votre demande</small><h2 aria-live="polite">{total} véhicule{total>1?'s':''}</h2>{rows.map(r=><div className="item" key={r.key}><b>{r.n||0} × {fleetCategoryLabel(r.cat)} {r.model}</b><p>{r.service}</p></div>)}<div className="item"><CalendarDays size={16}/> {freq}</div><div className="item"><MapPin size={16}/> {city||'Commune à préciser'}</div><p>Le devis tient compte du nombre de véhicules, de leur état et de la fréquence des passages.</p></div><Photos photo="utilitaire-renault"/></aside></div>
 <a className="item" href={href('utilitaires')}>Découvrir le nettoyage des utilitaires <ArrowRight size={17}/></a><details><summary>Peut-on organiser le nettoyage par roulement ?</summary>Oui. Indiquez combien de véhicules peuvent être immobilisés en même temps et les heures de départ. Le planning sera convenu avant le premier passage.</details></>
}
function Service({data}:{data:string[]}){
 const [id,title,tag,body,photo,a,b,c,plan,info]=data,[type,set]=useState(0)
 const util=id==='utilitaires'
 const formula=FORMULAS.find(x=>x.name===plan)
 const price=formula?.prices[VEHICLE_OPTIONS[type].id]
 return <><Intro tag={tag} title={title} green="à Orange" body={body}/><div className="cols"><div><Photos photo={photo}/></div><aside className="box glass-card"><small>{util?'Passage ponctuel ou flotte':'Notre recommandation'}</small><h2>{util?'Préparer votre intervention':plan}</h2>{[a,b,c].map(x=><div className="item" key={x}><Check size={17}/>{x}</div>)}
 {!util&&<><Select label="Votre véhicule" items={VEHICLE_OPTIONS.map(v=>v.label)} value={VEHICLE_OPTIONS[type].label} set={v=>set(VEHICLE_OPTIONS.findIndex(x=>x.label===v))}/><h2>{typeof price==='number'?(price+(id==='poils'?10:0))+' € TTC':'Sur devis'}</h2><p>{info}</p></>}
 <a className="action green-gradient-bg" href={util?href('flotte'):'/reservation/?formule='+formula?.id+'&vehicule='+VEHICLE_OPTIONS[type].id+(id==='poils'?'&option=dog-hair':'')}>{util?'Demander un devis flotte':'Voir la réservation'} <ArrowRight size={16}/></a></aside></div>
 {util&&<section className="glass-card box mt-6"><h2>Tarifs utilitaires · réservation ponctuelle individuelle</h2><p>{UTILITY_CARGO_INCLUDED}</p><p>{UTILITY_CARGO_EXTRA}</p><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr><th className="p-3">Formule</th><th className="p-3">Catégorie 1 · Kangoo, Partner, Berlingo, Caddy</th><th className="p-3">Catégorie 2 · Trafic, Sprinter, Transporter, Master, Ducato, Boxer…</th></tr></thead><tbody>{FORMULAS.map(f=><tr key={f.id} className="border-t border-white/10"><th className="p-3">{f.name}</th>{(['utilitaire_cat1','utilitaire_cat2'] as const).map(v=><td key={v} className="p-3"><a className="text-[#25D366] underline" href={'/reservation/?formule='+f.id+'&vehicule='+v}>{f.prices[v]} €</a></td>)}</tr>)}</tbody></table></div><p>Autres utilitaires (poids lourds) et sportives : sur devis. Frais de déplacement selon l’adresse. Pour les flottes professionnelles, demandez un devis intérieur ou intégral, ponctuel ou régulier.</p></section>}
 {util&&<MonthlyUtilityOffer/>}
 </>
}
const advice:Record<string,string[]>={
  "orange": [
    "Où stationner pendant le nettoyage ?",
    "Dans le centre d’Orange, indiquez si le véhicule se trouve dans une cour, un garage ou un parking privé. Pour un parking couvert, précisez la hauteur et le dégagement disponible pour ouvrir les portes. Sur un site professionnel, faites confirmer l’accès par le responsable."
  ],
  "piolenc": [
    "Comment réserver pour deux voitures à Piolenc ?",
    "Cochez la case du deuxième véhicule sur la page de réservation. Vous pouvez choisir un intérieur pour la citadine et une formule complète pour le SUV. Si une voiture doit repartir plus tôt, précisez laquelle doit passer en premier."
  ],
  "courthezon": [
    "Comment organiser le passage au domaine ?",
    "À Courthézon, l’accueil des visiteurs et le hangar peuvent avoir deux entrées différentes. Transmettez le point de rendez-vous côté stationnement. Si un véhicule sert aussi aux livraisons, indiquez son heure de départ et si le coffre sera libéré."
  ],
  "camaret": [
    "Cabine seule ou fourgon complet ?",
    "Pour un retour de chantier à Camaret-sur-Aigues, indiquez le nombre de places et le type de plancher. Une photo du marchepied et des sièges permet de distinguer poussière, terre et traces de matériaux. Si l’outillage reste à bord, demandez la cabine seule."
  ],
  "serignan": [
    "Où trouve-t-on les poils les plus difficiles à retirer ?",
    "Après une balade autour de Sérignan-du-Comtat, soulevez le tapis de coffre et vérifiez le dossier de banquette et les côtés en feutre. Signalez les zones touchées lors de la réservation pour prévoir le temps nécessaire. Retirez la cage avant le passage."
  ],
  "caderousse": [
    "Que préciser pour une intervention à Caderousse ?",
    "Si le GPS s’arrête au début d’un chemin, donnez un repère depuis la route et précisez où stationner près du véhicule. Pour des sièges tachés, indiquez le tissu et l’origine de la tache. Prévoyez du temps de séchage avant de reprendre la route."
  ],
  "chateauneuf": [
    "Comment garder un véhicule disponible au domaine ?",
    "À Châteauneuf-du-Pape, séparez dans le devis les voitures d’accueil et les utilitaires de livraison. Précisez quel véhicule doit rester disponible pour les visites et à quelle heure les autres reviennent. Nous pourrons proposer un ordre de passage."
  ],
  "jonquieres": [
    "Quand préparer les photos de votre annonce ?",
    "Pour une vente à Jonquières, videz le coffre et les vide-poches avant le rendez-vous. Signalez les taches sur les sièges et prévoyez un délai de séchage avant les photos. Pensez à photographier le coffre et les places arrière à la lumière du jour."
  ],
  "bollene": [
    "Comment chiffrer un parc en rotation à Bollène ?",
    "Indiquez le nombre de véhicules présents simultanément au dépôt, même si le parc est plus grand. Exemple pour six utilitaires en rotation : demandez un chiffrage par lot de deux avec vos plages de retour. Les dates restent à confirmer après étude."
  ],
  "bagnols": [
    "Quel déplacement prévoir depuis Orange ?",
    "Pour un passage à Bagnols-sur-Cèze, utilisez la distance routière aller jusqu’au stationnement. À titre d’exemple, un trajet de 24 km donne 14 km facturés, soit 9,10 € pour les deux véhicules à la même adresse. L’adresse exacte détermine le montant."
  ]
}
function Local({data}:{data:string[]}){
 const [,city,tip,service]=data,featured=services.find(s=>s[0]===service)!
 const [km,set]=useState('')
 return <><Intro tag="Nettoyage automobile à domicile" title="Lavage auto à" green={city} body={'À domicile ou sur votre lieu de travail à '+city+', choisissez la prestation adaptée à votre véhicule.'}/><div className="cols"><div><Photos photo={featured[4]}/><div className="glass-card box mt-6"><h2>{advice[data[0]][0]}</h2><p>{advice[data[0]][1]}</p><a className="item" href={service==="flotte"?"/professionnels/":"/formules/"}>{service==="flotte"?"Demander un devis flotte":"Comparer les formules"} <ArrowRight size={17}/></a></div></div><aside className="glass-card box"><small><MapPin/>{city}</small><h2>Préparer votre intervention</h2><p>{tip}</p><a className="item" href={href(service)}>{featured[1]} <ArrowRight size={17}/></a><label>Distance aller depuis le centre d’Orange (km)<input type="number" min="0" step="0.1" placeholder="Votre distance par la route" value={km} onChange={e=>set(e.target.value)}/></label><p>10 km offerts, puis 0,65 € par km supplémentaire. Un seul déplacement pour deux véhicules à la même adresse.</p>{km&&Number(km)>=0&&<strong>Déplacement estimé · {(Math.round(Math.max(0,+km-10)*65)/100).toFixed(2).replace('.',',')} €</strong>}<a className="action green-gradient-bg" href="/reservation/">Réserver à {city}</a></aside></div></>
}

export function ServicePage({page}:{page:string}){
 const data=all.find(x=>href(x[0])===page)
 if(!data)return null
 return <section className="studio">{data[0]==='flotte'?<Fleet/>:services.includes(data)?<Service data={data}/>:<Local data={data}/>}</section>
}
export function ServiceLinks(){
 return <div className="max-w-6xl mx-auto px-5 pb-12"><h2 className="text-3xl mb-5 text-white">Votre besoin</h2><div className="grid gap-3 md:grid-cols-3">{services.slice(2).map(([id,title])=><a key={id} href={href(id)} className="glass-card rounded-xl p-4 text-sm flex justify-between items-center hover:text-[#25D366]">{title}<ArrowRight size={16}/></a>)}</div></div>
}
