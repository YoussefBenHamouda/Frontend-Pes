/** Deterministic Tunisia > governorate > delegation > household topology. */
import type { DemoUser, DemoUserId, HouseId, MeterId, NodeId } from '@/types';
import { noise, noiseBetween, round } from './random';

export const COUNTRY_ID: NodeId = 'tn';
export type MacroRegion = 'north' | 'center' | 'south';
export interface RegionDef { readonly id: NodeId; readonly name: string; readonly macroRegion: MacroRegion }
export interface NeighborhoodDef { readonly id: NodeId; readonly name: string; readonly regionId: NodeId; readonly macroRegion: MacroRegion }
export interface HouseDef {
  readonly id: HouseId; readonly index: number; readonly meterId: MeterId;
  readonly neighborhoodId: NodeId; readonly regionId: NodeId;
  readonly demandScale: number; readonly isProsumer: boolean; readonly installedPvKwp: number | null;
}
interface Seed { readonly id: string; readonly name: string; readonly zone: MacroRegion; readonly delegations: readonly (readonly [string, string])[] }
const seeds: readonly Seed[] = [
  { id:'tunis', name:'Tunis', zone:'north', delegations:[['bab_bhar','Bab Bhar'],['sidi_el_bechir','Sidi El Béchir'],['la_marsa','La Marsa']] },
  { id:'ariana', name:'Ariana', zone:'north', delegations:[['ariana_ville','Ariana Ville'],['soukra','La Soukra'],['raoued','Raoued'],['mnihla','Mnihla']] },
  { id:'ben_arous', name:'Ben Arous', zone:'north', delegations:[['ben_arous_ville','Ben Arous'],['hammam_lif','Hammam Lif'],['megrine','Mégrine']] },
  { id:'manouba', name:'Manouba', zone:'north', delegations:[['manouba_ville','Manouba'],['douar_hicher','Douar Hicher'],['oued_ellil','Oued Ellil']] },
  { id:'nabeul', name:'Nabeul', zone:'north', delegations:[['nabeul_ville','Nabeul'],['hammamet','Hammamet'],['korba','Korba']] },
  { id:'zaghouan', name:'Zaghouan', zone:'north', delegations:[['zaghouan_ville','Zaghouan'],['el_fahs','El Fahs'],['bir_mcherga','Bir Mcherga']] },
  { id:'bizerte', name:'Bizerte', zone:'north', delegations:[['bizerte_nord','Bizerte Nord'],['menzel_bourguiba','Menzel Bourguiba'],['mateur','Mateur']] },
  { id:'beja', name:'Béja', zone:'north', delegations:[['beja_nord','Béja Nord'],['medjez_el_bab','Medjez el-Bab'],['testour','Testour']] },
  { id:'jendouba', name:'Jendouba', zone:'north', delegations:[['jendouba_ville','Jendouba'],['tabarka','Tabarka'],['ain_draham','Aïn Draham']] },
  { id:'kef', name:'Kef', zone:'north', delegations:[['kef_est','Le Kef Est'],['dahmani','Dahmani'],['tajerouine','Tajerouine']] },
  { id:'siliana', name:'Siliana', zone:'north', delegations:[['siliana_nord','Siliana Nord'],['bou_arada','Bou Arada'],['makthar','Makthar']] },
  { id:'sousse', name:'Sousse', zone:'center', delegations:[['sousse_jaouhara','Sousse Jaouhara'],['msaken','Msaken'],['akouda','Akouda']] },
  { id:'monastir', name:'Monastir', zone:'center', delegations:[['monastir_ville','Monastir'],['jemmal','Jemmal'],['moknine','Moknine']] },
  { id:'mahdia', name:'Mahdia', zone:'center', delegations:[['mahdia_ville','Mahdia'],['ksour_essef','Ksour Essef'],['el_jem','El Jem']] },
  { id:'sfax', name:'Sfax', zone:'center', delegations:[['sfax_ville','Sfax Ville'],['sakiet_ezzit','Sakiet Ezzit'],['thyna','Thyna']] },
  { id:'kairouan', name:'Kairouan', zone:'center', delegations:[['kairouan_nord','Kairouan Nord'],['kairouan_sud','Kairouan Sud'],['haffouz','Haffouz']] },
  { id:'kasserine', name:'Kasserine', zone:'center', delegations:[['kasserine_nord','Kasserine Nord'],['sbeitla','Sbeitla'],['feriana','Fériana']] },
  { id:'sidi_bouzid', name:'Sidi Bouzid', zone:'center', delegations:[['sidi_bouzid_ouest','Sidi Bouzid Ouest'],['regueb','Regueb'],['jelma','Jelma']] },
  { id:'gabes', name:'Gabès', zone:'south', delegations:[['gabes_medina','Gabès Médina'],['mareth','Mareth'],['el_hamma','El Hamma']] },
  { id:'medenine', name:'Médenine', zone:'south', delegations:[['medenine_nord','Médenine Nord'],['houmt_souk','Djerba Houmt Souk'],['ben_guerdane','Ben Gardane']] },
  { id:'tataouine', name:'Tataouine', zone:'south', delegations:[['tataouine_nord','Tataouine Nord'],['ghomrassen','Ghomrassen'],['remada','Remada']] },
  { id:'gafsa', name:'Gafsa', zone:'south', delegations:[['gafsa_nord','Gafsa Nord'],['metlaoui','Métlaoui'],['redeyef','Redeyef']] },
  { id:'tozeur', name:'Tozeur', zone:'south', delegations:[['tozeur_ville','Tozeur'],['degache','Degache'],['nefta','Nefta']] },
  { id:'kebili', name:'Kébili', zone:'south', delegations:[['kebili_sud','Kébili Sud'],['douz_nord','Douz Nord'],['souk_lahad','Souk Lahad']] },
];
export const REGIONS: readonly RegionDef[] = seeds.map(s=>({id:`rg_${s.id}`,name:s.name,macroRegion:s.zone}));
export const NEIGHBORHOODS: readonly NeighborhoodDef[] = seeds.flatMap(s=>s.delegations.map(([id,name])=>({id:`nb_${id}`,name,regionId:`rg_${s.id}`,macroRegion:s.zone})));
export const HOUSES_PER_NEIGHBORHOOD = 4;
const PV_SIZES_KWP: readonly number[] = [3,4,5,6,8];
const pad2=(n:number):string=>n.toString().padStart(2,'0');
const HOUSE_GENERATION_ORDER = [...NEIGHBORHOODS].sort((a,b) => Number(b.regionId === 'rg_ariana') - Number(a.regionId === 'rg_ariana'));
export const HOUSES: readonly HouseDef[] = HOUSE_GENERATION_ORDER.flatMap((delegation,dIndex)=>
  Array.from({length:HOUSES_PER_NEIGHBORHOOD},(_,offset):HouseDef=>{
    const index=dIndex*HOUSES_PER_NEIGHBORHOOD+offset;
    const number=index+1;
    const isProsumer=noise('pv-contract',index)<0.085;
    const pvIndex=Math.floor(noise('pv-size',index)*PV_SIZES_KWP.length);
    return {id:`house_${pad2(number)}`,index,meterId:`MTR-${(41000+number).toString()}`,neighborhoodId:delegation.id,regionId:delegation.regionId,demandScale:round(noiseBetween(0.7,1.4,'demand-scale',index),3),isProsumer,installedPvKwp:isProsumer?(PV_SIZES_KWP[pvIndex]??5):null};
  })
);
export const HOUSE_BY_ID: ReadonlyMap<HouseId,HouseDef>=new Map(HOUSES.map(h=>[h.id,h]));
export const HOUSE_BY_METER: ReadonlyMap<MeterId,HouseDef>=new Map(HOUSES.map(h=>[h.meterId,h]));
export const NEIGHBORHOOD_BY_ID: ReadonlyMap<NodeId,NeighborhoodDef>=new Map(NEIGHBORHOODS.map(n=>[n.id,n]));
export const REGION_BY_ID: ReadonlyMap<NodeId,RegionDef>=new Map(REGIONS.map(r=>[r.id,r]));
export const CAPACITY_KW_PER_HOUSE=2.0;
/** Stable demo meter: house_01–04 belong to Ariana Ville; client remains house_03. */
export const CLIENT_HOUSE_ID: HouseId='house_03';
export const DEMO_USERS: readonly DemoUser[]=[
  {id:'user_client_youssef',role:'client',fullName:'Youssef Trabelsi',initials:'YT',houseId:CLIENT_HOUSE_ID,regionId:'rg_ariana'},
  {id:'user_supervisor_amine',role:'supervisor',fullName:'Amine Ben Salem',initials:'AB',houseId:null,regionId:null},
  {id:'user_admin_sarra',role:'admin',fullName:'Sarra Mansouri',initials:'SM',houseId:null,regionId:null},
];
export function findDemoUser(id:DemoUserId):DemoUser {
  const user=DEMO_USERS.find(candidate=>candidate.id===id);
  if(user===undefined) throw new Error(`Unknown demo user ${id}`);
  return user;
}
export function housesUnder(nodeId:NodeId):readonly HouseDef[] {
  if(nodeId===COUNTRY_ID) return HOUSES;
  if(REGION_BY_ID.has(nodeId)) return HOUSES.filter(h=>h.regionId===nodeId);
  if(NEIGHBORHOOD_BY_ID.has(nodeId)) return HOUSES.filter(h=>h.neighborhoodId===nodeId);
  const house=HOUSE_BY_ID.get(nodeId);
  return house===undefined?[]:[house];
}
export function isKnownNode(nodeId:NodeId):boolean {
  return nodeId===COUNTRY_ID||REGION_BY_ID.has(nodeId)||NEIGHBORHOOD_BY_ID.has(nodeId)||HOUSE_BY_ID.has(nodeId);
}
export function regionOf(nodeId:NodeId):RegionDef|null {
  const region=REGION_BY_ID.get(nodeId);
  if(region!==undefined) return region;
  const delegation=NEIGHBORHOOD_BY_ID.get(nodeId);
  if(delegation!==undefined) return REGION_BY_ID.get(delegation.regionId)??null;
  const house=HOUSE_BY_ID.get(nodeId);
  return house===undefined?null:REGION_BY_ID.get(house.regionId)??null;
}
