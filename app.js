"use strict";
/* PedalCity — bicycle rental & guided city tours, Dhaka */
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const money=n=>"৳"+Math.round(n).toLocaleString("en-IN");
const store={get(k,d){try{const v=localStorage.getItem("pedalcity_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("pedalcity_"+k,JSON.stringify(v))}};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg,err){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.toggle("err",!!err);t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3600)}
function hashPw(pw,salt){let h=5381;const s=salt+"::"+pw;for(let i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))>>>0}for(let r=0;r<400;r++){h=((h<<5)+h+r)>>>0}return h.toString(16)}

const STATIONS=[
 {id:"dhanmondi",name:"Dhanmondi Lake Station",area:"Dhanmondi 27, beside Rabindra Sarobar",hours:"6:00 AM – 10:00 PM",bikes:46,fac:["Repair desk","Lockers","Coffee corner","Rain shelter"]},
 {id:"gulshan",name:"Gulshan Avenue Station",area:"Gulshan 1 Circle, Road 8",hours:"6:00 AM – 10:00 PM",bikes:38,fac:["E-bike charging","Lockers","Guided tours start here"]},
 {id:"hatirjheel",name:"Hatirjheel Amphitheatre Station",area:"Hatirjheel, near the amphitheatre steps",hours:"5:30 AM – 11:00 PM",bikes:52,fac:["Sunrise rides","Repair desk","Water refill"]},
 {id:"uttara",name:"Uttara Sector 7 Station",area:"Uttara Sector 7, Rabindra Sarani",hours:"6:00 AM – 9:30 PM",bikes:29,fac:["Kids zone","Lockers","Family tandems"]},
 {id:"mirpur",name:"Mirpur Botanical Gate Station",area:"Mirpur 1, Botanical Garden main gate",hours:"6:00 AM – 9:00 PM",bikes:24,fac:["Trail bikes","Repair desk","Picnic add-ons"]},
 {id:"oldtown",name:"Old Dhaka Heritage Station",area:"Shankharia Bazar, near Ahsan Manzil",hours:"7:00 AM – 9:00 PM",bikes:21,fac:["Heritage tours","Local guides","Tea stop partner"]}
];
const station=id=>STATIONS.find(s=>s.id===id)||STATIONS[0];

const BIKES=[
 {id:"city-cruiser",name:"PedalCity City Cruiser",cat:"City",img:"images/city-cruiser.jpg",hour:120,half:350,day:550,week:2900,deposit:2000,stock:18,rating:4.8,rides:12400,sizes:["S","M","L"],gears:"7-speed Shimano",weight:"14.2 kg",desc:"Our signature upright city bike with a front basket, swept-back bars and a saddle you can sit on all morning. Built for lake loops, market runs and slow Dhaka evenings.",features:["Front basket","Upright comfort saddle","7-speed gears","Bell, lock & lights included"]},
 {id:"classic-yellow",name:"PedalCity Classic Step-Through",cat:"City",img:"images/classic-yellow.jpg",hour:100,half:300,day:480,week:2500,deposit:1800,stock:14,rating:4.7,rides:8900,sizes:["S","M"],gears:"3-speed hub",weight:"15.0 kg",desc:"A cheerful low step-through classic that anyone can hop on in a saree, panjabi or jeans. Gentle gearing, full mudguards and timeless looks for photo-friendly rides.",features:["Low step-through frame","Full mudguards","Rear carrier","Helmet included"]},
 {id:"vintage-blue",name:"PedalCity Heritage Vintage",cat:"City",img:"images/vintage-blue.jpg",hour:110,half:320,day:520,week:2700,deposit:2000,stock:9,rating:4.8,rides:6100,sizes:["M","L"],gears:"Single speed",weight:"13.6 kg",desc:"Steel-frame vintage charm with modern brakes and fresh tyres. The favourite for Old Dhaka heritage tours and wedding-photo shoots around Ahsan Manzil.",features:["Steel vintage frame","Leather-look saddle","Modern dual brakes","Photo-shoot favourite"]},
 {id:"turquoise",name:"PedalCity Breeze Comfort",cat:"City",img:"images/turquoise.jpg",hour:100,half:300,day:480,week:2500,deposit:1800,stock:16,rating:4.6,rides:7300,sizes:["S","M","L"],gears:"6-speed",weight:"14.8 kg",desc:"Soft-riding comfort bike with a wide saddle, adjustable stem and easy gears — the one our guides hand to first-time riders and returning cyclists alike.",features:["Wide comfort saddle","Adjustable handlebar","6 easy gears","Kickstand & lock"]},
 {id:"commuter",name:"PedalCity Metro Commuter",cat:"City",img:"images/commuter.jpg",hour:130,half:380,day:600,week:3200,deposit:2500,stock:20,rating:4.8,rides:15200,sizes:["M","L","XL"],gears:"8-speed",weight:"12.9 kg",desc:"A quick, tidy commuter with puncture-resistant tyres and a rear rack for your laptop bag. Rent it by the week and skip the traffic entirely.",features:["Puncture-resistant tyres","Rear rack","8-speed drivetrain","Weekly commuter rate"]},
 {id:"ebike-city",name:"PedalCity Volt City E-Bike",cat:"Electric",img:"images/ebike-night.jpg",hour:250,half:750,day:1200,week:6500,deposit:8000,stock:12,rating:4.9,rides:9800,sizes:["M","L"],gears:"7-speed + 250W motor",weight:"22.4 kg",range:"55 km per charge",desc:"Pedal-assist that flattens every flyover. Three assist levels, a bright headlight for night rides and a battery we hand over fully charged, every time.",features:["55 km range","3 assist levels","Bright LED headlight","Charger included on day rentals"]},
 {id:"ebike-fat",name:"PedalCity Volt Fat-Tyre E-Bike",cat:"Electric",img:"images/ebike-fat.jpg",hour:300,half:900,day:1450,week:7800,deposit:10000,stock:8,rating:4.9,rides:5400,sizes:["M","L"],gears:"7-speed + 500W motor",weight:"27.0 kg",range:"70 km per charge",desc:"Fat tyres, big motor, unstoppable confidence on broken roads, char land and riverside tracks. The adventure e-bike for Purbachal and beyond.",features:["70 km range","Fat 4-inch tyres","Front suspension","USB phone charging"]},
 {id:"ebike-steps",name:"PedalCity Volt Tourer E-Bike",cat:"Electric",img:"images/ebike-steps.jpg",hour:280,half:840,day:1350,week:7200,deposit:9000,stock:7,rating:4.8,rides:4200,sizes:["M","L","XL"],gears:"9-speed + 350W motor",weight:"24.1 kg",range:"80 km per charge",desc:"Our long-range tourer with pannier racks and a comfort cockpit, made for full-day rides to Savar, Keraniganj and the riverside villages.",features:["80 km range","Pannier racks","Comfort cockpit","Spare battery option"]},
 {id:"folding",name:"PedalCity Fold & Go",cat:"Folding",img:"images/folding.jpg",hour:150,half:450,day:720,week:3800,deposit:4000,stock:11,rating:4.7,rides:6800,sizes:["One size"],gears:"6-speed",weight:"12.4 kg",desc:"Folds in twenty seconds, rides like a real bike. Take it on the metro, in a CNG or up to your flat — then unfold and roll the last mile.",features:["20-second fold","Metro friendly","Adjustable seatpost","Carry bag included"]},
 {id:"road-sky",name:"PedalCity Aero Road Bike",cat:"Road",img:"images/road-sky.jpg",hour:220,half:650,day:1050,week:5600,deposit:9000,stock:10,rating:4.9,rides:7600,sizes:["S","M","L"],gears:"2×10-speed",weight:"9.4 kg",desc:"A light aluminium road bike with drop bars and fast tyres for the 300 Feet Road and Hatirjheel dawn laps. Clip-in pedals available on request.",features:["9.4 kg aluminium frame","Drop handlebars","Fast 28mm tyres","Clip-in pedals on request"]},
 {id:"road-pro",name:"PedalCity Carbon Racer",cat:"Road",img:"images/road-pro.jpg",hour:350,half:1050,day:1700,week:9200,deposit:15000,stock:5,rating:5.0,rides:3100,sizes:["M","L"],gears:"2×11-speed",weight:"8.1 kg",desc:"Full-carbon frame, race geometry and a drivetrain that shifts like a thought. For serious riders training for events or testing a carbon dream.",features:["Full carbon frame","8.1 kg total weight","Race geometry","Garmin mount fitted"]},
 {id:"hybrid",name:"PedalCity Trail Hybrid",cat:"Hybrid",img:"images/hybrid.jpg",hour:160,half:470,day:750,week:4000,deposit:3500,stock:15,rating:4.8,rides:9100,sizes:["S","M","L","XL"],gears:"3×8-speed",weight:"13.1 kg",desc:"The do-everything hybrid: quick on tarmac, calm on broken lanes, with a front suspension fork and hydraulic discs for Dhaka's surprises.",features:["Front suspension","Hydraulic disc brakes","24 gears","All-road tyres"]},
 {id:"mtb-red",name:"PedalCity Ridge Mountain Bike",cat:"Mountain",img:"images/mtb-red.jpg",hour:200,half:600,day:980,week:5200,deposit:7000,stock:9,rating:4.8,rides:5800,sizes:["M","L"],gears:"1×10-speed",weight:"14.6 kg",desc:"A proper hardtail with a dropper post and knobbly tyres for the Botanical Garden trails, char land and weekend escapes outside the city.",features:["Dropper seatpost","120mm fork travel","Tubeless-ready wheels","Trail helmet included"]},
 {id:"kids-blue",name:"PedalCity Junior 20\"",cat:"Kids",img:"images/kids-blue.jpg",hour:70,half:200,day:320,week:1700,deposit:1000,stock:13,rating:4.9,rides:4900,sizes:["20 inch"],gears:"Single speed",weight:"9.8 kg",desc:"A sturdy 20-inch junior bike for riders aged 6–9, with a low stand-over height, easy brakes and a helmet sized at the station.",features:["Ages 6–9","Easy-reach brakes","Helmet sized in store","Training wheels on request"]},
 {id:"kids-small",name:"PedalCity Junior 16\"",cat:"Kids",img:"images/kids-small.jpg",hour:60,half:180,day:290,week:1500,deposit:800,stock:12,rating:4.9,rides:4300,sizes:["16 inch"],gears:"Single speed",weight:"8.9 kg",desc:"The first real pedal bike for ages 4–6 — light, friendly and confidence-building, with removable stabilisers as skills grow.",features:["Ages 4–6","Removable stabilisers","Chain guard","Helmet included"]},
 {id:"balance",name:"PedalCity Balance Starter",cat:"Kids",img:"images/balance.jpg",hour:50,half:150,day:240,week:1200,deposit:600,stock:10,rating:4.9,rides:3600,sizes:["12 inch"],gears:"Balance bike",weight:"4.2 kg",desc:"No pedals, no fear. Toddlers aged 2–4 learn balance first and skip training wheels forever. Padded helmet and knee pads included.",features:["Ages 2–4","Ultra-light 4.2 kg","Helmet & knee pads","Puncture-proof tyres"]}
];
const bike=id=>BIKES.find(b=>b.id===id)||BIKES[0];

const TOURS=[
 {id:"old-dhaka",name:"Old Dhaka Heritage Ride",img:"images/graffiti.jpg",price:1450,km:9,hours:3,level:"Easy",time:"7:00 AM & 3:30 PM",station:"oldtown",seats:12,rating:4.9,desc:"Ahsan Manzil, Shankharia Bazar, Star Mosque, Lalbagh Fort and a century-old bakarkhani bakery — ridden slowly with a local historian guide.",stops:["Ahsan Manzil","Shankharia Bazar","Star Mosque","Armenian Church","Lalbagh Fort","Bakarkhani bakery"]},
 {id:"hatirjheel-sunrise",name:"Hatirjheel Sunrise Loop",img:"images/hero.jpg",price:850,km:11,hours:2,level:"Easy",time:"5:45 AM daily",station:"hatirjheel",seats:16,rating:4.9,desc:"Dhaka at its quietest: golden light on the lake, empty bridges and a cha stop as the city wakes. Our most-loved first ride.",stops:["Amphitheatre steps","Modhubag bridge","Lake viewing decks","Cha & biscuit stop"]},
 {id:"dhanmondi-lake",name:"Dhanmondi Lake & Rabindra Sarobar",img:"images/park-path.jpg",price:750,km:7,hours:1.5,level:"Easy",time:"7:30 AM & 4:30 PM",station:"dhanmondi",seats:14,rating:4.8,desc:"Tree-shaded laps around the lake, the Dhanmondi 32 memorial area and street-art lanes, finishing with coffee at the station.",stops:["Rabindra Sarobar","Lake bridges","Street-art lane","Station coffee"]},
 {id:"university",name:"University & Shahbagh Culture Ride",img:"images/rider-smile.jpg",price:950,km:8,hours:2.5,level:"Easy",time:"9:00 AM Fri–Sat",station:"dhanmondi",seats:12,rating:4.8,desc:"Curzon Hall, the Central Shaheed Minar, TSC, Suhrawardy Udyan and the book lanes of Nilkhet with stories at every stop.",stops:["Curzon Hall","Shaheed Minar","TSC & Madhur Canteen","Suhrawardy Udyan","Nilkhet book lanes"]},
 {id:"buriganga",name:"Buriganga Riverside & Sadarghat",img:"images/commuter.jpg",price:1250,km:13,hours:3,level:"Moderate",time:"6:30 AM Fri–Sat",station:"oldtown",seats:10,rating:4.8,desc:"Launch ghats, shipyards, floating markets and the great river at work — a photographer's ride along the Buriganga.",stops:["Sadarghat launch terminal","Shipyards","Floating market","Wiseghat"]},
 {id:"purbachal",name:"Purbachal 300 Feet Road Adventure",img:"images/road-sky.jpg",price:1650,km:32,hours:4,level:"Challenging",time:"6:00 AM Fri–Sat",station:"gulshan",seats:10,rating:4.9,desc:"Dhaka's famous open road on proper road bikes, with a support rider, pace groups for every level and breakfast at the far end.",stops:["300 Feet Road","Balu River bridge","Breakfast stop","Pace-group return"]},
 {id:"botanical",name:"Botanical Garden & Mirpur Trails",img:"images/mtb-trail.jpg",price:1150,km:14,hours:3,level:"Moderate",time:"7:00 AM daily",station:"mirpur",seats:10,rating:4.7,desc:"Shaded garden paths, the National Zoo perimeter and gentle dirt trails on hybrid and mountain bikes. Family friendly.",stops:["Botanical Garden","Rose garden","Lake trail","Mirpur 1 market"]},
 {id:"night-ride",name:"Gulshan–Banani Night Ride",img:"images/ebike-night.jpg",price:1050,km:12,hours:2,level:"Easy",time:"8:00 PM Thu–Sat",station:"gulshan",seats:14,rating:4.9,desc:"City lights, quiet avenues and a rooftop juice stop. Bright lights and reflective vests provided; e-bikes welcome.",stops:["Gulshan Avenue","Banani lake road","Kemal Ataturk Avenue","Rooftop juice stop"]}
];
const tour=id=>TOURS.find(t=>t.id===id)||TOURS[0];

const EXTRAS=[
 {id:"helmet",name:"Extra helmet",price:0,desc:"First helmet is always free — add spares for your group"},
 {id:"childseat",name:"Child seat (rear)",price:150,desc:"Fitted and safety-checked for ages 1–5, up to 22 kg"},
 {id:"pannier",name:"Waterproof pannier bag",price:120,desc:"20-litre roll-top bag for shopping or picnic gear"},
 {id:"poncho",name:"Rain poncho & shoe covers",price:80,desc:"Monsoon-ready kit, yours to keep for the ride"},
 {id:"delivery",name:"Delivery to your door",price:300,desc:"We bring the bikes to you within 6 km of the station"},
 {id:"guide",name:"Private guide (per group)",price:900,desc:"A local guide rides with you and shows the best lanes"},
 {id:"insurance",name:"Damage protection",price:200,desc:"Covers accidental damage up to ৳15,000, no questions"},
 {id:"picnic",name:"Picnic basket for two",price:650,desc:"Sandwiches, fruit, juice and a mat for the lake park"}
];
const PROMOS={PEDAL10:10,WEEKEND15:15,FAMILY20:20,STUDENT25:25};
const GUIDES=[
 {name:"Arif Chowdhury",role:"Head guide · Old Dhaka specialist",rides:"2,140 guided rides",rating:"4.98"},
 {name:"Nusrat Jahan",role:"Sunrise & family ride lead",rides:"1,860 guided rides",rating:"4.97"},
 {name:"Tanvir Islam",role:"Road captain · Purbachal pace groups",rides:"1,540 guided rides",rating:"4.96"},
 {name:"Shanto Das",role:"Mechanic & trail guide",rides:"1,290 guided rides",rating:"4.95"}
];
const REVIEWS=[
 {name:"Farhana Rahman",from:"Dhanmondi · weekend rider",stars:5,text:"Booked two City Cruisers for a Saturday lake loop. Bikes were spotless, helmets fitted properly, and the size guide meant my 5'2\" frame finally got a bike that fits."},
 {name:"Daniel Osei",from:"Visiting from London",stars:5,text:"The Old Dhaka heritage ride was the highlight of my trip. Our guide Arif knew every lane and every story, and the bakarkhani stop alone was worth it."},
 {name:"Engr. Kamrul Hasan",from:"Uttara · weekly commuter",stars:5,text:"I rent the Metro Commuter by the week and ride to the metro station. Cheaper than ride-shares, and the puncture cover means I never worry."},
 {name:"Priya Chowdhury",from:"Gulshan · family of five",stars:5,text:"Three kids, three correctly sized bikes, one child seat and a picnic basket. The family discount made it a full day out for less than a restaurant lunch."}
];
const FAQS=[
 {q:"What do I need to bring to rent a bike?",a:"A photo ID (NID, passport or student card) and the refundable deposit for your bike, paid by bKash, Nagad, card or cash. The deposit is returned in full when the bike comes back on time and undamaged. Helmets, locks and lights are always included free."},
 {q:"How does hourly pricing work — will I overpay for 5 hours?",a:"Never. We always charge the cheapest combination: hour packages for short rides, and the moment your hours would cost more than the full-day rate, the day rate applies automatically. Three or more days get a further 15% off, and a full week is priced well below seven single days."},
 {q:"Can I pick up at one station and return to another?",a:"Yes — one-way returns between any of our six stations are free for day rentals and tours. For hourly rentals there is a ৳100 relocation fee, shown clearly before you pay."},
 {q:"What if it rains or I need to cancel?",a:"Cancel free of charge up to 3 hours before your start time for a full refund. If heavy rain makes riding unsafe, we will happily move your booking to another day at no cost — just call the station."},
 {q:"Are the e-bikes charged and how far do they go?",a:"Every e-bike leaves with a full charge. The Volt City covers about 55 km, the Fat-Tyre 70 km and the Tourer 80 km on mixed assist. Day rentals include a charger, and all stations have free top-up charging."},
 {q:"Do you have bikes for children?",a:"Yes — balance bikes for ages 2–4, 16-inch for 4–6 and 20-inch for 6–9, all with helmets sized at the station. Child seats for ages 1–5 can be added to most adult bikes for ৳150."},
 {q:"What happens if the bike breaks down?",a:"Call the number on your booking and our mechanic will reach you anywhere within our station zones, usually within 30 minutes, with a replacement bike if needed. Breakdowns from normal riding are never charged to you."},
 {q:"Can I book a private group tour or corporate ride?",a:"Absolutely. Groups of 8 or more get a private guide, custom routes and group pricing. Use the contact page or call us and we will plan the route around your team, school or wedding party."}
];

/* pricing: cheapest of hourly packages, capped at day rate; multi-day discount */
function rentalPrice(b,duration,qty){
 qty=Math.max(1,qty||1);
 let unit,label;
 if(duration==="1h"){unit=b.hour;label="1 hour"}
 else if(duration==="2h"){unit=Math.min(b.hour*2,Math.round(b.half*0.72));label="2 hours"}
 else if(duration==="half"){unit=b.half;label="Half day (4 hours)"}
 else if(duration==="day"){unit=b.day;label="Full day"}
 else if(duration==="3day"){unit=Math.round(b.day*3*0.85);label="3 days (15% off)"}
 else if(duration==="week"){unit=b.week;label="Full week"}
 else{unit=b.day;label="Full day"}
 return {unit,total:unit*qty,label};
}
function currentUser(){return store.get("session",null)}
function users(){return store.get("users",{})}
function points(){return store.get("points",0)}
function favs(){return store.get("favs",[])}
function toggleFav(id){let f=favs();const on=f.includes(id);f=on?f.filter(x=>x!==id):[...f,id];store.set("favs",f);return !on}
function stars(n){return "★".repeat(n)+"☆".repeat(5-n)}
function bikeCard(b){
 const fav=favs().includes(b.id);
 return `<article class="card"><div class="thumb"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"><span class="badge">${esc(b.cat)}</span><button class="fav-btn ${fav?"on":""}" data-fav="${b.id}" aria-label="Save ${esc(b.name)} to favourites">${fav?"♥":"♡"}</button></div>
 <div class="card-body"><h3>${esc(b.name)}</h3>
 <div class="meta"><span>⭐ ${b.rating} (${b.rides.toLocaleString()} rides)</span><span>⚙️ ${esc(b.gears)}</span><span>📏 ${b.sizes.join(" · ")}</span>${b.range?`<span>🔋 ${esc(b.range)}</span>`:""}<span>${b.stock>0?`✅ ${b.stock} available today`:"❌ Fully booked today"}</span></div>
 <p style="color:var(--muted);font-size:.93rem">${esc(b.desc)}</p>
 <div class="price-row"><b>${money(b.hour)}</b><span>/ hour · ${money(b.day)} / day · ${money(b.week)} / week</span></div>
 <div style="display:flex;gap:9px;flex-wrap:wrap"><a class="btn small lime" href="bike.html?id=${b.id}">Details & sizes</a><a class="btn small" href="booking.html?bike=${b.id}">Book this bike</a><label class="tag" style="cursor:pointer;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-compare="${b.id}" style="accent-color:var(--forest2)"> Compare</label></div>
 </div></article>`;
}
function tourCard(t){
 return `<article class="card"><div class="thumb"><img src="${t.img}" alt="${esc(t.name)}" loading="lazy"><span class="badge amber">${esc(t.level)}</span></div>
 <div class="card-body"><h3>${esc(t.name)}</h3>
 <div class="meta"><span>⭐ ${t.rating}</span><span>🛣️ ${t.km} km</span><span>⏱️ ${t.hours} hours</span><span>🕐 ${esc(t.time)}</span><span>📍 ${esc(station(t.station).name)}</span></div>
 <div class="route-line"><i></i><em></em><i></i><em></em><i></i></div>
 <p style="color:var(--muted);font-size:.93rem">${esc(t.desc)}</p>
 <div class="tags">${t.stops.slice(0,4).map(s=>`<span class="tag">${esc(s)}</span>`).join("")}</div>
 <div class="price-row"><b>${money(t.price)}</b><span>/ rider · bike, helmet & guide included · ${t.seats} seats per ride</span></div>
 <div style="display:flex;gap:9px;flex-wrap:wrap"><a class="btn small lime" href="booking.html?tour=${t.id}">Book this tour</a><button class="btn small ghost" data-tour="${t.id}" type="button">Full route</button></div>
 </div></article>`;
}
function reviewCard(r){return `<article class="card"><div class="card-body"><div class="stars">${stars(r.stars)}</div><p style="color:var(--muted)">“${esc(r.text)}”</p><div style="margin-top:auto"><b>${esc(r.name)}</b><div class="meta">${esc(r.from)}</div></div></div></article>`}
function bindFavs(scope){$$("[data-fav]",scope||document).forEach(btn=>btn.addEventListener("click",()=>{const on=toggleFav(btn.dataset.fav);btn.classList.toggle("on",on);btn.textContent=on?"♥":"♡";toast(on?"Saved to your favourites ♥":"Removed from favourites")}))}
function bindCompare(){
 let bar=$("#compareBar");
 if(!bar){bar=document.createElement("div");bar.id="compareBar";bar.className="compare-bar";bar.innerHTML=`<span id="compareText"></span><button class="btn small lime" id="compareBtn" type="button">Compare now</button><button class="btn small ghost" id="compareClear" type="button" style="color:#fff;border-color:rgba(255,255,255,.4)">Clear</button>`;document.body.appendChild(bar);
  $("#compareClear").addEventListener("click",()=>{store.set("compare",[]);$$("[data-compare]").forEach(c=>c.checked=false);update()});
  $("#compareBtn").addEventListener("click",showCompare);}
 function update(){const c=store.get("compare",[]);bar.classList.toggle("show",c.length>0);$("#compareText").textContent=c.length+" bike"+(c.length>1?"s":"")+" selected (max 3)"}
 $$("[data-compare]").forEach(cb=>{cb.checked=store.get("compare",[]).includes(cb.dataset.compare);cb.addEventListener("change",()=>{let c=store.get("compare",[]);if(cb.checked){if(c.length>=3){cb.checked=false;toast("You can compare up to 3 bikes",true);return}c.push(cb.dataset.compare)}else c=c.filter(x=>x!==cb.dataset.compare);store.set("compare",c);update()})});
 update();
}
function showCompare(){
 const c=store.get("compare",[]).map(bike);if(c.length<2){toast("Select at least 2 bikes to compare",true);return}
 const rows=[["Category",b=>b.cat],["Per hour",b=>money(b.hour)],["Half day",b=>money(b.half)],["Full day",b=>money(b.day)],["Full week",b=>money(b.week)],["Deposit",b=>money(b.deposit)],["Sizes",b=>b.sizes.join(", ")],["Gears",b=>b.gears],["Weight",b=>b.weight],["Range",b=>b.range||"—"],["Rating",b=>"⭐ "+b.rating]];
 openModal(`<h2 style="margin-bottom:16px">Compare bikes</h2><div style="overflow-x:auto"><table class="price-table"><tr><th></th>${c.map(b=>`<th>${esc(b.name.replace("PedalCity ",""))}</th>`).join("")}</tr>${rows.map(r=>`<tr><td><b>${r[0]}</b></td>${c.map(b=>`<td style="text-align:left;font-weight:500">${esc(r[1](b))}</td>`).join("")}</tr>`).join("")}</table></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${c.map(b=>`<a class="btn small lime" href="booking.html?bike=${b.id}">Book ${esc(b.name.replace("PedalCity ",""))}</a>`).join("")}</div>`);
}
function openModal(html){let bg=$("#modalBg");if(!bg){bg=document.createElement("div");bg.id="modalBg";bg.className="modal-bg";bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><button class="icon-btn" id="modalClose" style="float:right" aria-label="Close">✕</button><div id="modalBody"></div></div>`;document.body.appendChild(bg);bg.addEventListener("click",e=>{if(e.target===bg)bg.classList.remove("show")});$("#modalClose").addEventListener("click",()=>bg.classList.remove("show"))}$("#modalBody").innerHTML=html;bg.classList.add("show")}
function bindTourButtons(scope){$$("[data-tour]",scope||document).forEach(btn=>btn.addEventListener("click",()=>{const t=tour(btn.dataset.tour);openModal(`<img src="${t.img}" alt="${esc(t.name)}" style="border-radius:16px;height:220px;width:100%;object-fit:cover;margin-bottom:18px"><h2>${esc(t.name)}</h2><div class="meta" style="margin:10px 0"><span>⭐ ${t.rating}</span><span>🛣️ ${t.km} km</span><span>⏱️ ${t.hours} hours</span><span>🕐 ${esc(t.time)}</span></div><p style="color:var(--muted)">${esc(t.desc)}</p><h3 style="margin:20px 0 10px">Route stops</h3>${t.stops.map((s,i)=>`<div class="summary-row"><span>${i+1}. ${esc(s)}</span><span>${i===0?"Start":i===t.stops.length-1?"Finish":"Stop"}</span></div>`).join("")}<p style="color:var(--muted);margin:16px 0">Starts at ${esc(station(t.station).name)} (${esc(station(t.station).area)}). Bike, helmet, water and guide included. ${money(t.price)} per rider.</p><a class="btn lime" href="booking.html?tour=${t.id}" style="width:100%">Book this tour — ${money(t.price)} / rider</a>`)}))}

/* ---------- shared chrome ---------- */
function initChrome(){
 const page=document.body.dataset.page;
 $$("nav.main a").forEach(a=>{if(a.dataset.nav===page)a.classList.add("active")});
 const burger=$(".burger");if(burger)burger.addEventListener("click",()=>$("nav.main").classList.toggle("open"));
 const theme=store.get("theme","light");document.documentElement.dataset.theme=theme;
 const tb=$("#themeBtn");if(tb){tb.textContent=theme==="dark"?"☀️":"🌙";tb.addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;store.set("theme",next);tb.textContent=next==="dark"?"☀️":"🌙"})}
 const auth=$("#authBox");const u=currentUser();
 if(auth){auth.innerHTML=u?`<a class="btn small ghost" href="dashboard.html">👋 ${esc(u.name.split(" ")[0])}</a><button class="btn small" id="logoutBtn" type="button">Log out</button>`:`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small lime" href="signup.html">Sign up</a>`;
  const lo=$("#logoutBtn");if(lo)lo.addEventListener("click",()=>{store.set("session",null);toast("Logged out — see you on the road!");setTimeout(()=>location.href="index.html",600)});}
 const y=$("#year");if(y)y.textContent=new Date().getFullYear();
 $$(".news-form").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();const input=f.querySelector("input");const v=input.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){toast("Please enter a valid email address",true);return}const list=store.get("newsletter",[]);if(!list.includes(v))list.push(v);store.set("newsletter",list);input.value="";toast("You're on the ride list! Weekend route ideas every Thursday 🚲")}));
}

