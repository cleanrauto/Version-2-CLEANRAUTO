import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { FormulasSection } from './components/FormulasSection';
import { AddonsSection } from './components/AddonsSection';
import { BookingSection } from './components/BookingSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { LegalModal } from './components/LegalModal';
import { StickyMobileBar } from './components/StickyMobileBar';
import { BeforeAfter } from './components/BeforeAfter';
import { HyundaiRealisation } from './components/HyundaiRealisation';
import { UtilityRealisation } from './components/UtilityRealisation';
import { ReviewsSection } from './components/ReviewsSection';
import { VehicleType, Category } from './types';
import { Phone, Mail, MessageSquare, ArrowUpRight } from 'lucide-react';
import { SocialLinks } from './components/SocialLinks';
import { toggleAddonId } from './utils/bookingRules';

import {ServicePage,ServiceLinks,all,href} from './ServicePages'
export const PAGES = {
 '/': { title: 'Lavage auto à Orange', heading: 'Lavage auto à Orange' },
 '/formules/': { title: 'Formules et tarifs de lavage auto à Orange', heading: 'Nos formules de nettoyage automobile' },
 '/options/': { title: 'Options de nettoyage automobile à Orange', heading: 'Des soins adaptés à votre véhicule' },
 '/realisations-avis/': { title: 'Réalisations et avis Clean’R Auto à Orange', heading: 'Nos réalisations & vos avis' },
 '/faq/': { title: 'Questions sur le lavage auto à domicile à Orange', heading: 'Vos questions, nos réponses' },
 '/reservation/': { title: 'Réservation nettoyage voiture à Orange', heading: 'Réservez votre nettoyage' },
 '/contact/': { title: 'Contact Clean’R Auto à Orange', heading: 'Contactez Clean’R Auto' },
};
export default function App({ page = '/' }: { page?: string }) {
 const [legal, setLegal] = useState(false);
 const [addons, setAddons] = useState<string[]>([]);
 const [booking, setBooking] = useState({formula: 'int-prestige', vehicle: 'citadine' as VehicleType, addons: [] as string[], city: 'Orange'});
 useEffect(() => {
  const query = new URLSearchParams(window.location.search);
  if (page === '/reservation/') setBooking({formula: query.get('formule') || 'int-prestige', vehicle: (query.get('vehicule') || 'citadine') as VehicleType, addons: query.getAll('option'), city: query.get('ville') || 'Orange'});
 }, [page]);
 const reserve = (formula?: string, _category?: Category, vehicle?: VehicleType) => {
  if (page === '/reservation/' && !formula) { document.getElementById('contact')?.scrollIntoView({behavior:'smooth'}); return; }
  const query = new URLSearchParams();
  if (formula) query.set('formule', formula);
  if (vehicle) query.set('vehicule', vehicle);
  addons.forEach(id => query.append('option', id));
  window.location.assign('/reservation/' + (query.size ? '?' + query : ''));
 };
 const info = PAGES[page as keyof typeof PAGES] || PAGES['/'];
 return <div className="min-h-screen bg-[#0b0c0e] text-[#e2e8f0]">
  <Header currentPath={page} onOpenBooking={() => reserve()} />
  <main>
   <ServicePage page={page}/>
   {page === '/' ? <><Hero onOpenBooking={() => reserve()} /><section className="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-3 gap-5">
    {[['/reservation/', 'Réserver un nettoyage', 'Choisissez votre véhicule, votre formule et votre créneau pour préparer votre rendez-vous.'], ['/formules/', 'Formules & tarifs', 'Nettoyage intérieur, extérieur ou complet : choisissez la formule adaptée à votre voiture.'], ['/realisations-avis/', 'Réalisations & avis', 'Découvrez le résultat d’une intervention avec notre comparateur avant / après.']].map(([href,title,text]) => <a key={href} href={href} className="glass-card rounded-xl p-6 hover:border-[#25D366] transition-colors"><h2 className="text-2xl text-white mb-3">{title}</h2><p className="text-sm text-gray-300 leading-relaxed">{text}</p><ArrowUpRight className="mt-5 w-5 h-5 text-[#25D366]" /></a>)}
    <p className="md:col-span-3 text-center text-sm text-gray-300 pt-3">Besoin d’un soin pour votre habitacle ? <a href="/nettoyage-interieur-voiture-orange/" className="text-[#25D366] underline underline-offset-4 hover:text-white transition-colors">Découvrez notre nettoyage intérieur à Orange</a>.</p>
   </section></> : !all.some(x=>href(x[0])===page) && page !== '/reservation/' && <section className="pt-32 pb-8 px-5 text-center max-w-5xl mx-auto"><a href="/" className="text-xs text-[#25D366] uppercase tracking-widest">Clean’R Auto • Orange 84100</a><h1 className="font-serif-luxury text-4xl sm:text-6xl text-white mt-5">{info.heading}</h1></section>}
   {page === '/formules/' && <><FormulasSection onSelectFormula={reserve} /><ServiceLinks/></>}
   {page === '/options/' && <AddonsSection selectedAddonIds={addons} onToggleAddon={id => setAddons(current => toggleAddonId(current, id))} onOpenBookingWithOptions={() => reserve()} />}
   {page === '/faq/' && <FaqSection />}
   {page === '/realisations-avis/' && <><BeforeAfter /><UtilityRealisation /><HyundaiRealisation /><ReviewsSection /></>}
   {page === '/contact/' && <>
    <section className="max-w-4xl mx-auto px-5 pt-5 pb-8">
     <div className="grid sm:grid-cols-3 gap-4">
      {[{href:'tel:0617200516', icon:Phone, label:'Téléphone', text:'06 17 20 05 16'}, {href:'https://wa.me/33617200516', icon:MessageSquare, label:'WhatsApp', text:'Écrivez-nous directement'}, {href:'mailto:contact@cleanrauto.fr', icon:Mail, label:'Email', text:'contact@cleanrauto.fr'}].map(({href,icon:Icon,label,text}) => <a key={label} href={href} className="glass-card p-5 rounded-xl text-center flex flex-col items-center gap-3"><Icon className="w-6 h-6 text-[#25D366]" /><span className="text-white font-medium">{label}</span><span className="text-sm break-all text-gray-300">{text}</span></a>)}
     </div>
     <div className="mt-8"><SocialLinks /></div>
    </section>

   </>}
   {page === '/reservation/' && <BookingSection key={JSON.stringify(booking)} initialFormulaId={booking.formula} initialVehicleType={booking.vehicle} initialAddonIds={booking.addons} initialCityName={booking.city} />}
  </main>
  <Footer onOpenLegal={() => setLegal(true)} onOpenBooking={() => reserve()} />
  <StickyMobileBar onOpenBooking={() => reserve()} />
  <LegalModal isOpen={legal} onClose={() => setLegal(false)} />
 </div>;
}
