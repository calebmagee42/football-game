// The four clubs of the PFL: who they are, how they like to play, and the 53 men on each roster.
// The sizes of the position groups, heights and weights follow real NFL rosters of 2026; every name is made up.
// One line a man: key, position, jersey number, name, height, weight, skin (1 to 4), level, then his own tweaks.
// The key says where he plays. Keys under 100 start (they are the numbers the engine has always used for each spot), 101 and up come off the bench in this order.
// The level moves every rating of the position's usual starter up or down; a tweak adds to one rating (ac+4) or sets it (ac=99). A star marks the club's generational player.
const Teams=(()=>{
const CLUBS=[
{name:'Embers',abbr:'EMB',kit:'home',hud:'#ff8a5a',dot:'#ff7a4a',dark:'#8a3020',lit:'#d9482b',look:'Air raid',
 about:'The best passer alive and receivers everywhere. They throw on any down and dare you to keep up. The defense bends.',
 say:['They will throw it forty times if you let them.','That defense gives up yards, so they play it safe and keep everything in front of them.'],
 style:{run:-.13,go:.35,huddle:.55,forms:{spread:38,trips:32,ace:20,iform:4,tight:6},plays:{verts:1.9,dagger:1.7,mesh:1.5,levels:1.4,draw:1.4},cover:{c4:1.45,c2:1.55,c3:.9,c1:.45},blitz:.55,fav:['verts','dagger','mesh','levels'],call:['c4','c2']},men:`
12 QB 12 Cole_Maddox 6'3 218 1 0 * ac=99 arm=96 qa=98 el+4 sta=88 tou=86
101 QB 7 Theo_Lindgren 6'2 212 3 -8
102 QB 16 Jaylen_Prewitt 6'1 208 2 -14 el+10
28 RB 24 Dante_Rollins 5'10 205 4 0 el+4 hn+8 pw-3
103 RB 33 Marcus_Tibbs 5'11 216 2 -7
104 RB 38 Eli_Sandoval 5'9 198 1 -10 hn+8
44 FB 45 Bo_Hendrix 6'0 242 3 -6
81 WR 11 Xavier_Cross 6'2 201 2 1 sp+.1
22 WR 3 Tyrell_Okoro 5'10 188 4 5 rt+5 el+6 pw-14
88 WR 84 Mason_Delgado 6'3 212 1 6 hn+4
105 WR 18 Kendrick_Vale 6'0 192 2 -4
106 WR 87 Andre_Whitlow 6'1 198 4 -7
107 WR 14 Kobe_Lasseter 5'9 181 2 -9 sp+.2
108 WR 19 Reid_Pennington 6'2 205 3 -11
85 TE 86 Gunnar_Falk 6'5 246 3 1 hn+8 rt+10 rb-8
87 TE 82 Isaiah_Mercer 6'4 250 2 -2
109 TE 48 Caleb_Thorne 6'4 255 1 -8
64 LT 76 Terrance_Boone 6'6 318 4 5 pb+4
71 LG 64 Wyatt_Cobb 6'4 312 3 1 pb+6 rb-1
55 C 58 Miles_Abernathy 6'3 302 2 3 pb+4
66 RG 67 Deshawn_Pike 6'4 320 4 1 pb+5 rb+1
72 RT 73 Lars_Hedstrom 6'6 316 3 4 pb+3
110 OT 78 Amari_Gaines 6'5 310 2 -6
111 OT 70 Brock_Tanner 6'6 322 3 -10
112 OG 62 Javier_Monte 6'3 314 1 -7
113 OC 61 Devin_Ashford 6'2 300 4 -9
90 DE 92 Quincy_Barlow 6'4 268 4 -1 fs+4
58 DE 55 Trey_Novak 6'3 252 3 -4
97 DT 98 Rashad_Cullen 6'2 312 2 -2
93 DT 91 Owen_Strickland 6'4 296 3 -2
114 DE 96 Malik_Fontaine 6'5 262 4 -8
115 DE 57 Jonah_Creed 6'3 250 1 -11
116 DT 94 Tavon_Briggs 6'3 305 4 -9
117 DT 99 Hector_Salas 6'1 318 1 -11
118 DT 93 Ellis_Rourke 6'4 300 3 -13
52 LB 52 Nate_Calloway 6'2 236 2 0 cv+4
54 LB 44 Shane_Bristow 6'1 230 3 -2
50 LB 56 Darius_Wynn 6'2 240 4 -3
119 LB 51 Pete_Lombard 6'1 234 1 -10
120 LB 47 Keyon_Marsh 6'2 232 4 -12
24 CB 21 Jamir_Redd 5'11 189 4 -5 cv-3
31 CB 2 Corey_Hatcher 6'0 194 2 -5
20 CB 25 Silas_Bell 5'10 186 1 -6
121 CB 29 Devonte_Quarles 5'11 190 4 -9
122 CB 35 Ryder_Haas 6'1 197 3 -12
123 CB 39 Omari_Finch 5'10 184 2 -14
33 S 32 Julian_Sharpe 6'1 206 2 -4
27 S 23 Cade_Whitaker 6'0 201 3 -3
124 S 36 Lamar_Ivory 5'11 203 4 -9
125 S 41 Beau_Rigby 6'0 208 1 -12
3 K 4 Niklas_Brandt 6'0 192 3 0 leg=82 acc=90
6 P 6 Toby_Marchetti 6'2 210 1 0 leg=68 acc=70
126 LS 46 Grady_Pullman 6'2 238 3 0`},
{name:'Northmen',abbr:'NOR',kit:'riv',hud:'#7fb8e8',dot:'#4f8fc0',dark:'#24507a',lit:'#4f8fc0',look:'Defense first',
 about:'The best defense in the league: man coverage, blitzes and the most feared pass rusher alive. The offense runs the ball, throws short and protects the lead.',
 say:['They bring pressure and play you man to man all day long.','On offense they run it, throw it short and let that defense win the game.'],
 style:{run:.07,go:-.35,huddle:1,forms:{spread:10,trips:14,ace:28,iform:24,tight:24},plays:{slantflat:1.7,papost:1.5,ycross:1.5,stick:1.5,curlflat:1.4,verts:.4,dagger:.6,power:1.4},cover:{c1:2.1,c3:.95,c4:.6,c2:.7},blitz:1.5,fav:['power','slantflat','ycross','papost'],call:['man','mblitz']},men:`
12 QB 9 Anders_Falkner 6'5 226 3 -1 qa+3
101 QB 15 Brody_Keaton 6'3 220 1 -10
28 RB 34 Isaac_Durham 6'0 221 2 1 pw+6 el-4
102 RB 29 Kelvin_Stroud 5'11 212 4 -5
103 RB 36 Finn_Gallagher 5'10 208 3 -10
44 FB 40 Otto_Lindqvist 6'1 250 3 3
81 WR 17 Jerome_Hadley 6'1 198 4 -6
22 WR 83 Colt_Rainer 6'0 196 3 -2 hn+4
88 WR 13 Desmond_Yates 6'3 214 2 -2 rb+8
104 WR 10 Malachi_Ford 5'11 190 4 -9
105 WR 89 Trent_Osgood 6'2 207 1 -12
85 TE 88 Magnus_Reinholt 6'6 262 3 3 rb+6
87 TE 81 Warren_Tuggle 6'4 258 2 1 rb+4
106 TE 49 Jamal_Easton 6'3 248 4 -7
107 TE 85 Cody_Van_Horn 6'5 255 3 -10
64 LT 74 Ezekiel_Strand 6'6 322 4 -2 pb-4
71 LG 66 Bjorn_Halvorsen 6'5 326 3 0
55 C 63 Patrick_Dunleavy 6'3 306 1 -1
66 RG 69 Roosevelt_King 6'4 318 2 -1
72 RT 71 Hank_Bowers 6'6 320 3 -4
108 OT 75 Donovan_Rusk 6'5 314 4 -8
109 OT 77 Leif_Arneson 6'7 318 3 -11
110 OG 65 Curtis_Maynard 6'4 316 2 -8
111 OC 60 Jesse_Trumbull 6'2 304 1 -10
90 DE 99 Viktor_Stahl 6'5 272 3 0 * pm=96 fm=99 fs=99 sh=94 sp=6.9 pu=86 wr=92 hp=96 str=90 sta=90 tou=90
58 DE 56 Amadou_Sylla 6'4 258 4 12
97 DT 95 Goliath_Jennings 6'3 334 4 13
93 DT 97 Erik_Thorvald 6'4 302 3 13
112 DE 90 Preston_Duke 6'4 264 2 -5
113 DE 59 Nico_Ferraro 6'3 255 1 -8
114 DE 98 Kwame_Boateng 6'5 266 4 -10
115 DT 92 Lonnie_Sparks 6'2 316 2 -4
116 DT 94 Dominic_Petrov 6'3 308 3 -8
117 DT 96 Jarrett_Moss 6'4 310 4 -11
118 DT 78 Tobias_Crane 6'1 322 1 -13
52 LB 54 Roman_Castellano 6'2 242 1 12
54 LB 50 Micah_Dupree 6'1 232 4 12 pu+3
50 LB 53 Gareth_Holloway 6'3 248 3 11
119 LB 57 Terrell_Banks 6'2 238 2 -6
120 LB 45 Jonas_Wexler 6'1 235 3 -10
126 LB 51 Nate_Ballard 6'2 237 1 -12
24 CB 1 Kaden_Royce 6'0 195 2 3
31 CB 27 Lavelle_Simms 6'1 199 4 9 cv+5
20 CB 22 Tariq_Winslow 5'11 190 4 9
121 CB 30 Emmett_Graves 5'10 188 1 -6
122 CB 37 Rocco_Bianchi 6'0 196 1 -11
33 S 31 Solomon_Drake 6'1 212 4 11 hp+4
27 S 20 Henrik_Dahl 6'0 205 3 10 cv+6
123 S 43 Jalen_Pruitt 5'11 204 2 -6
124 S 28 Walker_Nash 6'1 207 3 -10
3 K 8 Sven_Kessler 6'1 198 3 0 leg=74 acc=72
6 P 5 Bryce_Kowalski 6'4 218 1 0 leg=90 acc=88
125 LS 47 Dale_Fenwick 6'3 244 3 0`},
{name:'Tides',abbr:'TID',kit:'tide',hud:'#6fd8d2',dot:'#36b3b0',dark:'#12646e',lit:'#36b3b0',look:'Balanced',
 about:'No weak spot and the deepest bench in the league. They mix run and pass and take whatever you give them, and one side of the field belongs to their corner.',
 say:['They do everything well, and you never know what is coming next.','There is not one weak spot on that roster to pick on.'],
 style:{run:0,go:0,huddle:.9,forms:{spread:24,trips:22,ace:24,iform:15,tight:15},plays:{stick:1.4,curlflat:1.3,insidezone:1.3,paflood:1.3},cover:{},blitz:1,fav:['stick','curlflat','insidezone','paflood'],call:['c3','c4']},men:`
12 QB 5 Marcus_Bellamy 6'2 215 2 5
101 QB 11 Grant_Holloman 6'4 222 3 -6
28 RB 22 Rafael_Ibarra 5'11 213 1 1
102 RB 26 Deion_Parrish 5'10 207 4 -4
103 RB 39 Tucker_Lane 5'11 219 3 -8 pw+6
44 FB 42 Abel_Kamaka 6'0 244 2 0
81 WR 80 Zion_Bridges 6'1 199 4 -1
22 WR 4 Mateo_Solis 5'11 193 1 3
88 WR 15 Carter_Langford 6'2 208 3 3
104 WR 12 Devin_Marlowe 6'0 194 2 -4
105 WR 86 Keanu_Palakiko 6'1 202 2 -6
106 WR 16 Rashid_Coleman 5'10 186 4 -8 sp+.2
85 TE 87 Spencer_Aldridge 6'5 252 3 2
87 TE 84 Jabari_Knox 6'4 256 4 0
107 TE 89 Luke_Brannigan 6'4 249 3 -5
108 TE 46 Manu_Tafoya 6'3 258 1 -8
64 LT 72 Solomon_Akana 6'5 316 2 2 rb+2
71 LG 68 Brett_Dawkins 6'4 314 3 2 rb+2
55 C 52 Elliott_Nakamura 6'2 303 1 2 rb+2
66 RG 65 Jermaine_Foy 6'4 317 4 2 rb+2
72 RT 79 Cullen_Hargrove 6'6 319 3 1
109 OT 70 Ty_Bankston 6'5 312 4 -5
110 OT 77 Ivan_Morozov 6'6 320 3 -8
111 OG 63 Marlon_Peete 6'3 315 2 -5
112 OC 61 Sam_Ridgeway 6'3 305 1 -8
90 DE 94 Darnell_Foxworth 6'5 270 4 5
58 DE 51 Hayes_Conroy 6'3 254 3 5
97 DT 92 Tevita_Moala 6'3 322 2 3
93 DT 90 Isaiah_Grimes 6'4 300 4 3
113 DE 91 Jordan_Blakely 6'4 265 2 -4
114 DE 58 Kip_Sorensen 6'4 258 3 -6
115 DE 95 Alonzo_Pratt 6'3 260 4 -9
116 DT 97 Ramon_Cantu 6'2 314 1 -4
117 DT 99 Dewayne_Hollis 6'3 308 4 -7
118 DT 93 Joel_Stanfield 6'4 304 3 -11
52 LB 55 Anthony_Reyes 6'2 239 1 4
54 LB 48 Khalil_Winfield 6'1 233 4 4
50 LB 53 Drew_Costigan 6'3 246 3 4
119 LB 59 Simeon_Cobbs 6'2 237 2 -5
120 LB 49 Austin_Leavitt 6'1 231 3 -8
24 CB 2 Cassius_Vane 6'1 196 4 0 * cv=99 pu=97 wr=84 st=97 hp=72 hn=90 sp=8.75 sta=92 tou=82
31 CB 24 Jalil_Armstead 5'11 192 2 1
20 CB 21 Noah_Trujillo 5'10 187 1 0
121 CB 27 Brandon_Ware 6'0 194 4 -4
122 CB 35 Kai_Nakoa 5'11 191 2 -7
123 CB 38 Dorian_Wells 6'1 198 4 -10
33 S 33 Terrence_Oakley 6'1 208 2 4
27 S 30 Logan_Pryce 6'0 203 3 4
124 S 29 Ahmad_Rivers 5'11 200 4 -4
125 S 36 Cooper_Haines 6'1 206 3 -8
3 K 7 Diego_Salvatore 5'11 189 1 0 leg=76 acc=80
6 P 1 Callum_Frost 6'3 214 3 0 leg=78 acc=78
126 LS 45 Mitch_Overton 6'2 240 3 0`},
{name:'Comets',abbr:'COM',kit:'comet',hud:'#c9a2ff',dot:'#a06fe0',dark:'#4a2c7a',lit:'#8a5cc8',look:'Ground and pound',
 about:'The biggest line in football and a once in a lifetime runner behind it. They run until you load the box, then fake it and throw over your head.',
 say:['Everybody in this building knows they are going to run it. Good luck stopping it.','Creep up to stop the run and they will fake it and go over the top.'],
 style:{run:.17,go:.15,huddle:1,forms:{spread:9,trips:11,ace:24,iform:28,tight:28},plays:{outsidezone:1.5,power:1.5,counter:1.6,duo:1.2,papost:2,paflood:1.8,boot:1.9,pacross:1.7,screen:.5},cover:{c3:1.45,c1:1,c4:.6,c2:.75,stop:9},blitz:1,fav:['power','counter','outsidezone','papost'],call:['stop','c3']},men:`
12 QB 8 Rory_Callahan 6'2 222 3 -1 el+14 arm+4
101 QB 14 Shawn_Petty 6'1 211 4 -11 el+8
28 RB 26 Jericho_Stone 6'0 224 4 0 * pw=97 bl=94 el=99 bs=96 hn=74 sp=8.9 sta=94 tou=92
102 RB 23 Lorenzo_Tate 5'10 210 2 -3
103 RB 30 Dalton_Ames 5'11 217 3 -7
104 RB 37 Cortez_Hines 5'9 202 4 -10 sp+.1
44 FB 43 Duke_Ramsey 6'1 252 2 6
81 WR 1 Javon_Speights 6'0 187 4 -3 sp+.25 hn-4
22 WR 6 Ronan_Keefe 5'10 190 3 -6
88 WR 82 Lucas_Montrose 6'3 215 1 -5 rb+10
105 WR 13 Trevon_Ellery 6'1 195 2 -9
106 WR 85 Blake_Sutter 6'2 204 3 -12
85 TE 80 Thaddeus_Moore 6'5 264 4 2 rb+10 rt-6
87 TE 89 Karl_Jorgensen 6'5 266 3 2 rb+8
107 TE 88 Dashiell_Brooks 6'4 251 2 -6
108 TE 83 Nolan_Fitch 6'4 257 1 -9 rb+6
64 LT 75 Augustus_Crowder 6'7 330 4 2 rb+2
71 LG 60 Mack_Thornton 6'5 332 3 4 rb+1
55 C 54 Leonard_Fisk 6'3 310 1 3 rb+2
66 RG 78 Samson_Uluave 6'5 336 2 5 rb+2
72 RT 76 Cyrus_Hightower 6'6 328 4 3 rb+2
109 OT 74 Jared_Lindholm 6'6 318 3 -6
110 OT 72 Marquise_Odom 6'5 322 4 -9
111 OG 67 Vince_Carboni 6'4 325 1 -4
112 OG 66 Royce_Hubbard 6'4 320 2 -9
113 OC 50 Wes_Alcott 6'2 306 3 -8
90 DE 98 Byron_Lockett 6'5 274 4 2
58 DE 91 Casey_Whitfield 6'3 260 3 2
97 DT 71 Moses_Kalani 6'2 338 2 4 sh+4
93 DT 96 Travis_Boudreaux 6'4 306 1 2
114 DE 97 Derrick_Fulton 6'4 268 4 -7
115 DE 93 Anton_Mikkelsen 6'5 262 3 -10
116 DT 90 Carlton_Meeks 6'3 318 4 -4
117 DT 95 Jace_Rutledge 6'3 312 3 -8
118 DT 92 Ulysses_Grant-Howe 6'2 320 2 -10
119 DT 69 Bruno_Acosta 6'1 324 1 -12
52 LB 51 Harlan_Briscoe 6'3 246 3 2 sh+4
54 LB 58 Jamison_Troy 6'2 236 4 -1
50 LB 59 Ruben_Galvez 6'2 250 1 2
120 LB 56 Dwight_Pace 6'1 240 2 -7
121 LB 42 Tanner_Hoyt 6'2 234 3 -11
24 CB 20 Percy_Lambert 5'11 191 4 -2
31 CB 31 Nigel_Broussard 6'0 196 2 0
20 CB 28 Cam_Estrada 5'10 188 1 -2
122 CB 33 Jaquan_Mosley 5'11 193 4 -9
123 CB 32 Ross_Vickers 6'0 195 3 -13
33 S 27 Deandre_Colvin 6'1 211 4 2 hp+4
27 S 35 Mitchell_Rhodes 6'0 204 3 -1
124 S 40 Lance_Okafor 5'11 205 2 -8
125 S 48 Garrett_Noble 6'1 209 1 -11
3 K 3 Emilio_Duarte 5'10 186 1 0 leg=92 acc=74
6 P 10 Clint_Barstow 6'3 216 3 0 leg=74 acc=72
126 LS 49 Hollis_Greer 6'2 242 2 0`}];
// what counts for a man's overall rating at each position, and how much each group counts for the team's
const KEYS={QB:['ac','ac','arm','qa','qa'],RB:['el','bl','pw','bs','spd'],FB:['rb','pw','str','bl'],WR:['hn','rt','rt','spd','el'],TE:['hn','rt','rb','str'],OL:['pb','pb','rb','rb','str','ft','aw'],DE:['pm','fm','fs','sh'],DT:['pm','sh','fs','str'],LB:['pu','wr','hp','sh','cv'],CB:['cv','cv','cv','pu','spd'],S:['cv','pu','wr','hp'],K:['leg','acc'],P:['leg','acc'],LS:['bd','ac_']};
const GROUP=p=>/^(LT|LG|C|RG|RT|OT|OG|OC)$/.test(p)?'OL':p;
// who can come in for whom, in order
const CHAIN={QB:['QB'],LT:['OT','OG'],RT:['OT','OG'],LG:['OG','OC'],RG:['OG','OC'],C:['OC','OG'],WR:['WR'],TE:['TE'],RB:['RB'],FB:['TE','RB'],DE:['DE','DT'],DT:['DT','DE'],LB:['LB'],CB:['CB','S'],S:['S','CB'],K:[],P:[]};
// the usual starter a bench man is measured against
const LIKE={QB:'12',RB:'28',WR:'22',TE:'85',OT:'72',OG:'66',OC:'55',DE:'58',DT:'93',LB:'54',CB:'31',S:'27',LS:'85'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ROSTER rows as index.html keeps them: number, weight, top speed, skin, skills
function build(ROSTER,HANDS,COVER,ROUTES,STA,TOU){const row={};for(const r of ROSTER)row[r[0]]=r;
  for(const c of CLUBS){c.list=[];c.by={};c.depth={};
    for(const line of c.men.trim().split('\n')){const[key,pos,n,name,ht,wt,skin,lv,...tw]=line.split(' '),like=+key<100?key:LIKE[pos],T=row[like],d=+lv,p={key,pos,g:GROUP(pos),n,name:name.replace(/_/g,' '),ht:ht+'"',wt:+wt,skin:+skin,start:+key<100,star:tw[0]==='*',row:ROSTER.indexOf(T)};p.last=p.name.slice(p.name.indexOf(' ')+1);
      // a third receiver is a receiver, not the big man who used to stand there
      const outside=like==='88',base={...T[4],hn:HANDS[like]||62,cv:COVER[like]||50,rt:ROUTES[like]||50,sta:STA[like]||70,tou:TOU[like]||70,leg:70,acc:70,...(outside?{pw:66,bl:72,el:68,bs:74,hn:79,rt:76,pb:54,rb:66,str:60}:{})};
      const q={};for(const k in base)q[k]=clamp(base[k]+(k==='sta'||k==='tou'?d*.5:d),35,99);let sp=(outside?8.5:T[2])+d*(p.g==='OL'||p.g==='DT'?0:.012);
      for(const t of tw){const m=/^([a-z]+)([+\-=])([\d.]+)$/.exec(t);if(!m)continue;const[,k,o,v]=m,f=x=>o==='='?+v:x+(o==='-'?-v:+v);if(k==='sp')sp=f(sp);else q[k]=clamp(f(q[k]),35,99)}
      for(const k of['hn','cv','rt','sta','tou','leg','acc']){p[k]=Math.round(q[k]);delete q[k]}p.k=q;p.top=sp;
      const fast=sp*(p.g==='WR'?1.1:p.g==='RB'||p.g==='FB'?1.01:sp>7?1.075:1);p.spd=Math.round(clamp(40+(fast-5)/5*59,40,99));
      const v=KEYS[p.g].map(k=>k==='ac_'?72:p[k]!==undefined&&k!=='k'?p[k]:q[k]);p.ovr=Math.round(v.reduce((a,b)=>a+b,0)/v.length);
      c.list.push(p);c.by[key]=p;if(!p.start)(c.depth[pos]=c.depth[pos]||[]).push(p)}
    c.star=c.list.find(p=>p.star);
    const S=(g,n)=>{const A=c.list.filter(p=>p.g===g&&p.start).map(p=>p.ovr).sort((a,b)=>b-a).slice(0,n);return A.reduce((a,b)=>a+b,0)/A.length};
    // the quarterback, the line, the rush and the corners weigh the most, as they do in what real teams pay
    c.off=Math.round(.34*S('QB')+.28*S('OL')+.2*S('WR')+.09*S('RB')+.09*S('TE'));c.def=Math.round(.3*S('DE')+.17*S('DT')+.17*S('LB')+.22*S('CB')+.14*S('S'));
    const B=c.list.filter(p=>!p.start&&p.pos!=='LS');c.bench=Math.round(B.reduce((a,p)=>a+p.ovr,0)/B.length);c.ovr=Math.round((c.off+c.def)/2)}
  return CLUBS}
// the men who could replace a starter, best first
const behind=(c,p)=>p.start?CHAIN[p.pos].flatMap(q=>c.depth[q]||[]):[];
return{CLUBS,KEYS,GROUP,build,behind}})();
if(typeof module!=='undefined')module.exports=Teams;