/* ---------- home ---------- */
function initHome(){
 const bikeSel=$("#bkBike"),durSel=$("#bkDuration"),qtySel=$("#bkQty"),stSel=$("#bkStation"),dateIn=$("#bkDate");
 bikeSel.innerHTML=BIKES.map(b=>`<option value="${b.id}">${esc(b.name)} — ${money(b.hour)}/hr</option>`).join("");
 stSel.innerHTML=STATIONS.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("");
 dateIn.min=new Date().toISOString().slice(0,10);dateIn.value=dateIn.min;
 function quote(){const b=bike(bikeSel.value),p=rentalPrice(b,durSel.value,+qtySel.value);$("#estPrice").textContent=money(p.total);$("#estMeta").textContent=`${qtySel.value} × ${b.name.replace("PedalCity ","")} · ${p.label} · deposit ${money(b.deposit*+qtySel.value)} refundable`}
 [bikeSel,durSel,qtySel,stSel,dateIn].forEach(el=>el.addEventListener("change",quote));quote();
 $("#heroBook").addEventListener("submit",e=>{e.preventDefault();location.href=`booking.html?bike=${bikeSel.value}&duration=${durSel.value}&qty=${qtySel.value}&station=${stSel.value}&date=${dateIn.value}`});
 $("#homeBikes").innerHTML=BIKES.slice(0,6).map(bikeCard).join("");
 $("#homeTours").innerHTML=TOURS.slice(0,3).map(tourCard).join("");
 $("#homeReviews").innerHTML=REVIEWS.map(reviewCard).join("");
 $("#homeGuides").innerHTML=GUIDES.map(g=>`<div class="step"><div class="num">🚲</div><h3>${esc(g.name)}</h3><p>${esc(g.role)}</p><p><b style="color:var(--ink)">${esc(g.rides)}</b> · ⭐ ${g.rating}</p></div>`).join("");
 $("#homeStations").innerHTML=STATIONS.map(s=>`<div class="step"><div class="num">📍</div><h3>${esc(s.name)}</h3><p>${esc(s.area)}</p><p>🕐 ${esc(s.hours)} · 🚲 ${s.bikes} bikes</p><div class="tags" style="margin-top:10px">${s.fac.map(f=>`<span class="tag">${esc(f)}</span>`).join("")}</div></div>`).join("");
 bindFavs();bindCompare();bindTourButtons();
 /* size finder */
 const h=$("#heightRange"),out=$("#sizeResult");
 function size(){const cm=+h.value;$("#heightVal").textContent=cm+" cm ("+Math.floor(cm/30.48)+"'"+Math.round((cm/2.54)%12)+"\")";
  let frame,wheel,rec;
  if(cm<110){frame="12 inch balance";wheel="Balance bike";rec="Balance Starter"}
  else if(cm<125){frame="16 inch";wheel="Kids 16\"";rec="Junior 16\""}
  else if(cm<145){frame="20 inch";wheel="Kids 20\"";rec="Junior 20\""}
  else if(cm<160){frame="XS / S (15\")";wheel="26\" / 700c small";rec="Classic Step-Through (S)"}
  else if(cm<172){frame="S / M (17\")";wheel="700c";rec="City Cruiser (M)"}
  else if(cm<183){frame="M / L (19\")";wheel="700c / 29\"";rec="Trail Hybrid (L)"}
  else{frame="L / XL (21\")";wheel="700c / 29\"";rec="Metro Commuter (XL)"}
  out.innerHTML=`<b>Your frame size: ${frame}</b><br><span style="color:var(--muted)">Wheel: ${wheel} · We would hand you the <b style="color:var(--ink)">PedalCity ${rec}</b>. Saddle height starts around ${Math.round(cm*0.46)} cm — we fine-tune it free at the station.</span>`}
 h.addEventListener("input",size);size();
}

