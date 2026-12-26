// The second turning (levels 82 to 162): the river has moved again, and the friends
// you made on the first journey remember you. Each entry is keyed by the first-journey
// level that the second-journey level revisits.

export const TURNING = [
  "The river turned again in the night. Before you settle, you walk the valley once more to see how your friends weathered it. The woods come first.",
  "The old trail marks have washed off the reeds. Somebody has to remember the way, and it turns out that somebody is you.",
  "Word has run ahead of you. They say Eren has been counting clouds again, waiting to see if you would come.",
  "No letter came from the Redleaf hamlet, which worries you more than a bad one would.",
  "Snow came early to the high country. A certain hare may not have noticed in time.",
  "Oru sends word: the lake has found a seventh season, and he does not care for it.",
  "Below ground, storms arrive late. You go down to meet this one before it does.",
  "The long road again. This time you know where every fork goes, and who lives at the end of it.",
  "The home coast has changed shape once more. You know now that this is what coasts do. Finish the round.",
];

export const ERRANDS = {
  7: { npc:"mira", need:{reed:3},
    obj:"Visit Mira again. Bring 3 reed fibers to patch your cloak.",
    jr:"The cloak I made has worn thin at the shoulder. Mira noticed before I did.",
    ask:["Mira|Turn around. ...There. Worn right through at the shoulder. You've been sleeping in it.",
      "Mira|Three reeds. You know which ones. You made it, so you can mend it."],
    done:["Mira|Look at that. You didn't need me to show your hands where to go.",
      "Mira|That's the whole trade, you know. One day someone asks you, and you show them."] },
  12: { npc:"tovan", need:{foxglove:3}, reward:{remedy:2},
    obj:"Tovan's shelves are bare. Bring him 3 foxglove sprigs.",
    jr:"Tovan gave away every remedy he had when the river turned. Typical.",
    ask:["Tovan|My favorite clover-stepper! Shh. It's forgiven you.",
      "Tovan|I gave every bottle away when the river came up. Three foxglove and I can start again."],
    done:["Tovan|Three, and your tongue still the right colour. I taught you well.",
      "Tovan|Two bottles for the road. The road being what it is lately."] },
  29: { npc:"eren",
    obj:"Find Eren on the rise and tell him how you have been.",
    jr:"Eren asked how I was before he mentioned a single loose stone.",
    ask:["Eren|Stop. Right there. ...No, the stone's fine. I wanted to look at you.",
      {choice:[
        {t:"I walk differently now.", next:["Eren|You do. Into the wind instead of at it. I noticed from the bottom of the hill."]},
        {t:"I still get shoved about.", next:["Eren|So do I. The trick was never standing still. It's getting up with good manners."]},
      ]}],
    done:["Eren|Right. Carry on. Step left. Habit."] },
  30: { npc:"orchard", need:{fruit:6}, reward:{broth:2},
    obj:"Hesk's trees are bare again. Bring 6 windfall apples.",
    jr:"The same wind, the same bare trees. Hesk laughed about it this time.",
    ask:["Hesk|You! The pie hero. Don't get ideas, the pies were lopsided.",
      "Hesk|Wind stripped us again. Six apples keeps the little ones till market."],
    done:["Hesk|Six. And not one you sat on. We're getting somewhere.",
      "Hesk|The children planted two pips from last time. Come see them in ten years."] },
  35: { npc:"eren",
    obj:"Sit with Eren at the high meadow camp.",
    jr:"The same fire. I counted the clouds with him this time.",
    ask:["Eren|You came in on the fourteenth cloud last time. Today it was the third.",
      "Eren|Either you're faster or I've stopped starting early. Sit."],
    done:["Eren|There. That's all I wanted from the day."] },
  40: { multi:true, obj:"Check on Pella, Dov and Old Wenna.", jr:"Nobody at the hamlet had written because nobody was in trouble." },
  49: { npc:"storyteller",
    obj:"Yarrow wants a story from you this time.",
    jr:"Yarrow listened the way the spring does, without hurrying me.",
    ask:["Yarrow|No. Sit. This time you tell one.",
      {choice:[
        {t:"The one about the gull in the net.", next:["Yarrow|Ah. A story where the hero wins by slowing down. Those are rare. Keep it."]},
        {t:"The one about the storm.", next:["Yarrow|Told without a villain. Good. It took me forty years to manage that."]},
        {t:"The one I haven't finished.", next:["Yarrow|The best kind. Leave the hole in it. Somebody will need the room."]},
      ]}],
    done:["Yarrow|I'll be telling that one. I'll make you taller."] },
  51: { npc:"hurt_hare", need:{berry:3},
    obj:"A hare you know is back. Bring 3 sweetberries.",
    jr:"The hare came straight to me. It was thin, and it knew who carries berries.",
    ask:["|A familiar hare, one leg a little crooked. It doesn't flinch this time. It looks at your pockets."],
    done:["|It eats from your hand. Two smaller hares wait behind the stone, pretending not to know you."] },
  57: { npc:"nim", need:{kite:4}, reward:{tea:2},
    obj:"Nim's kites are loose again. Boat out and bring back 4.",
    jr:"Nim is taller. The kites are no better tied.",
    ask:["Nim|You came back! I grew. Did you notice? This much.",
      "Nim|So the kites got out again. It's not my fault. Mostly. Four of them."],
    done:["Nim|All four! Oru says my arms are only half aspirational now.",
      "Nim|I'm going to fetch the next lot myself. You can watch."] },
  61: { npc:"oru",
    obj:"Look in on Oru at the boathouse.",
    jr:"A seventh season. Oru has not named it. He says names encourage them.",
    ask:["Oru|Sit or work. ...You can sit. You've done the work.",
      "Oru|Seventh season. Came with the new water. I'm not naming it. Names encourage them."],
    done:["Oru|Good to have you in the doorway. Don't tell anyone I said that."] },
  73: { npc:"mira_r9",
    obj:"Climb up into daylight. Someone is waiting on the road, again.",
    jr:"Mira waited on the same stretch of road. She brought a stool this time.",
    ask:["Mira|I brought a stool. Last time my knees had opinions.",
      "Mira|No speeches. You went to check on everybody. I came to check on you."],
    done:["Mira|There. Checked. Off you go."] },
  80: { npc:"shore_blue",
    obj:"Return to the shore. Aster is there.",
    jr:"Aster was at the tree. Neither of us pretended it was chance.",
    ask:["Aster|I carved a new one. 'Turn here', and under it, smaller, 'then come back'.",
      {choice:[
        {t:"The valley looks after itself.", next:["Aster|It does, when enough people go and look. You've just been round looking."]},
        {t:"I'll keep walking it with you.", next:["Aster|Then I'd better bring more food. Small storm grew."]},
      ]}],
    done:["Aster|Off with you. The tide's nearly right."] },
};

