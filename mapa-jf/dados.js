// Configuração do mapa. Para outra cidade, troque CENTRO e AREA (sul, oeste, norte, leste).
// Usado pela página (mapa.js) e pela tarefa semanal (atualizar.mjs).
{
const CENTRO=[-43.3503,-21.7609], AREA=[-21.87,-43.52,-21.64,-43.26];
const SERVIDORES=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
// Chave do ArcGIS Location Platform para a foto de satélite nítida. Vazia = foto gratuita (Sentinel-2, 10 m por pixel).
// A chave fica pública aqui: na conta da Esri, restrinja o uso a martinsrenan.com.br.
const CHAVE_FOTO='';
const consulta=()=>{
 const b=`(${AREA})`;
 return`[out:json][timeout:90];(nwr["amenity"~"^(atm|bank|fuel|car_wash|parking|charging_station|restaurant|fast_food|food_court|cafe|bar|pub|biergarten|ice_cream|nightclub|pharmacy|hospital|clinic|doctors|dentist|veterinary|police|fire_station|post_office|townhall|courthouse|school|university|college|bus_station|taxi|toilets|cinema|theatre|arts_centre)$"]${b};nwr["shop"]${b};nwr["tourism"~"^(viewpoint|museum|gallery|attraction|zoo|theme_park|artwork|hotel|hostel|guest_house|motel)$"]${b};nwr["historic"~"^(monument|memorial|castle|ruins)$"]${b};nwr["leisure"~"^(park|garden|nature_reserve|fitness_centre|stadium|sports_centre)$"]${b};nwr["waterway"="waterfall"]${b};nwr["natural"="peak"]${b};);out center tags;`
};
globalThis.MAPA_JF={CENTRO,AREA,SERVIDORES,consulta,CHAVE_FOTO};
}