/* ---------- bikes list ---------- */
function initBikes(){
 const cats=["All","City","Electric","Road","Hybrid","Mountain","Folding","Kids"];
 let cat="All";
 $("#catChips").innerHTML=cats.map(c=>`<button class="chip ${c==="All"?"on":""}" data-cat="${c}" type="button">${c==="All"?"All bikes":c}</button>`).join("");
 function render(){
  const q=$("#searchInput").value.trim().toLowerCase(),max=+$("#maxPrice").value,sort=$("#sortSel").value,onlyFav=$("#favOnly").checked;
  let list=BIKES.filter(b=>(cat==="All"||b.cat===cat)&&b.day<=max&&(!onlyFav||favs().includes(b.id))&&(!q||(b.name+" "+b.cat+" "+b.desc+" "+b.features.join(" ")).toLowerCase().includes(q)));
  if(sort==="price-low")list.sort((a,b)=>a.day-b.day);else if(sort==="price-high")list.sort((a,b)=>b.day-a.day);
  else if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);else if(sort==="popular")list.sort((a,b)=>b.rides-a.rides);
  else if(sort==="hour")list.sort((a,b)=>a.hour-b.hour);
  $("#bikeGrid").innerHTML=list.length?list.map(bikeCard).join(""):`<div class="empty" style="grid-column:1/-1"><h3>No bikes match that search</h3><p>Try a different category or raise the day-price limit.</p></div>`;
  $("#resultCount").textContent=list.length+" of "+BIKES.length+" bikes";
  bindFavs($("#bikeGrid"));bindCompare();
 }
 $$("#catChips .chip").forEach(ch=>ch.addEventListener("click",()=>{cat=ch.dataset.cat;$$("#catChips .chip").forEach(x=>x.classList.toggle("on",x===ch));render()}));
 ["searchInput","maxPrice","sortSel","favOnly"].forEach(id=>$("#"+id).addEventListener("input",()=>{$("#maxPriceVal").textContent=money(+$("#maxPrice").value);render()}));
 $("#maxPriceVal").textContent=money(+$("#maxPrice").value);
 render();
}

