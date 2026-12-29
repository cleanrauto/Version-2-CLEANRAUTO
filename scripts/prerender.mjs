import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { render } from '../.prerender/prerender.js';

import { routes } from '../src/routes.js';
const template = await readFile('dist/contact/index.html','utf8');
const extra = Object.values(routes).map(slug=>['dist/'+slug+'/index.html','/'+slug+'/']);
for(const [file,page] of extra){
  const html=render(page);
  const title=html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]+>/g,'').trim();
  const desc=html.match(/<div class="intro">.*?<p>(.*?)<\/p>/s)?.[1];
  if(!title||!desc)throw Error('Missing metadata '+page);
  const text=title+(page==='/professionnels/'?' à Orange':'')+' | Clean’R Auto';
  const url='https://cleanrauto.fr'+page;
  const service={'@context':'https://schema.org','@type':'Service','@id':url+'#service',url,
    name:title,description:desc,provider:{'@id':'https://cleanrauto.fr/#business'},
    ...(page.startsWith('/lavage-auto-') ? {areaServed:{'@type':'City',name:title.replace(/^Lavage auto à /,'')}} : {})};
  const content=template.replace('</head>', '<script type="application/ld+json">'+JSON.stringify(service)+'</script></head>').replace('https://cleanrauto.fr/contact/', 'https://cleanrauto.fr'+page)
    .replace(/<title>.*?<\/title>/,'<title>'+text+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,'$1'+text+'"')
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,'$1'+desc+'"')
    .replace(/(<meta property="og:url" content=")[^"]*"/g,'$1https://cleanrauto.fr'+page+'"');
  await mkdir('dist'+page,{recursive:true});
  await writeFile(file,content);
}
for (const [file, page] of [...extra, ["dist/index.html", "/"], ["dist/nettoyage-interieur-voiture-orange/index.html", "interior"], ["dist/formules/index.html", "/formules/"], ["dist/options/index.html", "/options/"], ["dist/realisations-avis/index.html", "/realisations-avis/"], ["dist/faq/index.html", "/faq/"], ["dist/contact/index.html", "/contact/"], ["dist/reservation/index.html", "/reservation/"]]) {
  const html = (await readFile(file, 'utf8')).replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g, (original, tag, body) => {
    const schema = JSON.parse(body);
    const business = schema['@graph']?.find(item => item['@type'] === 'LocalBusiness');
    if (!Array.isArray(business?.areaServed)) return original;
    for (const name of ['Sérignan-du-Comtat', 'Caderousse', 'Jonquières']) {
      if (!business.areaServed.some(item => item.name === name))
        business.areaServed.push({'@type':'City',name});
    }
    return tag + JSON.stringify(schema) + '</script>';
  });
  const marker = '<div id="root"></div>';
  if (!html.includes(marker)) throw new Error(`Missing React root in ${file}`);
  const shareImage = 'https://cleanrauto.fr/images/cleanrauto-partage.jpg';
  const socialTags = `
    <meta property="og:image" content="${shareImage}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1376" />
    <meta property="og:image:height" content="768" />
    <meta property="og:image:alt" content="Voiture de sport — visuel d’accueil Clean’R Auto" />
    <meta name="twitter:image" content="${shareImage}" />
    <meta name="twitter:image:alt" content="Voiture de sport — visuel d’accueil Clean’R Auto" />
  `;
  await writeFile(file, html.replace('</head>', `${socialTags}</head>`).replace(marker, `<div id="root">${render(page)}</div>`));
  console.log(`Pre-rendered ${file}`);
}
await rm('.prerender', { recursive: true, force: true });
