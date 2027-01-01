'use strict';
/* Adventure mode from PlaySomething! Beta: two roads of 500 levels for each of 17 games.
   Every level is worked out from its number, so a 3-character code is all it takes to come back to one.
   The order of ADVS decides the codes: keep it, and codes from the beta work here too. */
const ADVENTURES = (() => {
const W = { __MDX: {"acesup":{"classic":["Classic","4 columns. Leave only the four Aces."],"kings":["Kings Up","Aces are low. Leave only the four Kings."],"five":["Five Columns","A fifth column gives more room."],"six":["Six Columns","Plenty of space — a relaxed game."],"three":["Three Columns","Cramped and tough. Deals 3 at a time."],"short":["Short Deck","36 cards: 6 to Ace."],"quick":["Quick Deck","20 cards: 10 to Ace. Over in a minute."],"color":["Colour Match","Remove a card when a higher card of the same colour shows."],"any":["Anything Higher","Remove a card when any higher card shows."],"res1":["One Reserve","A reserve cell can hold one card."],"res2":["Two Reserves","Two reserve cells for clever planning."],"drip":["Drip Deal","Each tap on the stock deals just one card."],"twins":["Twins","Two top cards of the same rank vanish together."],"double":["Double Deck","104 cards in 6 columns. A marathon!"],"duel":["Suit Duel","Only two suits (26 cards). Fast and friendly."]},"gin":{"match":["Gin Rummy match","Make sets and runs, knock, and be first to the target score."]},"oldmaid":{"match":["Old Maid","Pair up cards and don’t get stuck with the Queen of Spades."]},"gofish":{"match":["Go Fish","Ask for ranks, collect books of four, and beat the computer."]},"war":{"match":["War","Flip cards and win the whole deck. Pure luck!"]},"blackjack":{"0":["Classic","6 decks · blackjack pays 3:2 · dealer stands on all 17s"],"1":["Single Deck","One deck, reshuffled often · blackjack pays 3:2"],"2":["Blackjack 6:5","Tough table: blackjack pays only 6:5"],"3":["Double Exposure","Both dealer cards face up · dealer wins ties · blackjack pays 1:1"],"4":["Tournament","20 hands only — finish with as many chips as you can"],"5":["Survival","Minimum bet climbs every 5 hands. Stay alive!"],"6":["Hit Soft 17","Dealer must hit soft 17 — a slightly tougher table"],"7":["Five-Card Charlie","Five cards without busting is an automatic win"],"8":["Spanish 21","No tens in the shoe · your 21 always wins · blackjack pays 3:2"],"9":["Lucky Streak","Every win in a row adds +10% to your payout (up to +50%)"],"10":["High Roller","$25 minimum bet · 8-deck shoe · big swings"]},"slots":{"0":["Classic 3-Reel","One payline. Match cards: trips, straights, flushes, high pairs."],"1":["Five Lines","3×3 reels with 5 paylines. Bet per line."],"2":["Wild Jokers","3×3 with 5 paylines and wild jokers on the reels."],"3":["Poker Reels","5 reels, one row. Paid like a poker hand."],"4":["Flush Frenzy","3 reels where suits and colors pay."],"5":["Hold & Respin","Hold the reels you like and respin once for half price."],"6":["Versus Computer","You and the computer each spin 2–7 cards (choose below). Best poker hand wins the bet."]},"holdem":{"0":["No-Limit Cash","You + 4 opponents · no-limit betting · blinds stay put"],"1":["Limit","Fixed bet sizes, max 4 raises per round"],"2":["Tournament","6 players · blinds climb every 6 hands · outlast everyone"],"3":["Heads-Up","You vs one opponent · pure no-limit duel"],"4":["Turbo","4 players · blinds jump every 3 hands"],"5":["Pot-Limit","Raise at most the size of the pot"],"6":["Short Deck","36-card deck: no 2s through 5s. Hands come together more often"],"7":["Ante Up","Everyone antes every hand · bigger pots, more action"],"8":["Three-Handed","You and two opponents · wide-open aggressive poker"],"9":["Joker Wild","One wild joker in the deck. Anything can happen"],"10":["Sit & Go","3 players · winner takes all · blinds climb every 4 hands"]},"omaha":{"0":["Pot-Limit Cash","You + 4 opponents · the classic Omaha: raise up to the size of the pot"],"1":["Limit","Fixed bet sizes, max 4 raises per round"],"2":["Tournament","6 players · blinds climb every 6 hands · outlast everyone"],"3":["Heads-Up","You vs one opponent · pot-limit duel"],"4":["Big O","5 hole cards! Still use exactly 2 of them with 3 from the board"],"5":["No-Limit","Bet any amount, any time. Four cards, no mercy"],"6":["Hi-Lo 8-or-better","Pot splits between best high hand and best low (five cards 8 or lower)"],"7":["Ante Up","Everyone antes every hand · fat pots, constant action"],"8":["Three-Handed","You and two opponents · pot-limit and wide open"],"9":["Big O Hi-Lo","Five hole cards AND a split pot: scoop to win big"],"10":["Sit & Go","3 players · winner takes all · blinds climb every 4 hands"],"11":["Hi-Lo Heads-Up","One opponent, split pot, no place to hide"]},"draw":{"0":["Classic Draw","You vs 3 opponents · ante, bet, draw, bet, showdown"],"1":["Deuces Wild","All 2s are wild · five of a kind is the top hand"],"2":["Joker Wild","53-card deck with one wild Joker"],"3":["Lowball 2-7","Lowest hand wins · straights and flushes count against you · Ace is high"],"4":["Heads-Up Draw","You vs one opponent"],"5":["Video Poker","Jacks or Better · play solo against the paytable"],"6":["Video Poker: Deuces Wild","Deuces wild paytable · four deuces pays 200×"],"7":["Kings Wild","Every King is wild · five of a kind tops the table"],"8":["One-Eyed Jacks","The J♠ and J♥ are wild · rare but powerful"],"9":["A-5 Lowball","Lowest hand wins · Ace is low · straights and flushes do NOT count"],"10":["Fixed Limit","Fixed bet sizes, no pot-sized raises"],"11":["Double Wild","Deuces AND the Joker are wild · wildest game in town"]},"stud":{"0":["Classic Limit","You + 3 opponents · ante, bring-in, fixed bet sizes · 5 streets of betting"],"1":["Razz","Lowball stud — lowest A-5 hand wins · Aces are low, straights and flushes ignored"],"2":["No-Limit Stud","Bet any amount from the minimum up to all-in"],"3":["Heads-Up Stud","You vs one opponent · limit betting"],"4":["Deuces Wild","All 2s are wild · five of a kind is the top hand"],"5":["Tournament","5 players · antes and bets climb every 5 hands · outlast everyone"],"6":["Pot-Limit Stud","Raise up to the size of the pot"],"7":["Kings Wild","Every King is wild · five of a kind tops the table"],"8":["Big Ante","Antes are tripled — constant pressure, huge pots"],"9":["Heads-Up Razz","Lowball stud against one opponent"],"10":["Joker Wild","One wild Joker in the deck"]},"checkers":{"american":["American Checkers","8×8. Kings move one step. Captures are your choice."],"casual":["Casual","8×8. Captures are optional — relaxed play."],"russian":["Russian","8×8. Flying kings and men can capture backward."],"brazilian":["Brazilian","Russian rules plus the most-pieces rule when captures are forced."],"pool":["Pool","8×8. Men capture backward, kings move one step."],"intl":["International","10×10 board, flying kings, most-pieces rule."],"giveaway":["Giveaway","Forced captures — lose all your pieces to win!"],"race":["Race to King","First player to crown a king wins."],"mini":["Mini 6×6","Small board, quick games."],"under":["Underdog","You start with 8 pieces against 12."]},"chess":{"standard":["Standard chess","Classic rules with castling, en passant and promotion."],"c960":["Chess960","Shuffled back rank. Castling is disabled."],"hill":["King of the Hill","Walk your king to the middle four squares to win."],"three":["Three-Check","Give check three times to win."],"anti":["Antichess","Captures are forced. Lose all your pieces to win!"],"horde":["Horde","White has a wall of pawns and no king. Black must capture them all."],"qodds":["Queen Odds","The opponent starts without a queen."],"prace":["Pawn Race","Kings and pawns only. Promote a pawn to win."],"kqk":["Queen Endgame","King and queen against a lone king. Checkmate it!"],"krk":["Rook Endgame","King and rook against a lone king. Checkmate it!"]},"chinese":{"classic":["Classic","10 marbles each. Race to the opposite corner."],"sprint":["Sprint","6 marbles each — a shorter race."],"quick":["Quick","Only 3 marbles each. Over in minutes."],"three":["Three Players","10 marbles each. You, plus two more players."],"four":["Four Players","Two pairs of corners. You and three more."],"six":["Six Players","Every corner is in play."],"super":["Super Hop","Hop over a marble from any distance!"],"race5":["Race to 5","First to land 5 marbles in the goal corner wins."],"under":["Underdog","The opponent starts with only 7 marbles."],"walls":["Center Walls","Five neutral blocks sit in the middle. Hop over them."]}} }, D = document;
var WN=['Sunny Meadow','Whispering Woods','Crystal Caves','Sandy Dunes','Frosty Peaks','Pirate Cove','Neon City','Haunted Manor','Dragon Mountain','Royal Castle'];
var GM={klondike:['Klondike','♠','#3fbf7f','Build all four foundations from Ace to King'],freecell:['FreeCell','♥','#e8564a','Build all four foundations from Ace to King'],golf:['Golf','⛳','#4fbf5f','Clear every card from the board'],mahjong:['Mahjong','🀄','#e0a040','Clear every tile from the board'],wordsearch:['Word Search','🔎','#c07cff','Find every word in the puzzle'],sudoku:['Sudoku','▦','#4f8cff','Complete the grid with no repeats'],jewel:['Jewel\u2019s Match','💎','#ff5fa0','Reach the level goal before moves run out'],
acesup:['Aces Up','🂡','#3fbf9f','Leave only the Aces (or Kings) on the table'],gin:['Gin Rummy','🂠','#e07a9a','Win the match against the computer'],oldmaid:['Old Maid','👵','#c9835a','Don\u2019t get stuck with the Old Maid'],gofish:['Go Fish','🐟','#6a7ce0','Collect more books than the computer'],war:['War','⚔️','#c05050','Win the deck'],sudoku2:['Sudoku Shapes','⬡','#4fa0ff','Complete the shaped sudoku'],
blackjack:['Blackjack','🂱','#2fae5f','Grow your chips to the goal'],slots:['Card Slots','🎰','#e0b020','Grow your chips to the goal'],holdem:['Hold\u2019em','♣','#d46a3a','Grow your chips to the goal'],omaha:['Omaha','🅾️','#b04ad0','Grow your chips to the goal'],draw:['5-Card Draw','✋','#3aa0c0','Grow your chips to the goal'],stud:['7-Card Stud','7️⃣','#a0803a','Grow your chips to the goal'],
checkers:['Checkers','🔴','#d4a24a','Beat the computer'],chess:['Chess','♟️','#8a8aa0','Beat the computer'],chinese:['Chinese Checkers','🔶','#e08a3a','Get your marbles home first']};
var NM1={klondike:'Klondike Trek',freecell:'FreeCell Frontier',golf:'Golf Tour',mahjong:'Mahjong Voyage',wordsearch:'Word Search Odyssey',sudoku:'Sudoku Summit',jewel:'Jewel Quest',acesup:'Aces Up Ascent',gin:'Gin Rummy Gauntlet',oldmaid:'Old Maid Mischief',gofish:'Go Fish Expedition',war:'War Campaign',sudoku2:'Shapes Safari',blackjack:'Blackjack Run',slots:'Slot Machine Spree',holdem:'Hold\u2019em Circuit',omaha:'Omaha Odyssey',draw:'Draw Poker Trail',stud:'Stud Showdown',checkers:'Checkers Clash',chess:'Chess Crusade',chinese:'Marble March'};
var NM2={klondike:'Klondike: Challenge Road',freecell:'FreeCell: Challenge Road',golf:'Golf: Challenge Road',mahjong:'Mahjong: Challenge Road',wordsearch:'Word Search: Challenge Road',sudoku:'Sudoku: Challenge Road',jewel:'Jewel\u2019s Match: Challenge Road',acesup:'Aces Up: Challenge Road',gin:'Gin Rummy: Challenge Road',oldmaid:'Old Maid: Challenge Road',gofish:'Go Fish: Challenge Road',war:'War: Challenge Road',sudoku2:'Sudoku Shapes: Challenge Road',blackjack:'Blackjack: Challenge Road',slots:'Card Slots: Challenge Road',holdem:'Hold\u2019em: Challenge Road',omaha:'Omaha: Challenge Road',draw:'5-Card Draw: Challenge Road',stud:'7-Card Stud: Challenge Road',checkers:'Checkers: Challenge Road',chess:'Chess: Challenge Road',chinese:'Chinese Checkers: Challenge Road'};
var ORDER1=['klondike','freecell','golf','mahjong','wordsearch','sudoku','jewel'],ORDER_N=['acesup','gin','oldmaid','gofish','war','sudoku2','blackjack','slots','holdem','omaha','draw','stud','checkers','chess','chinese'];
var ADVS=[];
function addA(id,g,n,v2){var m=GM[g]||['Grab Bag','🎒','#ffc83d','A different game every level!'];ADVS.push({id:id,g:g,v2:!!v2,n:n,ic:m[1],c:m[2],goal:m[3]})}
ORDER1.forEach(function(g){addA(g,g,NM1[g])});addA('grab','grab','Grab Bag Adventure');
ORDER1.forEach(function(g){addA(g+'_2',g,NM2[g],1)});addA('grab_2','grab','Grab Bag: Challenge Road',1);
ORDER_N.forEach(function(g){addA(g,g,NM1[g])});ORDER_N.forEach(function(g){addA(g+'_2',g,NM2[g],1)});
var NADV=ADVS.length;
var G7=ORDER1.slice(),G22=ORDER1.concat(ORDER_N);
function advOf(id){for(var i=0;i<ADVS.length;i++)if(ADVS[i].id===id)return ADVS[i]}
function H(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
function pk(r,a){return a[Math.floor(r()*a.length)]}
function by(t,a){return a[Math.min(a.length-1,Math.floor(t*a.length))]}
/* ---- codes: 3 characters, 32-letter alphabet, 15 bits ---- */
var AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KK=12347,CC=9173,MOD=32768,KI=(function(){for(var i=1;i<MOD;i+=2)if((i*KK)%MOD===1)return i})();
function encode(adv,n){var ix=ADVS.map(function(a){return a.id}).indexOf(adv),N=ix*500+(n-1),v=(N*KK+CC)%MOD;return AL[v>>10]+AL[(v>>5)&31]+AL[v&31]}
function decode(s){s=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/O/g,'0');if(s.length!==3)return null;var v=0;for(var i=0;i<3;i++){var k=AL.indexOf(s[i]);if(k<0)return null;v=v*32+k}var N=(((v-CC)%MOD+MOD)%MOD*KI)%MOD;if(N>=NADV*500)return null;return{adv:ADVS[Math.floor(N/500)].id,n:N%500+1}}
/* ---- progress ---- */
var P=W.__ADVP;if(!P){P={};try{P=JSON.parse(localStorage.getItem('adv.p')||'{}')||{}}catch(e){}W.__ADVP=P}
function saveP(){try{localStorage.setItem('adv.p',JSON.stringify(P))}catch(e){}}
function done(adv){return P[adv]||0}
/* ---- names / descriptions ---- */
var MD={
klondike:{classic:['Classic','Standard Klondike. Undo anytime.'],zen:['Zen','No score, no clock. Just play.'],thoughtful:['Thoughtful','Every card starts face up. Pure strategy.'],limit:['Move Limit','Win in 200 moves or fewer.'],time:['Time Attack','Beat the deal before the 5-minute clock runs out.'],iron:['Ironman','Draw 3, 3 passes, no undo, no hints.'],draw3:['Draw Three','Turn three cards at a time.'],xray:['X-Ray','Face-down cards are shown faintly.'],openking:['Open Kingdom','Any card may fill an empty column.'],jokerk:['Joker Klondike','Two jokers and a wild token help you.'],twopass:['Two Passes','Draw three with only two trips through the stock.']},
freecell:{classic:['Classic','Solve the deal. Free undo.'],miser:['Miser','Every undo costs 5 moves.'],time:['Time Attack','Solve it before the 8-minute clock runs out.'],zen:['Zen','No score, no clock, no pressure.'],twocells:['Two Cells','Only two free cells. Plan every move.'],kings:['Kings Only','Only a King may fill an empty column.'],anysuit:['Anything Goes','Build columns in any order.'],unlimited:['Unlimited Moves','Move as many cards at once as you like.'],wildcards:['Wild Cards','Two jokers and two wild tokens shake up the deal.']},
golf:{classic:['Classic','Clear the board with runs one rank up or down.'],zen:['Zen','Unlimited undo and new deals.'],pure:['Pure Golf','No wrap, no wilds, no jokers, no redeals.'],clock:['Round the Clock','Kings and Aces connect. No helpers.'],blind:['Blind Golf','Covered cards stay face-down until freed.'],party:['Joker Party','Four jokers in the deck, each one wild.'],mulligan:['Mulligan','Three redeals and three wild tokens.']},
mahjong:{classic:['Classic','Shuffles and hints available.'],timed:['Timed','Beat the clock. Shuffles and hints cost time.'],purist:['Purist','No hints, no shuffles. A dead end ends the game.'],oneshot:['One Shuffle','Exactly one shuffle for the whole board.'],nohint:['Blind Tiles','No hints, but three shuffles to bail you out.'],hinty:['Hint Heaven','Unlimited hints, but no shuffles.'],guaranteed:['Guaranteed Win','Every board is dealt so a full clear exists.'],sprint:['Sprint','A tight clock: 70% of the usual time.']}};
var BN={bigopen:'Big Open',openking:'Open Kingdom',big:'Big Cards',seven:'Seven Columns',six:'Six Columns',five:'Five Columns'};
function bn(k){return BN[k]||String(k).charAt(0).toUpperCase()+String(k).slice(1)}
var LB={
draw:function(v){return 'Draw '+v+(v>1?' cards':' card')+' at a time'},
passes:function(v){return 'Stock passes: '+(v?v:'unlimited')},
anyEmpty:function(v){return v?'Any card may fill an empty column':null},
jokers:function(v){return v?v+' wild joker'+(v>1?'s':''):null},
wilds:function(v){return v?(v>50?'Unlimited':v)+' wild token'+(v===1?'':'s'):null},
cells:function(v){return 'Free cells: '+(v||'4')},
build:function(v){return 'Build columns: '+({alt:'alternating colours',suit:'same suit',any:'any card'}[v]||v)},
empty:function(v){return 'Empty column: '+(v==='king'?'Kings only':'any card')},
multi:function(v){return 'Multi-card moves: '+({super:'smart',all:'any number',one:'one at a time'}[v]||v)},
auto:function(v){return v?'Auto-collect on':null},
wrap:function(v){return v?'Wrap-around: Kings and Aces connect':'No wrap-around'},
wildRank:function(v){return v?'Every '+({1:'Ace',7:'7',13:'King'}[v]||v)+' is wild':null},
redeals:function(v){return v?v+' redeal'+(v>1?'s':''):'No redeals'},
hidden:function(v){return v?'Covered cards stay face-down':null},
deal5:function(v){return v?v+' Deal-5 pick'+(v>1?'s':''):null},
unlock:function(v){return v?'Streak bonus every '+v+' plays':null},
hints:function(v){return 'Hints: '+(v>50?'unlimited':v)},
shuffles:function(v){return 'Shuffles: '+(v>50?'unlimited':v)},
variety:function(v){return 'Tile variety: '+v},
solv:function(v){return v==='solvable'?'Solvable deal guaranteed':null},
level:function(v,st,g){return g==='sudoku'?'Puzzle level '+v+' ('+(v<4?'Beginner':v<9?'Easy':v<13?'Medium':v<17?'Hard':v<19?'Expert':'Master')+')':g==='jewel'?'Campaign level '+v:'Word level '+v+' of 20'},
theme:function(v){return 'Theme: '+v},
dirs:function(v){return 'Word directions: '+(v==='auto'?'auto':v)},
back:function(v){return v?'Backwards words allowed':'No backwards words'},
list:function(v){return v==='blanks'?'Word list shows blanks':null},
size:function(v){return v==='auto'?null:'Grid '+v+'×'+v},
lives:function(v){return v?'Lives: '+v:'Unlimited lives'},
check:function(v){return 'Mistake check: '+({instant:'instant',conflict:'duplicates only',off:'off'}[v]||v)},
hl:function(v){return v==='on'||v===true?null:(v==='off'||v===false?'Move highlighting off':'Highlighting: '+v)},
boost:function(v){return 'Boosters: '+(v>50?'unlimited':v)},
board:function(v,st,g){return g==='mahjong'?'Layout #'+(v+1):g==='acesup'?'Board #'+v+' of 100':'Board: '+bn(v)},
xray:function(v){return v?'X-ray on':null},
labels:function(v){return null},
timer:function(v){return v?null:'Timer hidden'},
need:function(v){return v>1?'Win '+v+' matches to clear the level':null},
goal:function(v){return 'Goal: reach $'+v.toLocaleString()},
start:function(v){return 'Starting chips: $'+v.toLocaleString()},
target:function(v){return 'Play to '+v+' points'},
ai:function(v){return 'Computer: '+v},
hand:function(v){return 'Starting hand: '+v+' cards'},
lvl:function(v){return 'Computer level: '+['','Easy','Medium','Hard'][v]},
side:function(v,st,g){return g==='checkers'?'You play '+(v?'Black':'Red'):g==='chinese'?null:'You play '+(v?'Black':'White')},
force:function(v){return v==='on'?'Captures are forced':'Captures are optional'},
autoq:function(v){return v?'Pawns auto-promote to queens':null},
ace:function(v){return 'Ace is '+v},
undo:function(v){return 'Undos: '+(v>50?'unlimited':v)},
auto:function(v,st,g){return g==='acesup'?(v?'Auto-remove on':null):(v?'Auto-collect on':null)},
style:function(v){return 'Board style #'+(v+1)+' of 100'},
diff:function(v){return 'Difficulty: '+['Easy','Medium','Hard'][v]},
mist:function(v){return v?null:'Mistakes not shown'},
same:function(v){return v?null:'No same-digit highlight'},
speed:function(v){return null}
};
var SHOW={klondike:['draw','passes','anyEmpty','jokers','wilds','board'],freecell:['cells','build','empty','multi','jokers','wilds','auto','board'],golf:['wrap','jokers','wildRank','wilds','redeals','hidden','deal5','unlock','board'],mahjong:['solv','hints','shuffles','variety','board'],wordsearch:['level','theme','dirs','back','list','size','hints'],sudoku:['level','check','lives','hints','hl','timer'],jewel:['level','boost'],acesup:['board','ace','undo','hl','auto'],gin:['target','ai'],oldmaid:[],gofish:['hand','ai'],war:[],checkers:['lvl','side','force','hl'],chess:['lvl','side','hl','autoq'],chinese:['lvl','side'],sudoku2:['style','diff','mist','same'],blackjack:['start'],slots:['start'],holdem:['start'],omaha:['start'],draw:['start'],stud:['start']};
var BASE={
klondike:{draw:1,passes:0,anyEmpty:false,jokers:0,wilds:0,xray:false,board:'classic'},
freecell:{cells:0,build:'alt',empty:'any',multi:'super',jokers:0,wilds:0,auto:false,board:'classic'},
golf:{wrap:true,jokers:0,wildRank:0,wilds:0,redeals:0,hidden:false,deal5:0,unlock:0,board:'big'},
mahjong:{solv:'random',hints:99,shuffles:3,variety:'easy',board:0},
acesup:{ace:'high',undo:5,hl:false,auto:false,board:0},gin:{target:100,ai:'normal'},oldmaid:{},gofish:{hand:7,ai:'normal'},war:{speed:'normal'},
checkers:{opp:'cpu',lvl:2,side:0,first:0,force:'off',fly:'mode',back:'mode',maj:'mode',hl:true},chess:{opp:'cpu',lvl:2,side:0,hl:true,autoq:false},chinese:{opp:'cpu',lvl:2,side:0},sudoku2:{style:1,diff:1,mist:1,same:1,timer:1},
blackjack:{start:1000,speed:.5},slots:{start:1000,speed:.5},holdem:{start:1000,speed:.5},omaha:{start:1000,speed:.5},draw:{start:1000,speed:.5},stud:{start:1000,speed:.5}};
/* ---- templates: m=mode, d=difficulty 0..1, st=extra settings ---- */
function T(m,d,f){return{m:m,d:d,f:f||function(){return{}}}}
var TPL={
klondike:[T('zen',.02,function(r){return{draw:1,wilds:3}}),T('xray',.08),T('openking',.12),T('thoughtful',.2),T('jokerk',.25),
 T('classic',.28,function(r,t){return{draw:1,passes:0,wilds:pk(r,[1,2,3]),board:pk(r,['classic','big','reverse','even','open'])}}),
 T('classic',.42,function(r,t){return{draw:3,passes:0,wilds:pk(r,[0,1,2]),anyEmpty:r()<.4,board:pk(r,['classic','big','even','peaks'])}}),
 T('draw3',.5),T('twopass',.65),T('time',.7,function(r,t){return{draw:t>.5?3:1,passes:0}}),T('limit',.8),
 T('classic',.86,function(r,t){return{draw:3,passes:pk(r,[1,2,3]),wilds:0,board:pk(r,['classic','valley','stripes','wide','tall'])}}),T('iron',.95)],
freecell:[T('zen',.02,function(r){return{cells:pk(r,[5,6]),wilds:3,auto:true}}),T('anysuit',.1),T('unlimited',.15),T('wildcards',.2),
 T('classic',.28,function(r,t){return{cells:pk(r,[5,6]),wilds:pk(r,[1,2]),auto:true,board:pk(r,['classic','reverse','seven','stairs'])}}),
 T('classic',.4,function(r,t){return{cells:4,wilds:pk(r,[0,1]),board:pk(r,['classic','reverse','hill','valley','ramp'])}}),
 T('time',.5),T('miser',.58),T('kings',.65),T('twocells',.78),
 T('classic',.86,function(r,t){return{cells:3,empty:'king',board:pk(r,['classic','heavy','ramp','hill'])}}),T('classic',.93,function(r,t){return{cells:3,build:'alt',empty:'king',multi:'super',board:pk(r,['classic','reverse'])}})],
golf:[T('zen',.02),T('classic',.08,function(r){return{wilds:99,redeals:3,jokers:2,deal5:3,board:pk(r,['big','classic','mini'])}}),T('mulligan',.2),T('party',.28),
 T('classic',.36,function(r){return{wilds:3,redeals:2,jokers:pk(r,[0,1]),unlock:pk(r,[0,3]),board:pk(r,['big','classic','pyramid','stairs'])}}),
 T('classic',.5,function(r){return{wilds:2,redeals:1,wildRank:pk(r,[0,1,7,13]),board:pk(r,['classic','pyramid','stairs','hourglass'])}}),
 T('blind',.6,function(r){return{wilds:pk(r,[1,2,3]),redeals:pk(r,[1,2])}}),
 T('classic',.72,function(r){return{wilds:1,redeals:0,board:pk(r,['classic','pyramid','hourglass','big'])}}),T('clock',.82),T('classic',.9,function(r){return{wilds:0,redeals:1,wrap:true,board:pk(r,['classic','big'])}}),T('pure',.97)],
mahjong:[T('guaranteed',.04,function(r){return{hints:99,shuffles:99,board:Math.floor(r()*100)}}),T('classic',.14,function(r){return{solv:'solvable',hints:99,shuffles:99,board:Math.floor(r()*100)}}),
 T('hinty',.25,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),T('nohint',.35,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),
 T('classic',.42,function(r){return{solv:'solvable',hints:5,shuffles:3,variety:'easy',board:Math.floor(r()*100)}}),
 T('timed',.5,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),T('oneshot',.6,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),
 T('classic',.7,function(r){return{solv:'solvable',hints:3,shuffles:1,variety:'hard',board:Math.floor(r()*100)}}),T('sprint',.78,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),
 T('purist',.9,function(r){return{solv:'solvable',board:Math.floor(r()*100)}}),T('purist',.97,function(r){return{solv:'solvable',variety:'hard',board:Math.floor(r()*100)}})]};

var NEED=function(t,r,mx){return cl(1+Math.floor(t*(mx||5)+r()*.9),1,mx||5)};
var AUP=function(m,d,x){return T(m,d,function(r,t){return Object.assign({board:1+Math.floor(r()*100),ace:pk(r,['high','low']),undo:by(t,[99,10,5,3]),hl:t<.5,auto:t<.35,need:NEED(t,r,3)},x?x(r,t):{})})};
TPL.acesup=[AUP('quick',.08),AUP('six',.12),AUP('any',.16),AUP('five',.2),AUP('res2',.24),AUP('duel',.28),AUP('res1',.32),AUP('color',.36),AUP('twins',.4),AUP('classic',.44),AUP('kings',.5),AUP('short',.56),AUP('drip',.62),AUP('three',.75),AUP('double',.85)];
TPL.gin=[T('match',.1,function(r,t){return{target:pk(r,[25,50]),ai:'normal',need:1}}),T('match',.4,function(r,t){return{target:pk(r,[50,75,100]),ai:'normal',need:t>.5?2:1}}),T('match',.7,function(r,t){return{target:pk(r,[75,100,150]),ai:'hard',need:t>.8?3:2}}),T('match',.95,function(r,t){return{target:150,ai:'hard',need:3}})];
TPL.oldmaid=[T('match',.2,function(r,t){return{need:NEED(t,r,6)}}),T('match',.6,function(r,t){return{need:NEED(t*1.2,r,7)}}),T('match',.9,function(r,t){return{need:cl(3+Math.floor(t*4),4,8)}})];
TPL.gofish=[T('match',.15,function(r,t){return{hand:7,ai:'normal',need:NEED(t,r,3)}}),T('match',.45,function(r,t){return{hand:pk(r,[5,7]),ai:'normal',need:NEED(t,r,4)}}),T('match',.8,function(r,t){return{hand:5,ai:'hard',need:NEED(t,r,5)}})];
TPL.war=[T('match',.2,function(r,t){return{speed:'fast',need:NEED(t,r,3)}}),T('match',.6,function(r,t){return{speed:'fast',need:NEED(t,r,5)}}),T('match',.9,function(r,t){return{speed:'fast',need:cl(3+Math.floor(t*3),3,6)}})];
var BD=function(m,d,x){return T(m,d,function(r,t){return Object.assign({opp:'cpu',lvl:by(t+d*.3,[1,1,2,2,3]),side:pk(r,[0,1]),need:t>.75?2:1},x?x(r,t):{})})};
TPL.checkers=[BD('mini',.1),BD('race',.18),BD('under',.22),BD('casual',.3,function(r){return{force:'off',hl:true}}),BD('american',.4,function(r){return{force:pk(r,['off','on']),hl:r()<.6}}),BD('pool',.5),BD('russian',.6,function(r){return{force:'on'}}),BD('brazilian',.7,function(r){return{force:'on',hl:false}}),BD('intl',.8,function(r){return{force:'on'}}),BD('giveaway',.9)];
TPL.chess=[BD('kqk',.05,function(r){return{side:0,hl:true,autoq:true}}),BD('krk',.12,function(r){return{side:0,hl:true,autoq:true}}),BD('qodds',.22),BD('prace',.32),BD('hill',.45),BD('three',.5),BD('standard',.55,function(r,t){return{hl:t<.7}}),BD('c960',.65),BD('anti',.72),BD('horde',.82,function(r){return{side:pk(r,[0,1])}}),BD('standard',.95,function(r){return{hl:false}})];
TPL.chinese=[BD('quick',.1),BD('sprint',.2),BD('under',.25),BD('race5',.32),BD('super',.42),BD('classic',.5),BD('walls',.55),BD('three',.62),BD('four',.7),BD('six',.8)];
var CAS=function(m,d,x){return T(m,d,function(r,t){var st=by(t,[2500,1000,1000,500,500]),mult=1.12+t*.85+r()*.1,goal=Math.round(st*mult/50)*50;return Object.assign({start:st,speed:.5,goal:goal},x?x(r,t):{})})};
TPL.blackjack=[CAS(0,.1),CAS(1,.2),CAS(6,.3),CAS(7,.35),CAS(8,.4),CAS(9,.45),CAS(2,.5),CAS(3,.6),CAS(4,.65),CAS(5,.75),CAS(10,.85)];
TPL.slots=[CAS(0,.1),CAS(4,.25),CAS(1,.3),CAS(2,.4),CAS(3,.5),CAS(5,.6),CAS(6,.8)];
TPL.holdem=[CAS(0,.1),CAS(8,.2),CAS(3,.3),CAS(5,.4),CAS(7,.45),CAS(1,.5),CAS(9,.55),CAS(6,.62),CAS(4,.7),CAS(10,.8),CAS(2,.9)];
TPL.omaha=[CAS(0,.1),CAS(8,.2),CAS(3,.3),CAS(1,.4),CAS(5,.45),CAS(7,.5),CAS(4,.55),CAS(6,.65),CAS(9,.72),CAS(10,.8),CAS(2,.88)];
TPL.draw=[CAS(0,.1),CAS(1,.2),CAS(2,.25),CAS(4,.3),CAS(5,.4),CAS(6,.45),CAS(7,.5),CAS(8,.55),CAS(10,.65),CAS(3,.75),CAS(9,.85)];
TPL.stud=[CAS(0,.1),CAS(3,.2),CAS(4,.3),CAS(10,.4),CAS(2,.5),CAS(6,.55),CAS(7,.6),CAS(8,.7),CAS(1,.75),CAS(9,.85),CAS(5,.9)];
function choose(tp,r,t,boss){var tt=cl(t+(r()-.5)*.25+(boss?.22:0),0,1),c=tp.filter(function(x){return Math.abs(x.d-tt)<=.3});if(!c.length)c=tp;var w=c.map(function(x){return 1.3-Math.abs(x.d-tt)}),tot=0;w.forEach(function(x){tot+=x});var k=r()*tot;for(var i=0;i<c.length;i++){k-=w[i];if(k<=0)return c[i]}return c[c.length-1]}
var WN2=['Training Grounds','Rival Alley','Steel Gate','Storm Bridge','Emerald Vault','Ember Keep','Midnight Market','Silver Summit','Champion\u2019s Hall','Legend\u2019s Peak'];
function levelDef(adv,n){
  var A0=advOf(adv)||ADVS[0];n=cl(Math.round(n)||1,1,500);var r=mul(H(adv+':'+n)),v2=A0.v2,t=(n-1)/499,boss=n%10===0,fin=n===500,g=A0.g;
  if(v2){var run=Math.floor((n-1)/100),pos=((n-1)%100)/99;t=cl(pos*.72+run*.075+.03,0,1)}
  if(g==='grab'){var pool=v2?G22:G7;g=pool[Math.floor(r()*pool.length)];var pg=pool[Math.floor(mul(H(adv+':'+(n-1)))()*pool.length)];if(n>1&&g===pg)g=pool[(pool.indexOf(g)+1+Math.floor(r()*(pool.length-1)))%pool.length]}
  var tp=choose(TPL[g],r,t,boss||fin),ex=tp.f(r,t),st=Object.assign({},BASE[g],ex),need=ex.need||1,goal=ex.goal||0;
  delete st.need;delete st.goal;st.mode=tp.m;
  var lines=[];if(need>1)lines.push(LB.need(need));
  SHOW[g].filter(function(k){return k in ex}).forEach(function(k){var f=LB[k],s2=f?f(ex[k],st,g):null;if(s2)lines.push(s2)});
  var md=(MD[g]&&MD[g][tp.m])||(W.__MDX&&W.__MDX[g]&&W.__MDX[g][tp.m])||[String(tp.m),''],star=cl(Math.ceil((tp.d*.6+t*.5+(boss?.15:0))*5),1,5),w=Math.floor((n-1)/50),gm=GM[g];
  return{adv:adv,n:n,g:g,st:st,need:need,goalChips:goal,mode:tp.m,modeName:md[0],modeDesc:md[1],lines:lines,stars:star,boss:boss,fin:fin,world:w,worldName:(v2?WN2:WN)[w],v2:v2,ic:gm[1],c:gm[2],goal:goal?'Grow your chips to $'+goal.toLocaleString():gm[3],gname:gm[0]}
}
return { GM, ADVS, levelDef, encode, decode, P, saveP, done, advOf };
})();