/* ---------- bike detail ---------- */
function initBike(){
 const id=new URLSearchParams(location.search).get("id")||"city-cruiser";const b=bike(id);
 document.title=b.name+" — PedalCity Dhaka";
 $("#bikeImg").src=b.img;$("#bikeImg").alt=b.name;
 $("#bikeCat").textContent=b.cat;$("#bikeName").textContent=b.name;
 $("#bikeMeta").innerHTML=`<span>⭐ ${b.rating} (${b.rides.toLocaleString()} rides)</span><span>⚙️ ${esc(b.gears)}</span><span>⚖️ ${esc(b.weight)}</span>${b.range?`<span>🔋 ${esc(b.range)}</span>`:""}<span>✅ ${b.stock} available today across 6 stations</span>`;
 $("#bikeDesc").textContent=b.desc;
 $("#bikeFeatures").innerHTML=b.features.map(f=>`<li><span class="tick">✓</span><span>${esc(f)}</span></li>`).join("");
 $("#priceRows").innerHTML=[["1 hour",b.hour],["2 hours (package)",rentalPrice(b,"2h",1).unit],["Half day · 4 hours",b.half],["Full day",b.day],["3 days · 15% off",rentalPrice(b,"3day",1).unit],["Full week",b.week],["Refundable deposit",b.deposit]].map(r=>`<tr><td>${r[0]}</td><td>${money(r[1])}</td></tr>`).join("");
 $("#sizeRows").innerHTML=b.sizes.map(s=>`<tr><td>Frame ${esc(s)}</td><td style="text-align:left;font-weight:500">${s==="S"?"Rider height 150–165 cm":s==="M"?"Rider height 160–178 cm":s==="L"?"Rider height 172–188 cm":s==="XL"?"Rider height 183–198 cm":"Sized at the station"}</td></tr>`).join("");
 const dur=$("#dDuration"),qty=$("#dQty"),sizeSel=$("#dSize"),stSel=$("#dStation");
 sizeSel.innerHTML=b.sizes.map(s=>`<option>${esc(s)}</option>`).join("");
 stSel.innerHTML=STATIONS.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("");
 function quote(){const p=rentalPrice(b,dur.value,+qty.value);$("#dPrice").textContent=money(p.total);$("#dMeta").textContent=`${qty.value} bike(s) · ${p.label} · deposit ${money(b.deposit*+qty.value)}`}
 [dur,qty].forEach(el=>el.addEventListener("change",quote));quote();
 $("#dBook").addEventListener("click",()=>{location.href=`booking.html?bike=${b.id}&duration=${dur.value}&qty=${qty.value}&station=${stSel.value}&size=${encodeURIComponent(sizeSel.value)}`});
 const favBtn=$("#dFav");const sync=()=>{const on=favs().includes(b.id);favBtn.textContent=on?"♥ Saved to favourites":"♡ Save to favourites"};sync();
 favBtn.addEventListener("click",()=>{toggleFav(b.id);sync();toast(favs().includes(b.id)?"Saved to your favourites ♥":"Removed from favourites")});
 $("#related").innerHTML=BIKES.filter(x=>x.id!==b.id&&(x.cat===b.cat||x.rating>=4.9)).slice(0,3).map(bikeCard).join("");
 bindFavs();bindCompare();
}

