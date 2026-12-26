// Baixa os locais do OpenStreetMap e grava mapa-jf/locais.json.
// Roda toda semana no GitHub (.github/workflows/mapa-jf.yml). À mão: node mapa-jf/atualizar.mjs
import { readFile, writeFile } from 'node:fs/promises';
import './dados.js';
const { SERVIDORES, consulta } = globalThis.MAPA_JF;
const ARQUIVO = new URL('./locais.json', import.meta.url);
// Só os campos que a página usa
const CAMPOS = ['amenity', 'shop', 'tourism', 'historic', 'leisure', 'waterway', 'natural', 'name', 'brand', 'operator', 'atm', 'access',
  'addr:street', 'addr:housenumber', 'addr:suburb', 'opening_hours', 'phone', 'contact:phone'];
const espera = s => new Promise(r => setTimeout(r, s * 1000));

async function baixar() {
  for (let volta = 0; volta < 6; volta++) {
    for (const url of SERVIDORES) {
      try {
        const r = await fetch(url, {
          method: 'POST', body: new URLSearchParams({ data: consulta() }), signal: AbortSignal.timeout(120000),
          headers: { 'User-Agent': 'mapa-jf/1.0 (+https://martinsrenan.com.br/mapa-jf/)' }
        });
        if (!r.ok) throw Error('HTTP ' + r.status);
        const j = await r.json();
        // O servidor pode responder 200 com a lista cortada; nesse caso vem "remark"
        if (j.remark) throw Error(j.remark);
        if (!j.elements?.length) throw Error('lista vazia');
        console.log(`${new URL(url).host}: ${j.elements.length} elementos`);
        return j.elements;
      } catch (e) { console.log(`${new URL(url).host}: ${e.message}`); }
    }
    if (volta < 5) await espera(60 * (volta + 1));
  }
  throw Error('Nenhum servidor respondeu. O arquivo anterior foi mantido.');
}

const elements = (await baixar()).map(e => ({
  type: e.type, id: e.id, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon,
  tags: Object.fromEntries(CAMPOS.filter(k => e.tags?.[k]).map(k => [k, e.tags[k]]))
})).filter(e => e.lat != null && e.lon != null).sort((a, b) => a.type.localeCompare(b.type) || a.id - b.id);

const antes = await readFile(ARQUIVO, 'utf8').then(t => JSON.parse(t).elements.length).catch(() => 0);
if (elements.length < antes / 2) throw Error(`Só ${elements.length} locais, contra ${antes} antes. Arquivo mantido.`);
// Um local por linha, para o histórico do Git mostrar o que mudou
await writeFile(ARQUIVO, `{"d":${Date.now()},"fonte":"© colaboradores do OpenStreetMap, ODbL","elements":[\n${elements.map(e => JSON.stringify(e)).join(',\n')}\n]}\n`);
const n = k => elements.filter(e => e.tags.amenity === k).length;
console.log(`Gravados ${elements.length} locais (antes ${antes}). Caixas: ${n('atm')}, bancos: ${n('bank')}, postos: ${n('fuel')}, farmácias: ${n('pharmacy')}`);
