// Long-range scan data: what the ship's sensors can tell from afar, before any visit.
// t = temperature range in °C, g = gravity (Earth = 1), p = air pressure (Earth = 1, 0 = vacuum, or a text), day = length of one day.
// Hints are true but vague on purpose.
window.SQ_WORLDS={
haven:{type:'Starbase',facts:[['Crew','About 400'],['Docking bays','12']],hints:['Home port of the ship.']},

carbonis:{type:'Ice giant',t:[-220,-180],g:1.4,p:'Rises to 2 million × Earth deep inside',atm:'Hydrogen, helium, methane',day:'16 hours',hints:['Crushing pressure deep in the atmosphere.','Radar echoes glitter strangely.']},
tollvar:{type:'Rocky world',t:[-170,120],g:0.3,p:0,atm:'None',day:'31 hours',hints:['Gravity is far lower than its size suggests.','Faint ringing on long-range audio.']},
specula:{type:'Desert world',t:[-90,460],g:0.9,p:0.01,atm:'Thin carbon dioxide',day:'9 hours',hints:['Reflects almost all of its starlight.','The surface scans as perfectly smooth.']},
ashgrave:{type:'Volcanic world',t:[400,1100],g:1.1,p:'95 × Earth (crushing)',atm:'Sulphur dioxide',day:'52 hours',hints:['Constant flashes of heat.','Something glowing flows across the surface.']},
nullis:{type:'Dwarf planet',t:[-240,-225],g:0.1,p:0,atm:'None',day:'6 days',hints:['Almost no heat at all.','A metal echo from under the ice.']},
ferrox:{type:'Iron world',t:[-60,240],g:2.1,p:0.3,atm:'Thin nitrogen',day:'20 hours',hints:['Very strong magnetic field.','Bright auroras over both poles.']},

yggra:{type:'Earth-like',t:[-5,28],g:0.9,p:1.0,atm:'Nitrogen and oxygen',day:'22 hours',hints:['Oxygen-rich atmosphere.','Two huge green patches at the poles.']},
sylvaro:{type:'Earth-like',t:[8,30],g:1.0,p:1.0,atm:'Nitrogen and oxygen',day:'26 hours',hints:['Thick forest cover.','The forests look different on every scan.']},
thalassa:{type:'Ocean world',t:[12,24],g:1.1,p:1.2,atm:'Nitrogen and oxygen, very humid',day:'18 hours',hints:['No land detected.','The ocean is warmer than it should be.']},
kaldera:{type:'Jungle world',t:[25,70],g:1.3,p:1.8,atm:'Nitrogen, oxygen, a little sulphur',day:'30 hours',hints:['Earthquakes all over the planet.','A very large heat signature that moves.']},
mossheim:{type:'Tundra world',t:[-30,8],g:0.8,p:0.7,atm:'Thin nitrogen and oxygen',day:'40 hours',hints:['A green tint near the equator.','Low but steady oxygen.']},
vellum:{type:'Swamp world',t:[15,35],g:1.0,p:1.4,atm:'Nitrogen, oxygen, methane',day:'21 hours',hints:['High methane.','Slow pulses of light on the night side.']},
zephyria:{type:'Storm world',t:[0,25],g:0.7,p:0.9,atm:'Nitrogen and oxygen',day:'14 hours',hints:['Winds over 300 km/h.','Large objects drifting high in the air.']},
quillon:{type:'Desert world',t:[10,65],g:1.2,p:0.8,atm:'Thin nitrogen and oxygen',day:'28 hours',hints:['Mostly dry.','Green patches that follow the rivers.']},
tamarind:{type:'Island world',t:[22,38],g:0.95,p:1.0,atm:'Nitrogen and oxygen, humid',day:'24 hours',hints:['Thousands of small islands.','Loud calls picked up from the surface.']},
pellucid:{type:'Ice world',t:[-120,-20],g:0.6,p:0.2,atm:'Thin oxygen',day:'33 hours',hints:['Liquid water under the ice.','A faint glow beneath the surface.']},
bryn:{type:'Mountain world',t:[-15,20],g:1.0,p:0.8,atm:'Nitrogen and oxygen',day:'23 hours',hints:['Very tall mountain ranges.','Movement on the slopes.']},

skyhold:{type:'Gas giant',t:[-160,25],g:2.4,p:'30 × Earth in the living layer',atm:'Hydrogen, helium, water clouds',day:'11 hours',hints:['A warm, wet layer inside the clouds.','Huge shapes moving through the clouds.']},
undervale:{type:'Rocky world',t:[-80,70],g:1.1,p:0.05,atm:'Thin carbon dioxide',day:'19 hours',hints:['Fierce dust storms on the surface.','Warm spaces deep underground.']},
duskara:{type:'Tidally locked world',t:[-180,240],g:1.0,p:1.0,atm:'Nitrogen and oxygen',day:'Never ends: one side always faces its star',hints:['One half scorched, one half frozen.','Lights along the line between day and night.']},
mikros:{type:'Earth-like',t:[10,26],g:1.0,p:1.0,atm:'Nitrogen and oxygen',day:'25 hours',hints:['Rich plant life.','Radio signals, but incredibly faint and tiny.']},
oro:{type:'Desert world',t:[15,58],g:1.1,p:0.9,atm:'Thin nitrogen and oxygen',day:'27 hours',hints:['Perfectly straight lines across the sand.','Many small lights on the night side.']},
hesper:{type:'Ocean world',t:[14,30],g:0.9,p:1.1,atm:'Nitrogen and oxygen',day:'20 hours',hints:['Large structures floating on the sea.','Radio chatter.']},
calyx:{type:'Garden world',t:[18,32],g:0.85,p:1.0,atm:'Nitrogen and oxygen, full of pollen',day:'29 hours',hints:['The air is thick with pollen.','Repeating patterns of light.']},
tessaly:{type:'Cold world',t:[-45,8],g:1.0,p:1.0,atm:'Nitrogen and oxygen',day:'36 hours',hints:['Smoke from many small fires.','Large stone structures.']},
nambu:{type:'Jungle world',t:[24,40],g:1.05,p:1.1,atm:'Nitrogen and oxygen, humid',day:'22 hours',hints:['Dense jungle everywhere.','Drumbeat-like vibrations.']},
vireo:{type:'Highland world',t:[0,22],g:0.75,p:0.6,atm:'Nitrogen and oxygen',day:'17 hours',hints:['Very high plateaus.','Something flying in formation.']},

codex:{type:'Ringed earth-like',t:[5,25],g:1.0,p:1.0,atm:'Nitrogen and oxygen',day:'24 hours',hints:['A planet-wide network of lights.','Ships coming and going.']},
driftholm:{type:'Large moon',t:[-10,18],g:0.4,p:'0.1 × Earth outside the domes',atm:'Thin nitrogen and oxygen',day:'60 hours',hints:['Many ships parked in orbit.','A repeating signal that sounds like a call for help.']},
mycelia:{type:'Fungal world',t:[10,30],g:0.9,p:1.2,atm:'Nitrogen and oxygen, full of spores',day:'26 hours',hints:['Spore clouds high in the atmosphere.','Signals that match nothing in the ship\u2019s records.']},

lighthouse:{type:'Pulsar',facts:[['Spin','38 turns per second'],['Beam','Sweeps the whole sector'],['Safe distance','2 light-years']],hints:['The ship\u2019s clocks can sync to its pulse.']},
quiet:{type:'Black hole',facts:[['Mass','14 times our sun'],['Glowing disc','Hot gas spinning in'],['Safe distance','5 light-years']],hints:['Radio signals fade out near it.']},
nursery:{type:'Nebula',facts:[['Size','30 light-years across'],['Made of','Hydrogen gas and dust'],['Safe distance','Can be entered slowly']],hints:['New stars are forming inside.']},
twins:{type:'Binary stars',facts:[['Stars','A yellow star and a blue star'],['Orbit','Once every 9 hours'],['Safe distance','3 light-years']],hints:['Streams of fire pass between them.']},
wanderer:{type:'Comet',facts:[['Core','Ice and dust, 11 km wide'],['Tail','2 million km long'],['Safe distance','Close approach possible']],hints:['Its ice may hold something old.']}
};