/* ---------- tours ---------- */
function initTours(){
 const levels=["All","Easy","Moderate","Challenging"];let level="All";
 $("#levelChips").innerHTML=levels.map(l=>`<button class="chip ${l==="All"?"on":""}" data-level="${l}" type="button">${l==="All"?"All levels":l}</button>`).join("");
 function render(){
  const q=$("#tourSearch").value.trim().toLowerCase(),sort=$("#tourSort").value;
  let list=TOURS.filter(t=>(level==="All"||t.level===level)&&(!q||(t.name+" "+t.desc+" "+t.stops.join(" ")).toLowerCase().includes(q)));
  if(sort==="price-low")list.sort((a,b)=>a.price-b.price);else if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
  else if(sort==="distance")list.sort((a,b)=>b.km-a.km);else if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
  $("#tourGrid").innerHTML=list.length?list.map(tourCard).join(""):`<div class="empty" style="grid-column:1/-1"><h3>No tours match</h3><p>Try another level or search word.</p></div>`;
  $("#tourCount").textContent=list.length+" guided tours";
  bindTourButtons($("#tourGrid"));
 }
 $$("#levelChips .chip").forEach(ch=>ch.addEventListener("click",()=>{level=ch.dataset.level;$$("#levelChips .chip").forEach(x=>x.classList.toggle("on",x===ch));render()}));
 ["tourSearch","tourSort"].forEach(id=>$("#"+id).addEventListener("input",render));
 render();
 /* ride planner */
 const pace=$("#paceSel"),mins=$("#minsRange");
 function plan(){const speed=+pace.value,m=+mins.value,km=speed*m/60;$("#minsVal").textContent=m+" minutes";
  $("#planResult").innerHTML=`<b>About ${km.toFixed(1)} km</b> at ${speed} km/h · roughly <b>${Math.round(km*28)} kcal</b> burned · CO₂ saved vs a car: <b>${(km*0.21).toFixed(1)} kg</b><br><span style="color:var(--muted)">${km<6?"Perfect for a Dhanmondi Lake loop.":km<12?"Try the Hatirjheel Sunrise Loop or Gulshan–Banani Night Ride.":km<22?"The Buriganga Riverside ride fits you well.":"You are ready for the Purbachal 300 Feet Road Adventure."}</span>`}
 pace.addEventListener("change",plan);mins.addEventListener("input",plan);plan();
}

