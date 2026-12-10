const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const PORT = Number(process.env.PORT || 5000);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
fs.mkdirSync(DATA_DIR, { recursive: true });

const seed = {
  users: [
    { id:'u_admin', name:'Platform Admin', email:'admin@tripsphere.demo', passwordHash:hash('Admin@123'), role:'admin' },
    { id:'u_manager', name:'Hotel Manager', email:'manager@tripsphere.demo', passwordHash:hash('Manager@123'), role:'manager' },
    { id:'u_traveler', name:'Demo Traveler', email:'traveler@tripsphere.demo', passwordHash:hash('Traveler@123'), role:'traveler' },
    { id:'u_support', name:'Booking Support', email:'support@tripsphere.demo', passwordHash:hash('Support@123'), role:'support' }
  ],
  properties: [
    {id:'p1',name:'The Royal Orchid',city:'Jaipur',country:'India',description:'A heritage-inspired retreat with a rooftop pool, warm hospitality and easy access to the Pink City.',rating:4.8,price:4200,amenities:['Wi-Fi','Pool','Breakfast','Parking'],image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200',rooms:[{id:'r1',name:'Deluxe King Room',capacity:2,price:4200,total:8,available:8},{id:'r2',name:'Royal Suite',capacity:3,price:7800,total:3,available:3}]},
    {id:'p2',name:'Lakeview Retreat',city:'Udaipur',country:'India',description:'Wake up to serene lake views, curated local experiences and relaxed luxury.',rating:4.9,price:5600,amenities:['Lake view','Wi-Fi','Restaurant','Spa'],image:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200',rooms:[{id:'r3',name:'Lake View Room',capacity:2,price:5600,total:6,available:6},{id:'r4',name:'Premium Suite',capacity:4,price:9200,total:2,available:2}]},
    {id:'p3',name:'Himalayan Haven',city:'Manali',country:'India',description:'A peaceful mountain escape with pine forests, fresh air and thoughtful comforts.',rating:4.7,price:3900,amenities:['Mountain view','Fireplace','Wi-Fi','Breakfast'],image:'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200',rooms:[{id:'r5',name:'Mountain Cottage',capacity:2,price:3900,total:7,available:7},{id:'r6',name:'Family Chalet',capacity:5,price:6900,total:3,available:3}]},
    {id:'p4',name:'Coastal Pearl Resort',city:'Goa',country:'India',description:'Beachside relaxation, tropical gardens and sunset dining on the Arabian Sea.',rating:4.6,price:4800,amenities:['Beach access','Pool','Restaurant','Wi-Fi'],image:'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1200',rooms:[{id:'r7',name:'Garden Room',capacity:2,price:4800,total:10,available:10},{id:'r8',name:'Ocean Suite',capacity:3,price:8500,total:4,available:4}]},
    {id:'p5',name:'Urban Nest Residency',city:'Indore',country:'India',description:'A modern city stay close to business districts, cafes and local food favourites.',rating:4.5,price:2600,amenities:['Wi-Fi','Breakfast','Workspace','Parking'],image:'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200',rooms:[{id:'r9',name:'Comfort Room',capacity:2,price:2600,total:12,available:12},{id:'r10',name:'Business Studio',capacity:2,price:3500,total:5,available:5}]},
    {id:'p6',name:'The Grand Metropolitan',city:'Mumbai',country:'India',description:'An elegant urban hotel with polished service and convenient city connections.',rating:4.7,price:6200,amenities:['Wi-Fi','Gym','Restaurant','Airport transfer'],image:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200',rooms:[{id:'r11',name:'City View Room',capacity:2,price:6200,total:9,available:9},{id:'r12',name:'Executive Suite',capacity:3,price:10500,total:3,available:3}]}
  ],
  bookings: [], payments: [], notifications: []
};
function hash(value){ return crypto.scryptSync(String(value), 'tripsphere-demo-salt', 64).toString('hex'); }
function load(){ if(!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed,null,2)); return JSON.parse(fs.readFileSync(DB_FILE,'utf8')); }
let db = load();
function save(){ fs.writeFileSync(DB_FILE, JSON.stringify(db,null,2)); }
const sessions = new Map();
const json = (res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS'});res.end(JSON.stringify(data));};
function readBody(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>1e6) reject(new Error('Request too large'));});req.on('end',()=>{try{resolve(s?JSON.parse(s):{});}catch{reject(new Error('Invalid JSON body'));}});});}
function auth(req){const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');return sessions.get(token)||null;}
function requireUser(req,res,roles=[]){const u=auth(req);if(!u){json(res,401,{error:'Please sign in to continue'});return null;}if(roles.length&&!roles.includes(u.role)){json(res,403,{error:'You do not have permission for this action'});return null;}return u;}
function nights(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);}
function validDates(checkIn,checkOut){return /^\d{4}-\d{2}-\d{2}$/.test(checkIn||'')&&/^\d{4}-\d{2}-\d{2}$/.test(checkOut||'')&&nights(checkIn,checkOut)>0&&Date.parse(checkIn+'T00:00:00Z')>=Date.parse(new Date().toISOString().slice(0,10)+'T00:00:00Z');}
function overlaps(a,b,c,d){return a<d&&c<b;}
function available(property,room,from,to){const r=property.rooms.find(x=>x.id===room);if(!r)return 0;const used=db.bookings.filter(x=>x.roomId===room&&['confirmed','pending_payment'].includes(x.status)&&overlaps(from,to,x.checkIn,x.checkOut)).length;return Math.max(0,r.total-used);}
function notify(userId,message){db.notifications.unshift({id:crypto.randomUUID(),userId,message,createdAt:new Date().toISOString(),read:false});}