// The traveller in the blue coat, met along the second journey.
export const ASTER_AGAIN = ["Aster|Twice round. I only managed it once, and it took me years.",
  "Aster|I've been re-cutting my old marks. Some of yours are beside them now.",
  "Aster|Don't stop on my account. I'll be along. This time you know that I will."];

// Second visits to people who only need finding again.
export const AGAIN = {
  pella: ["Pella|The kiln's still going. Forty pots! Three of them are excellent."],
  vendor: ["Dov|You again. Good. Trade's slow when everyone is busy mending roofs.", {choice:[{t:"Trade", do:g=>g.shop()},{t:"Goodbye", next:[]}]}],
  elder: ["Wenna|The creek came up to the second step. We had tea and watched it. Then it went home."],
  trav_a: ["Brisk|I found my house. The sea was right where I left it. I came back to tell someone, and you'll do."],
  trav_b: ["Lowe|My sister found my letter. She's annoyed, which means she's well."],
  trav_c: ["Pipkin|Grandad's awake! Now he won't stop walking. You can't win."],
};

// The scene for an NPC on a second-journey level, or null for their usual talk.
export function secondVisit(game, id, ITEMS){
  const L = game.L, M = game.M, run = game.run, E = ERRANDS[L.src];
  if (id === "blue") return ASTER_AGAIN.slice();
  const met = () => { run.flags["again_"+L.n+"_"+id] = 1; };
  if (E && E.npc === id && !M.state.done) {
    const need = Object.entries(E.need || {});
    const short = need.filter(([k,n]) => (game.h.inv[k]||0) < n);
    const intro = M.state.asked ? [] : E.ask;
    M.state.asked = true;
    if (short.length) {
      const left = short.map(([k,n]) => (n-(game.h.inv[k]||0))+" more "+ITEMS[k].name).join(", ");
      return [...intro, "|Still needed: "+left+"."];
    }
    return [...intro, {do:g => { met(); for (const [k,n] of need) g.take(k,n); for (const k in E.reward||{}) g.give(k,E.reward[k]); g.xp(25); g.objDone(); }}, ...E.done];
  }
  if (AGAIN[id]) return [...AGAIN[id].slice(0,1), {do:met}, ...AGAIN[id].slice(1)];
  return null;
}