/* ---------- stations ---------- */
function initStations(){
 $("#stationGrid").innerHTML=STATIONS.map(s=>`<article class="card"><div class="card-body"><span class="badge" style="position:static;align-self:flex-start">📍 ${esc(s.name.split(" ")[0])}</span><h3>${esc(s.name)}</h3><div class="meta"><span>🏠 ${esc(s.area)}</span><span>🕐 ${esc(s.hours)}</span><span>🚲 ${s.bikes} bikes at this station</span></div><div class="tags">${s.fac.map(f=>`<span class="tag">${esc(f)}</span>`).join("")}</div><div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:auto"><a class="btn small lime" href="booking.html?station=${s.id}">Book from here</a><a class="btn small ghost" href="contact.html">Directions & contact</a></div></div></article>`).join("");
}

/* ---------- booking ---------- */
function initBooking(){
 const q=new URLSearchParams(location.search);
 let mode=q.get("tour")?"tour":"rental",step=1,promo=null;
 const state={bike:q.get("bike")||"city-cruiser",tour:q.get("tour")||"old-dhaka",duration:q.get("duration")||"day",qty:+(q.get("qty")||1),station:q.get("station")||"dhanmondi",size:q.get("size")||"",date:q.get("date")||new Date().toISOString().slice(0,10),time:"08:00",extras:[],pay:"bkash"};
 const u=currentUser();
 function totals(){
  let base,label,deposit=0;
  if(mode==="rental"){const b=bike(state.bike),p=rentalPrice(b,state.duration,state.qty);base=p.total;deposit=b.deposit*state.qty;label=`${state.qty} × ${b.name} · ${p.label}`}
  else{const t=tour(state.tour);base=t.price*state.qty;label=`${state.qty} rider(s) · ${t.name}`}
  const extrasTotal=state.extras.reduce((s,id)=>s+(EXTRAS.find(e=>e.id===id)||{price:0}).price,0);
  const subtotal=base+extrasTotal;
  const discount=promo?Math.round(subtotal*PROMOS[promo]/100):0;
  return {base,extrasTotal,subtotal,discount,total:subtotal-discount,deposit,label,points:Math.floor((subtotal-discount)/50)};
 }
 function renderSummary(){
  const t=totals();
  $("#summary").innerHTML=`<h3 style="margin-bottom:12px">Booking summary</h3>
  <div class="summary-row"><span>${esc(t.label)}</span><b>${money(t.base)}</b></div>
  ${state.extras.map(id=>{const e=EXTRAS.find(x=>x.id===id);return `<div class="summary-row"><span>${esc(e.name)}</span><span>${e.price?money(e.price):"Free"}</span></div>`}).join("")}
  ${t.discount?`<div class="summary-row"><span>Promo ${promo} (−${PROMOS[promo]}%)</span><span>−${money(t.discount)}</span></div>`:""}
  <div class="summary-row total"><span>Total to pay</span><span>${money(t.total)}</span></div>
  ${t.deposit?`<div class="summary-row"><span>Refundable deposit at pickup</span><span>${money(t.deposit)}</span></div>`:""}
  <div class="summary-row"><span>📍 ${mode==="rental"?esc(station(state.station).name):esc(station(tour(state.tour).station).name)}</span><span>${esc(state.date)} · ${esc(state.time)}</span></div>
  <div class="summary-row"><span>⭐ PedalPoints you earn</span><span>+${t.points} pts</span></div>
  <p style="color:var(--muted);font-size:.85rem;margin-top:12px">Free cancellation up to 3 hours before start. Helmet, lock and lights always included.</p>`;
 }
 function renderStep(){
  $$(".progress div").forEach((d,i)=>d.classList.toggle("on",i<step));
  $("#stepTitle").textContent=["What are you booking?","Extras for your ride","Your details & payment"][step-1];
  const body=$("#stepBody");
  if(step===1){
   body.innerHTML=`<div class="tabs"><button type="button" id="tabRental" class="${mode==="rental"?"on":""}">🚲 Rent a bike</button><button type="button" id="tabTour" class="${mode==="tour"?"on":""}">🗺️ Join a guided tour</button></div>
   ${mode==="rental"?`
   <div class="field"><label for="fBike">Choose your bike</label><select id="fBike">${BIKES.map(b=>`<option value="${b.id}" ${b.id===state.bike?"selected":""}>${esc(b.name)} (${b.cat}) — ${money(b.hour)}/hr · ${money(b.day)}/day</option>`).join("")}</select></div>
   <div class="grid3">
    <div class="field"><label for="fDuration">Duration</label><select id="fDuration">${[["1h","1 hour"],["2h","2 hours"],["half","Half day (4h)"],["day","Full day"],["3day","3 days · 15% off"],["week","Full week"]].map(d=>`<option value="${d[0]}" ${d[0]===state.duration?"selected":""}>${d[1]}</option>`).join("")}</select></div>
    <div class="field"><label for="fQty">How many bikes?</label><select id="fQty">${[1,2,3,4,5,6,8,10].map(n=>`<option ${n===state.qty?"selected":""}>${n}</option>`).join("")}</select></div>
    <div class="field"><label for="fSize">Frame size</label><select id="fSize">${bike(state.bike).sizes.map(s=>`<option ${s===state.size?"selected":""}>${esc(s)}</option>`).join("")}</select></div>
   </div>
   <div class="field"><label for="fStation">Pickup station</label><select id="fStation">${STATIONS.map(s=>`<option value="${s.id}" ${s.id===state.station?"selected":""}>${esc(s.name)} — ${esc(s.area)}</option>`).join("")}</select></div>`
   :`
   <div class="field"><label for="fTour">Choose your tour</label><select id="fTour">${TOURS.map(t=>`<option value="${t.id}" ${t.id===state.tour?"selected":""}>${esc(t.name)} — ${t.km} km · ${money(t.price)}/rider</option>`).join("")}</select></div>
   <div class="grid2">
    <div class="field"><label for="fQty">Riders</label><select id="fQty">${[1,2,3,4,5,6,8,10,12].map(n=>`<option ${n===state.qty?"selected":""}>${n}</option>`).join("")}</select></div>
    <div class="field"><label>Meeting point</label><input value="${esc(station(tour(state.tour).station).name)}" disabled></div>
   </div>
   <p style="color:var(--muted);font-size:.92rem">🕐 Departures: ${esc(tour(state.tour).time)} · ${tour(state.tour).seats} seats per ride · bike, helmet, water & guide included.</p>`}
   <div class="grid2" style="margin-top:6px">
    <div class="field"><label for="fDate">Date</label><input type="date" id="fDate" value="${state.date}" min="${new Date().toISOString().slice(0,10)}"></div>
    <div class="field"><label for="fTime">Start time</label><input type="time" id="fTime" value="${state.time}"></div>
   </div>`;
   $("#tabRental").addEventListener("click",()=>{mode="rental";renderStep();renderSummary()});
   $("#tabTour").addEventListener("click",()=>{mode="tour";renderStep();renderSummary()});
   const bind=(id,key,cast)=>{const el=$(id);if(el)el.addEventListener("change",()=>{state[key]=cast?cast(el.value):el.value;if(key==="bike"){state.size=bike(state.bike).sizes[0];renderStep()}if(key==="tour")renderStep();renderSummary()})};
   bind("#fBike","bike");bind("#fTour","tour");bind("#fDuration","duration");bind("#fQty","qty",v=>+v);bind("#fSize","size");bind("#fStation","station");bind("#fDate","date");bind("#fTime","time");
  }else if(step===2){
   body.innerHTML=EXTRAS.map(e=>`<label class="extra-row"><span><b>${esc(e.name)}</b> — ${e.price?money(e.price):"<span style='color:var(--forest2);font-weight:800'>Free</span>"}<small>${esc(e.desc)}</small></span><input type="checkbox" data-extra="${e.id}" ${state.extras.includes(e.id)?"checked":""}></label>`).join("");
   $$("[data-extra]").forEach(cb=>cb.addEventListener("change",()=>{state.extras=cb.checked?[...state.extras,cb.dataset.extra]:state.extras.filter(x=>x!==cb.dataset.extra);renderSummary()}));
  }else{
   body.innerHTML=`
   <div class="grid2">
    <div class="field"><label for="fName">Full name *</label><input id="fName" value="${u?esc(u.name):""}" placeholder="e.g. Rahim Uddin" autocomplete="name"></div>
    <div class="field"><label for="fPhone">Mobile number *</label><input id="fPhone" value="${u?esc(u.phone||""):""}" placeholder="01XXXXXXXXX" autocomplete="tel"></div>
   </div>
   <div class="field"><label for="fEmail">Email *</label><input type="email" id="fEmail" value="${u?esc(u.email):""}" placeholder="you@example.com" autocomplete="email"></div>
   <div class="field"><label for="fNotes">Notes for the station (optional)</label><textarea id="fNotes" rows="2" placeholder="Saddle height, child seat age, delivery address…"></textarea></div>
   <div class="grid2">
    <div class="field"><label for="fPromo">Promo code</label><input id="fPromo" placeholder="PEDAL10" value="${promo||""}"></div>
    <div class="field"><label>&nbsp;</label><button class="btn ghost" id="applyPromo" type="button" style="width:100%">Apply promo</button></div>
   </div>
   <p style="color:var(--muted);font-size:.87rem;margin-bottom:14px">Try <b>PEDAL10</b> (10% off), <b>WEEKEND15</b>, <b>FAMILY20</b> or <b>STUDENT25</b> with student ID.</p>
   <div class="field"><label>Pay with</label><div class="tabs" id="payTabs">${[["bkash","bKash"],["nagad","Nagad"],["card","Card"],["cash","Cash at station"]].map(p=>`<button type="button" data-pay="${p[0]}" class="${state.pay===p[0]?"on":""}">${p[1]}</button>`).join("")}</div></div>
   <div id="payFields"></div>`;
   const payFields=()=>{const pf=$("#payFields");
    if(state.pay==="bkash"||state.pay==="nagad")pf.innerHTML=`<div class="field"><label for="payNumber">${state.pay==="bkash"?"bKash":"Nagad"} number *</label><input id="payNumber" placeholder="01XXXXXXXXX" inputmode="numeric"></div>`;
    else if(state.pay==="card")pf.innerHTML=`<div class="grid2"><div class="field"><label for="payNumber">Card number *</label><input id="payNumber" placeholder="4242 4242 4242 4242" inputmode="numeric"></div><div class="field"><label for="payExp">Expiry *</label><input id="payExp" placeholder="MM/YY"></div></div>`;
    else pf.innerHTML=`<p style="color:var(--muted)">Pay at the station when you pick up. Please arrive 10 minutes early with your photo ID.</p>`};
   payFields();
   $$("#payTabs button").forEach(b=>b.addEventListener("click",()=>{state.pay=b.dataset.pay;$$("#payTabs button").forEach(x=>x.classList.toggle("on",x===b));payFields()}));
   $("#applyPromo").addEventListener("click",()=>{const code=$("#fPromo").value.trim().toUpperCase();if(PROMOS[code]){promo=code;toast("Promo applied: "+PROMOS[code]+"% off 🎉")}else{promo=null;toast("That promo code is not valid",true)}renderSummary()});
  }
  $("#backBtn").style.visibility=step===1?"hidden":"visible";
  $("#nextBtn").textContent=step===3?"Confirm booking ✓":"Continue →";
 }
 $("#backBtn").addEventListener("click",()=>{if(step>1){step--;renderStep()}});
 $("#nextBtn").addEventListener("click",()=>{
  if(step<3){step++;renderStep();window.scrollTo({top:0,behavior:"smooth"});return}
  const name=$("#fName").value.trim(),phone=$("#fPhone").value.trim(),email=$("#fEmail").value.trim();
  if(name.length<3){toast("Please enter your full name",true);return}
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){toast("Please enter a valid Bangladeshi mobile number (01XXXXXXXXX)",true);return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Please enter a valid email address",true);return}
  if(state.pay!=="cash"){const pn=$("#payNumber");if(!pn||pn.value.replace(/\D/g,"").length<10){toast("Please enter your payment number",true);return}}
  const t=totals();
  const ref="PC-"+Math.random().toString(36).slice(2,8).toUpperCase();
  const booking={ref,mode,label:t.label,total:t.total,deposit:t.deposit,date:state.date,time:state.time,station:mode==="rental"?station(state.station).name:station(tour(state.tour).station).name,name,phone,email,pay:state.pay,extras:state.extras,status:"confirmed",points:t.points,created:new Date().toISOString()};
  const list=store.get("bookings",[]);list.unshift(booking);store.set("bookings",list);
  store.set("points",points()+t.points);
  openModal(`<div style="text-align:center"><div style="font-size:3.2rem">🚲</div><h2>Booking confirmed!</h2>
  <p style="color:var(--muted);margin:10px 0">Reference <b style="color:var(--ink);font-size:1.15rem">${ref}</b><br>${esc(t.label)}<br>📍 ${esc(booking.station)} · ${esc(state.date)} at ${esc(state.time)}</p>
  <div class="summary-row"><span>Total ${state.pay==="cash"?"to pay at station":"paid via "+state.pay}</span><b>${money(t.total)}</b></div>
  ${t.deposit?`<div class="summary-row"><span>Refundable deposit at pickup</span><span>${money(t.deposit)}</span></div>`:""}
  <div class="summary-row"><span>PedalPoints earned</span><span>+${t.points} pts</span></div>
  <p style="color:var(--muted);font-size:.9rem;margin:16px 0">A confirmation has been sent to ${esc(email)}. Bring your photo ID and arrive 10 minutes early — your bike will be sized and ready.</p>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn lime" href="dashboard.html">View my bookings</a><a class="btn ghost" href="tours.html">Browse tours</a></div></div>`);
  toast("Booking "+ref+" confirmed 🚲");
 });
 renderStep();renderSummary();
}