const server=http.createServer(async(req,res)=>{
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
 const url=new URL(req.url,`http://${req.headers.host||'localhost'}`), p=url.pathname;
 if(p.startsWith('/api/')){
  try{
   if(p==='/api/health'&&req.method==='GET') return json(res,200,{status:'ok',service:'tripsphere-api',timestamp:new Date().toISOString()});
   if(p==='/api/auth/register'&&req.method==='POST'){
    const b=await readBody(req);if(!b.name||!/^\S+@\S+\.\S+$/.test(b.email||'')||(b.password||'').length<8)return json(res,400,{error:'Enter a name, valid email and password of at least 8 characters'});
    if(db.users.some(u=>u.email.toLowerCase()===b.email.toLowerCase()))return json(res,409,{error:'An account with this email already exists'});
    const user={id:crypto.randomUUID(),name:String(b.name).slice(0,80),email:b.email.toLowerCase(),passwordHash:hash(b.password),role:'traveler'};db.users.push(user);save();const token=crypto.randomUUID();sessions.set(token,{id:user.id,name:user.name,email:user.email,role:user.role});return json(res,201,{token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
   }
   if(p==='/api/auth/login'&&req.method==='POST'){
    const b=await readBody(req),u=db.users.find(x=>x.email.toLowerCase()===(b.email||'').toLowerCase()&&x.passwordHash===hash(b.password||''));if(!u)return json(res,401,{error:'Invalid email or password'});const token=crypto.randomUUID();sessions.set(token,{id:u.id,name:u.name,email:u.email,role:u.role});return json(res,200,{token,user:{id:u.id,name:u.name,email:u.email,role:u.role}});
   }
   if(p==='/api/auth/me'&&req.method==='GET'){const u=requireUser(req,res);if(!u)return;return json(res,200,{user:u});}
   if(p==='/api/auth/logout'&&req.method==='POST'){const t=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');sessions.delete(t);return json(res,200,{message:'Signed out'});}
   if(p==='/api/properties'&&req.method==='GET'){
    const q=(url.searchParams.get('q')||'').toLowerCase(),city=(url.searchParams.get('city')||'').toLowerCase(),max=Number(url.searchParams.get('maxPrice')||0),minRating=Number(url.searchParams.get('rating')||0);
    const list=db.properties.filter(x=>(!q||`${x.name} ${x.city} ${x.description}`.toLowerCase().includes(q))&&(!city||x.city.toLowerCase().includes(city))&&(!max||x.price<=max)&&x.rating>=minRating).map(x=>({...x,rooms:x.rooms.map(r=>({...r,available:r.available}))}));return json(res,200,{properties:list,total:list.length});
   }
   let m=p.match(/^\/api\/properties\/([^/]+)$/);if(m&&req.method==='GET'){const x=db.properties.find(x=>x.id===m[1]);return x?json(res,200,{property:x}):json(res,404,{error:'Property not found'});}
   if(p==='/api/availability'&&req.method==='GET'){
    const {propertyId,roomId,checkIn,checkOut}=Object.fromEntries(url.searchParams);if(!validDates(checkIn,checkOut))return json(res,400,{error:'Choose valid future check-in and check-out dates'});const prop=db.properties.find(x=>x.id===propertyId);if(!prop)return json(res,404,{error:'Property not found'});return json(res,200,{available:available(prop,roomId,checkIn,checkOut)});
   }
   if(p==='/api/bookings'&&req.method==='POST'){
    const u=requireUser(req,res,['traveler']);if(!u)return;const b=await readBody(req),prop=db.properties.find(x=>x.id===b.propertyId),room=prop?.rooms.find(x=>x.id===b.roomId),count=Number(b.guests||1);
    if(!prop||!room)return json(res,404,{error:'Selected property or room was not found'});if(!validDates(b.checkIn,b.checkOut))return json(res,400,{error:'Choose valid future dates; check-out must be after check-in'});if(!Number.isInteger(count)||count<1||count>room.capacity)return json(res,400,{error:`This room accommodates up to ${room.capacity} guests`});if(available(prop,room.id,b.checkIn,b.checkOut)<1)return json(res,409,{error:'Sorry, this room is no longer available for those dates'});
    const n=nights(b.checkIn,b.checkOut),subtotal=room.price*n,tax=Math.round(subtotal*.12),booking={id:crypto.randomUUID(),reference:'TS'+Date.now().toString().slice(-8),userId:u.id,propertyId:prop.id,propertyName:prop.name,roomId:room.id,roomName:room.name,city:prop.city,checkIn:b.checkIn,checkOut:b.checkOut,nights:n,guests:count,guestName:String(b.guestName||u.name).slice(0,80),guestEmail:u.email,subtotal,tax,total:subtotal+tax,status:'pending_payment',paymentStatus:'unpaid',createdAt:new Date().toISOString()};db.bookings.unshift(booking);save();return json(res,201,{booking});
   }
   if(p==='/api/payments/sandbox'&&req.method==='POST'){
    const u=requireUser(req,res,['traveler']);if(!u)return;const b=await readBody(req),booking=db.bookings.find(x=>x.id===b.bookingId&&x.userId===u.id);if(!booking)return json(res,404,{error:'Booking not found'});if(booking.status!=='pending_payment')return json(res,409,{error:'This booking cannot be paid in its current state'});if(b.outcome==='fail'){booking.status='payment_failed';booking.paymentStatus='failed';db.payments.unshift({id:crypto.randomUUID(),bookingId:booking.id,amount:booking.total,status:'failed',provider:'TripSphere Sandbox',createdAt:new Date().toISOString()});save();return json(res,402,{error:'Sandbox payment declined. No booking was confirmed.'});}
    booking.status='confirmed';booking.paymentStatus='paid';const payment={id:crypto.randomUUID(),bookingId:booking.id,amount:booking.total,status:'success',provider:'TripSphere Sandbox',transactionId:'TXN'+Date.now(),createdAt:new Date().toISOString()};db.payments.unshift(payment);notify(u.id,`Your TripSphere booking ${booking.reference} is confirmed.`);save();return json(res,200,{booking,payment,message:'Payment successful. Your reservation is confirmed.'});
   }
   m=p.match(/^\/api\/bookings\/([^/]+)\/cancel$/);if(m&&req.method==='POST'){
    const u=requireUser(req,res);if(!u)return;const b=db.bookings.find(x=>x.id===m[1]&&(u.role==='admin'||x.userId===u.id));if(!b)return json(res,404,{error:'Booking not found'});if(!['confirmed','pending_payment'].includes(b.status))return json(res,409,{error:'This booking can no longer be cancelled'});b.status='cancelled';let refund=0;if(b.paymentStatus==='paid'){refund=Math.round(b.total*.9);b.paymentStatus='refund_pending';db.payments.unshift({id:crypto.randomUUID(),bookingId:b.id,amount:refund,status:'sandbox_refund_issued',provider:'TripSphere Sandbox',createdAt:new Date().toISOString()});b.paymentStatus='refunded';}notify(b.userId,`Booking ${b.reference} was cancelled${refund?`; sandbox refund ₹${refund} issued`:''}.`);save();return json(res,200,{booking:b,refund,message:'Booking cancelled successfully'});
   }
   if(p==='/api/bookings'&&req.method==='GET'){
    const u=requireUser(req,res);if(!u)return;const list=db.bookings.filter(x=>u.role==='admin'||x.userId===u.id);return json(res,200,{bookings:list});
   }
   if(p==='/api/manager/properties'&&req.method==='GET'){
    const u=requireUser(req,res,['manager','admin']);if(!u)return;return json(res,200,{properties:db.properties});
   }
   if(p==='/api/manager/rooms'&&req.method==='PATCH'){
    const u=requireUser(req,res,['manager','admin']);if(!u)return;const b=await readBody(req),prop=db.properties.find(x=>x.id===b.propertyId),room=prop?.rooms.find(x=>x.id===b.roomId);if(!room)return json(res,404,{error:'Room not found'});const total=Number(b.total);if(!Number.isInteger(total)||total<0||total>500)return json(res,400,{error:'Inventory must be a whole number from 0 to 500'});const active=db.bookings.filter(x=>x.roomId===room.id&&['confirmed','pending_payment'].includes(x.status)).length;if(total<active)return json(res,409,{error:'Inventory cannot be lower than existing active reservations'});room.total=total;room.available=total;save();return json(res,200,{room,message:'Room inventory updated'});
   }
   if(p==='/api/manager/bookings'&&req.method==='GET'){
    const u=requireUser(req,res,['manager','admin']);if(!u)return;return json(res,200,{bookings:db.bookings});
   }
   if(p==='/api/support/bookings'&&req.method==='GET'){
    const u=requireUser(req,res,['support','admin']);if(!u)return;return json(res,200,{bookings:db.bookings});
   }
   if(p==='/api/admin/summary'&&req.method==='GET'){
    const u=requireUser(req,res,['admin']);if(!u)return;return json(res,200,{users:db.users.length,properties:db.properties.length,bookings:db.bookings.length,revenue:db.payments.filter(x=>x.status==='success').reduce((s,x)=>s+x.amount,0),confirmed:db.bookings.filter(x=>x.status==='confirmed').length,cancelled:db.bookings.filter(x=>x.status==='cancelled').length});
   }
   if(p==='/api/notifications'&&req.method==='GET'){const u=requireUser(req,res);if(!u)return;return json(res,200,{notifications:db.notifications.filter(x=>x.userId===u.id)});}
   return json(res,404,{error:'API route not found'});
  }catch(e){return json(res,500,{error:'An unexpected server error occurred',detail:process.env.NODE_ENV==='development'?e.message:undefined});}
 }
 const webRoot=path.resolve(__dirname,'../frontend/public');const file=p==='/'?'index.html':decodeURIComponent(p.slice(1)), full=path.resolve(webRoot,file);if(!full.startsWith(webRoot+path.sep)&&full!==webRoot)return json(res,403,{error:'Forbidden'});fs.readFile(full,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}const ext=path.extname(full);res.writeHead(200,{'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'}[ext]||'application/octet-stream')});res.end(data);});
});
server.listen(PORT,()=>console.log(`TripSphere running at http://localhost:${PORT}`));