/* ---------- auth ---------- */
function initSignup(){
 $("#signupForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#sName").value.trim(),email=$("#sEmail").value.trim().toLowerCase(),phone=$("#sPhone").value.trim(),pw=$("#sPw").value,pw2=$("#sPw2").value;
  if(name.length<3){toast("Please enter your full name",true);return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Please enter a valid email address",true);return}
  if(phone&&!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){toast("Please enter a valid mobile number",true);return}
  if(pw.length<6){toast("Password must be at least 6 characters",true);return}
  if(pw!==pw2){toast("Passwords do not match",true);return}
  const all=users();if(all[email]){toast("An account with this email already exists — please log in",true);return}
  const salt=Math.random().toString(36).slice(2,10);
  all[email]={name,email,phone,salt,hash:hashPw(pw,salt),joined:new Date().toISOString()};
  store.set("users",all);store.set("session",{name,email,phone});
  toast("Welcome to PedalCity, "+name.split(" ")[0]+"! 🎉");setTimeout(()=>location.href="dashboard.html",700)});
}
function initLogin(){
 $("#loginForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#lEmail").value.trim().toLowerCase(),pw=$("#lPw").value;
  const rec=users()[email];
  if(!rec||rec.hash!==hashPw(pw,rec.salt)){toast("Email or password is incorrect",true);return}
  store.set("session",{name:rec.name,email:rec.email,phone:rec.phone});
  toast("Welcome back, "+rec.name.split(" ")[0]+"! 🚲");setTimeout(()=>location.href="dashboard.html",700)});
}
function initForgot(){
 $("#forgotForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#fgEmail").value.trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Please enter a valid email address",true);return}
  const rec=users()[email];
  if(!rec){toast("No PedalCity account found for that email",true);return}
  const code=String(Math.floor(100000+Math.random()*900000));
  store.set("reset",{email,code});
  $("#resetBox").style.display="block";
  $("#resetHint").textContent="We sent a 6-digit reset code to "+email+". (For this local account, your code is shown here: "+code+")";
  toast("Reset code sent to "+email)});
 $("#resetForm").addEventListener("submit",e=>{e.preventDefault();
  const saved=store.get("reset",null),code=$("#rsCode").value.trim(),pw=$("#rsPw").value;
  if(!saved||code!==saved.code){toast("That reset code is incorrect",true);return}
  if(pw.length<6){toast("New password must be at least 6 characters",true);return}
  const all=users(),rec=all[saved.email];rec.salt=Math.random().toString(36).slice(2,10);rec.hash=hashPw(pw,rec.salt);
  store.set("users",all);store.set("reset",null);
  toast("Password updated — please log in");setTimeout(()=>location.href="login.html",800)});
}

/* ---------- dashboard ---------- */
function initDashboard(){
 const u=currentUser();
 if(!u){$("#dashGuest").style.display="block";$("#dashMain").style.display="none";return}
 const bookings=store.get("bookings",[]),pts=points();
 const tier=pts>=1000?"Gold Rider":pts>=400?"Silver Rider":pts>=100?"Bronze Rider":"New Rider";
 const spent=bookings.filter(b=>b.status==="confirmed").reduce((s,b)=>s+b.total,0);
 $("#dashName").textContent=u.name;$("#dashEmail").textContent=u.email;
 $("#dashStats").innerHTML=`
  <div class="stat-card"><b>${bookings.filter(b=>b.status==="confirmed").length}</b><span>Active bookings</span></div>
  <div class="stat-card"><b>${pts.toLocaleString()} pts</b><span>PedalPoints balance</span></div>
  <div class="stat-card"><b>${tier}</b><span>${pts>=1000?"Top tier — 20% member pricing unlocked":(1000-pts)+" pts to Gold Rider"}</span></div>
  <div class="stat-card"><b>${money(spent)}</b><span>Total spent on rides</span></div>`;
 function renderBookings(){
  const list=store.get("bookings",[]);
  $("#bookingList").innerHTML=list.length?list.map((b,i)=>`<div class="booking-row"><div><b>${esc(b.label)}</b> <span class="pill ${b.status==="confirmed"?"ok":"cancel"}">${esc(b.status)}</span><div class="meta"><span>🎫 ${esc(b.ref)}</span><span>📍 ${esc(b.station)}</span><span>🗓️ ${esc(b.date)} · ${esc(b.time)}</span><span>💳 ${esc(b.pay)}</span></div></div><div style="text-align:right"><b style="font-size:1.15rem">${money(b.total)}</b>${b.deposit?`<div class="meta">+ ${money(b.deposit)} refundable deposit</div>`:""}<div style="display:flex;gap:8px;margin-top:9px;justify-content:flex-end">${b.status==="confirmed"?`<button class="btn small ghost" data-cancel="${i}" type="button">Cancel booking</button>`:""}<a class="btn small lime" href="booking.html">Book again</a></div></div></div>`).join("")
  :`<div class="empty"><h3>No bookings yet</h3><p>Your rentals and tours will appear here.</p><br><a class="btn lime" href="bikes.html">Browse bikes</a></div>`;
  $$("[data-cancel]").forEach(btn=>btn.addEventListener("click",()=>{const list=store.get("bookings",[]);list[+btn.dataset.cancel].status="cancelled";store.set("bookings",list);toast("Booking cancelled — refund issued to your payment method");renderBookings()}));
 }
 renderBookings();
 const favList=favs().map(bike);
 $("#favGrid").innerHTML=favList.length?favList.map(bikeCard).join(""):`<div class="empty" style="grid-column:1/-1"><h3>No favourite bikes yet</h3><p>Tap the heart on any bike to save it here.</p></div>`;
 bindFavs($("#favGrid"));bindCompare();
 $("#profileForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#pName").value.trim(),phone=$("#pPhone").value.trim();
  if(name.length<3){toast("Please enter your full name",true);return}
  const all=users();if(all[u.email]){all[u.email].name=name;all[u.email].phone=phone;store.set("users",all)}
  store.set("session",{name,email:u.email,phone});toast("Profile updated ✓");setTimeout(()=>location.reload(),700)});
 $("#pName").value=u.name;$("#pPhone").value=u.phone||"";
}

/* ---------- misc pages ---------- */
function initFaq(){
 $("#faqList").innerHTML=FAQS.map((f,i)=>`<div class="faq-item ${i===0?"open":""}"><button class="faq-q" type="button">${esc(f.q)}<span>▾</span></button><div class="faq-a">${esc(f.a)}</div></div>`).join("");
 $$(".faq-q").forEach(btn=>btn.addEventListener("click",()=>btn.parentElement.classList.toggle("open")));
}
function initContact(){
 $("#contactForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#cName").value.trim(),email=$("#cEmail").value.trim(),msg=$("#cMsg").value.trim();
  if(name.length<3){toast("Please enter your name",true);return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Please enter a valid email address",true);return}
  if(msg.length<10){toast("Please write a little more so we can help",true);return}
  const list=store.get("messages",[]);list.push({name,email,msg,topic:$("#cTopic").value,at:new Date().toISOString()});store.set("messages",list);
  e.target.reset();toast("Message sent — we reply within one working day 🚲")});
 $("#contactStations").innerHTML=STATIONS.map(s=>`<div class="summary-row"><span><b>${esc(s.name)}</b><br><span style="color:var(--muted)">${esc(s.area)}</span></span><span>${esc(s.hours)}</span></div>`).join("");
}
function initAbout(){
 $("#aboutGuides").innerHTML=GUIDES.map(g=>`<div class="step"><div class="num">🚲</div><h3>${esc(g.name)}</h3><p>${esc(g.role)}</p><p><b style="color:var(--ink)">${esc(g.rides)}</b> · ⭐ ${g.rating}</p></div>`).join("");
 $("#aboutReviews").innerHTML=REVIEWS.map(reviewCard).join("");
}

document.addEventListener("DOMContentLoaded",()=>{
 initChrome();
 const page=document.body.dataset.page;
 ({home:initHome,bikes:initBikes,bike:initBike,tours:initTours,stations:initStations,booking:initBooking,signup:initSignup,login:initLogin,forgot:initForgot,dashboard:initDashboard,faq:initFaq,contact:initContact,about:initAbout}[page]||(()=>{}))();
});
