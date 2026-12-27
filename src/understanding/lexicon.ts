import type { MoodId } from './types';

/**
 * Concepts, not sentences. Each entry is a word or short phrase:
 *   tir*      any token that starts with "tir"
 *   a|b       either token in this position
 *   word:1.5  a custom weight
 * Longer phrases are matched first and use up their tokens, so "cold coffee" is not also "cold".
 * Apostrophes are removed before matching ("don't" is "dont").
 */
export const LEXICON: Record<Exclude<MoodId, 'curious'>, string> = {
  hello: `hi:.7, hey:.7, hello:.8, heya, heyy, hiya, yo:.6, sup, wassup, whats up, namaste, namaskar, how are you, how r u, kaise ho, kaisi ho, kya haal, kya hal, kaise hain, नमस्ते, हैलो, कैसे हो, कैसी हो`,
  tired: `tired, tiring, exhaust*, drained, worn out, burnt out:1.4, burned out:1.4, burnout, knackered, wiped out, no energy:1.6, zero energy:1.6, low energy, out of energy, low battery:1.4, battery low, running on empty:1.5, dead tired:1.6, cant even move, fatigue*, sluggish, weary, long day, need a break, need rest, need to rest, thak*, thaka*, thakaan, thakan, thaki, himmat nahi:1.2, energy nahi:1.6, jaan nahi:1.3, थक*, थकान, थका*, थकी`,
  sleepy: `sleepy, sleep:1.1, asleep, sleeping, nap, naptime, snooz*, drowsy, dozing, dozed off, yawn*, go to bed, going to bed, my bed, eyes closing, cant keep my eyes open:1.8, eyes are closing, need my pillow, neend:1.2, nind:1.2, nindiya, sona hai:1.3, sone ja*, so jau, so jaun, soja, so jao, neend aa rahi:1.6, nind aa rahi:1.6, नींद:1.3, सोना है:1.4, सोने, सो जा*`,
  happy: `happy, happi*, glad, joy*, delighted, cheerful, great day, good day, best day:1.4, feeling good, feel good, feeling great, feel great, wonderful, lovely:.8, awesome:.9, amazing:.9, fantastic, good mood, great:.6, good:.4, nice:.5, yay:1.1, not bad:1.2, so good, on cloud nine, over the moon:1.4, smil*, khush*, mast, maza, mazaa, maja, badhiya, accha lag raha, bahut accha:1.2, bohot accha:1.2, mood accha:1.4, acha lag raha, खुश*, मज़ा, मजा, बढ़िया, अच्छा लग`,
  excited: `excited, exciting, excitement, hyped, pumped, thrilled, cant wait:1.8, can not wait:1.8, cannot wait:1.8, lets go:1.5, lets goo:1.5, lesgo:1.3, woo*, stoked, buzzing, weekend, party, vacation, holiday*, finally:.6, lit:.8, thats sick:1.6, so sick bro, fully charged, wide awake, full of energy:1.7, dying to:1.4, omg yes:1.3, chalo:.6, maza aayega, utsahit, उत्साहित, छुट्टी`,
  love: `i love you:2.2, love you:2, love u:2, luv u:2, luv ya:2, ily:2, ilysm:2.2, love:.9, loved:.8, in love:1.8, adore, crush:1.1, my heart, sweetheart, darling, babe:.8, kiss*, hug*, cuddl*, romantic, marry me:1.8, date night, valentine*, you are cute, pyaar:1.4, pyar:1.4, mohabbat, ishq, tumse pyaar:2, i love|luv u:2, dil:.6, jaan:.7, jaanu, प्यार:1.6, मोहब्बत, इश्क`,
  miss: `miss you:2.2, miss u:2.2, missing you:2.2, missing u:2.2, miss ya:2.2, imy:2, miss him|her|them|home|mom|dad|mum|us|my|those|that|the|this:1.6, missed you:2, missing home:1.8, homesick:1.8, wish you were here:2.2, long distance, come back:.9, nostalg*, yaad:1.3, yaad aa rahi:2, yaad aati:2, yaad aa raha:2, याद:1.5, याद आ`,
  sad: `sad, nothing makes me happy:2.2, nothing helps:1.3, sadness, saddest, unhappy:1.3, cry, crying, cried, tear, tears, heartbroken:1.6, heartbreak, broke up:1.5, breakup:1.4, broken heart:1.6, depress*, down:.5, feeling down:1.4, feeling low:1.4, feel low:1.3, lonely:1.3, alone:.9, hurt:.8, hurts:.8, upset, miserable, gloomy, disappointed, devastat*, hopeless, awful:.8, terrible:.8, worst day:1.3, bad day:1.3, blue:.4, failed:.9, lost my:1, passed away:1.8, died:1.3, grief, sucks:.7, dukhi:1.3, udaas:1.3, udas:1.3, dukh, rona, ro raha, ro rahi, rona aa raha:1.6, dil toot*:1.6, akela*, bura lag, mood off:1.4, दुखी:1.4, उदास:1.4, रोना, अकेला*, दुख`,
  angry: `angry, anger, mad:.9, mad at:1.4, furious:1.4, rage*, raging, pissed:1.3, annoy*, irritat*, frustrat*, hate:1, hate you:1.3, fed up:1.4, sick of:1.5, im sick of:2.2, i am sick of:2.2, sick and tired of:2, tired of your|this|his|her|their|my|people|being:1.5, had enough:1.2, shut up:1.2, livid, ugh:.7, wtf:.9, how dare:1.4, pisses me off:1.6, pagal kar, gussa:1.4, gusse, gussaa, dimag kharab:1.5, dimaag kharab:1.5, chup:.8, nafrat, chidh, गुस्सा:1.5, नफरत, चिढ़`,
  hungry: `hungry, hangry:1.3, hunger, starv*, famished, food:1, eat:.8, eating:.8, ate:.6, lunch, dinner, breakfast:.9, snack*, pizza:1.1, burger*, noodle*, ramen, pasta, taco*, fries, sushi, cake:.5, chocolate, ice cream, donut*, doughnut*, cook*:.8, biryani:1.2, momo*, samosa*, maggi, paneer, dosa, roti, order in, bhook:1.4, bhukh:1.4, bhookh:1.4, bhooka, bhookha, bhukha, khaana:1.1, khana:1.1, khaya, kha raha, kha rahi, भूख:1.5, खाना:1.2, tummy rumbling, stomach is growling:1.6`,
  coffee: `coffee:1.4, cold coffee:1.8, iced coffee:1.8, hot coffee:1.8, need coffee:2, need caffeine:2, caffeine:1.4, espresso:1.4, latte:1.4, cappuccino:1.4, mocha, chai:1.4, tea:1, matcha:1.2, coffee chahiye:2, chai chahiye:2, chai pilao:2, कॉफी:1.5, कॉफ़ी:1.5, चाय:1.5`,
  bored: `bored:1.2, boring:1.2, boredom, nothing to do:1.6, so dull, dull:.8, meh:1, monoton*, same old, killing time, entertain me:1.4, bore ho, bore:1, bor ho, kuch karne ko nahi:1.5, timepass, बोर:1.3`,
  rain: `rain:1.2, raining:1.4, rainy:1.3, drizzl*, pouring:1.2, downpour, monsoon, storm*, thunder*, lightning, umbrella, baarish:1.5, barish:1.5, baarishh, barsat, बारिश:1.6, cloudy, clouds`,
  morning: `good morning:2.2, gm:1.4, gud morning:2.2, morning:1, sunrise:1.4, woke up:1.3, just woke up:1.8, wakey, rise and shine:2, suprabhat:2, subah, shubh prabhat:2.2, uth gaya, uth gayi, सुप्रभात:2, शुभ प्रभात:2.2, सुबह`,
  night: `good night:2.2, goodnight:2.2, gn:1.5, gud night:2.2, night night:2, nighty, sweet dreams:2, midnight, late night, moon:.9, moonlight, stars:.8, tonight:.4, cant sleep:1.7, can not sleep:1.7, insomnia:1.4, shubh ratri:2.2, shubhratri:2.2, raat, neend nahi:1.7, nind nahi:1.7, शुभ रात्रि:2.2, रात, चांद, चाँद`,
  stressed: `stress*:1.4, overwhelm*:1.5, anxi*:1.4, panic*:1.3, pressure, deadline*:1.3, too much work:1.5, so much work, so much to do:1.5, exam*:1.1, worried, worry, worrying, nervous, overthink*:1.3, freaking out:1.4, losing my mind:1.5, cant handle:1.4, cant cope:1.4, cant focus, burning out, swamped, chaos, chaotic, running late, missed the|my bus|train|flight|deadline|call:1.8, missed my:1.2, tension:1.3, pareshan:1.3, paresaan, pareshaan:1.3, chinta, ghabra*, bahut kaam, itna kaam, तनाव, परेशान:1.4, टेंशन:1.4, चिंता`,
  calm: `calm:1.2, calmer, peace:1.1, peaceful:1.3, relax*:1.2, chill:1, chilling, zen, serene, breathe, breathing, meditat*, cozy, cosy, quiet:.7, tranquil, no worries:1.4, no problem:1.2, its okay:1, its ok:1, all good:1.1, at ease, sukoon:1.5, shanti:1.3, shaanti, aaram:1.1, aram, सुकून:1.5, शांति:1.4, आराम`,
  birthday: `birthday:1.8, bday:1.8, happy birthday:2.8, happy bday:2.8, hbd:2.4, b day, my birthday:2.6, turning <n>, turned <n>, janamdin:2, janmdin:2, janmadin:2, anniversary:1.4, जन्मदिन:2.4, सालगिरह`,
  laugh: `haha*:1.4, hehe*:1.2, hahah*:1.4, ahaha*:1.4, lol:1.3, lolol*:1.3, lmao*:1.5, lmfao*:1.5, rofl:1.5, funny:1.1, hilarious:1.4, laugh*:1.1, joke*:.9, im dead:1.5, i am dead:1.4, dying of laughter:2.2, dying laughing:2.2, cant stop laughing:2.4, crying laughing:2.4, crying of laughter:2.4, cracking me up, killing me lol, mazak, mazaak, hasi, hans hans, has has ke:1.6, hasna, हाहा*:1.5, हंसी, हँसी, मज़ाक`,
  confused: `confus*:1.4, dont understand:1.6, do not understand:1.6, dont get it:1.6, didnt get it:1.5, makes no sense:1.6, make sense:.2, doesnt make sense:1.6, no idea:1.3, no clue:1.3, lost:.6, huh:1.1, wait what:1.5, wdym:1.4, what do you mean:1.5, puzzled, baffled, idk:1, i dont know:1.1, not sure:1.1, samajh nahi:1.8, samaj nahi:1.8, samajh ni:1.7, kya matlab:1.5, kuch samajh nahi:2, pata nahi:1.2, uljhan, समझ नहीं:1.8, पता नहीं:1.3, क्या मतलब`,
  cold: `cold:1.1, freez*:1.4, frozen, chilly:1.3, shiver*:1.4, brr*:1.5, snow*:1.3, winter, icy, frost*, thand:1.4, thandi:1.3, thanda, thand lag rahi:2, sardi:1.4, sardiyan, ठंड*:1.6, ठण्ड*:1.6, सर्दी:1.4`,
  hot: `hot:.9, so hot, boiling:1.3, melting:1.4, sweat*:1.2, heatwave:1.6, heat:1.1, humid:1.2, scorching:1.5, summer:.8, roasting, sunny:1, garmi:1.5, garam:1, dhoop, pasina, गर्मी:1.6, गरमी:1.6, धूप`,
  scared: `scared:1.3, heard a noise:1.6, strange noise:1.6, scary:1.2, afraid:1.2, terrif*:1.4, horror, ghost*, spooky, creepy, fear, frightened, nightmare*:1.3, haunted, spider*:.9, darr:1.3, dar lag:1.8, darr lag:1.8, dar raha, dar rahi, bhoot:1.4, डर*:1.5, भूत`,
  surprised: `wow:1.2, omg:1.2, oh my god:1.4, oh my gosh:1.4, whoa:1.3, woah:1.3, no way:1.4, what:.3, seriously:.7, shocked:1.4, shocking, unbelievable:1.3, cant believe:1.5, surpris*:1.3, unexpected, plot twist:1.5, are you serious, sach mein:.9, sachi, arre:.7, kya baat:1.2, अरे:.8, क्या बात`,
  proud: `proud:1.4, i did it:1.8, we did it:1.8, i won:1.8, we won:1.8, won:.9, passed my|the:1.5, passed:.9, promot*:1.6, got the job:2, got into, got accepted:1.8, graduat*:1.6, nailed it:1.7, achieved, achievement, victory, champion*, crushed it:1.7, killed it:1.6, finished my:1.1, got selected:1.6, first place:1.6, jeet gaya:1.7, jeet gaye:1.7, jeet gayi:1.7, pass ho gaya:1.7, pass ho gayi:1.7, ho gaya select, brave, गर्व, जीत*:1.5`,
  grateful: `thank*:1.4, thx:1.3, tysm:1.6, ty:1, grateful:1.6, thankful:1.6, appreciat*:1.4, blessed:1.3, means a lot:1.6, you are the best:1.4, youre the best:1.4, shukriya:1.6, dhanyavaad:1.6, dhanyawad:1.6, meherbani, धन्यवाद:1.7, शुक्रिया:1.7`,
  sick: `im sick:1.7, i am sick:1.7, feeling sick:1.8, feel sick:1.7, sick:.9, ill, unwell:1.4, fever:1.5, flu:1.4, headache:1.5, migraine:1.5, cough*:1.3, sneez*:1.3, sore throat:1.6, stomach ache:1.6, throwing up, vomit*, nauseous, i have a cold:2.2, caught a cold:2.2, bukhar:1.7, bukhaar:1.7, bimar:1.6, beemar:1.6, sar dard:1.6, sir dard:1.6, sar me dard:1.8, tabiyat kharab:1.8, tabiyat:1.2, zukaam, khansi, बुखार:1.7, बीमार:1.7, सिर दर्द, तबीयत`,
  music: `music:1.3, song*:1.2, sing, singing, danc*:1.2, playlist:1.3, concert:1.4, guitar, piano, spotify, karaoke, banger:1.2, this beat, vibe*:.7, headphones, gaana:1.4, gana:1.2, gaane:1.4, gaane sun*:1.6, nach*:1.1, naach*:1.2, गाना:1.4, गाने, नाच*, संगीत`,
  nature: `grass:1.3, touch some grass:2.4, touch grass:2.4, go outside:1.4, outside:.7, walk:.6, park:.8, garden*:1.2, flower*:1.2, tree*, forest, picnic, hike, hiking, camping, spring:.7, fresh air:1.5, butterfl*, ladybug, nature:1.1, ghumne:1, bahar chal*, phool, बाहर, फूल`,
  care: `kill myself:9, killing myself:9, end my life:9, ending my life:9, end it all:9, want to die:9, wanna die:9, wish i was dead:9, wish i were dead:9, better off dead:9, suicid*:9, self harm:9, hurt myself:9, hurting myself:9, cut myself:9, cutting myself:9, dont want to live:9, do not want to live:9, dont want to be alive:9, dont wanna live:9, no reason to live:9, dont want to exist:9, marna chaht*:9, mar jana chaht*:9, mar jau:9, mar jaun:9, jeena nahi:9, jina nahi:9, nahi jeena:9, khudkushi:9, aatmahatya:9, खुदकुशी:9, आत्महत्या:9, मरना चाह*:9, जीना नहीं:9`,
};

/** Phrases that would mislead single words. They use up their tokens and mean nothing. */
export const NEUTRAL = `not gonna lie, not only, never mind, nevermind, rain check, cool, a lot of, good luck, no cap, right now, hot take, hot topic, cold call, sleep on it, hands down, down for, down to, pain in the, dead line, break down, i would love to, would love to, how good, good idea, good evening, good afternoon, make up, one night, so jao na`;

export const EMOJI: [MoodId, string][] = [
  ['sleepy', '😴💤🥱🛌😪'], ['tired', '😩😫🫠😮‍💨🪫'], ['happy', '😊😀😃😄😁🙂☺😌🤗😺🌈✨'], ['excited', '🤩🎉🥳🎊🚀🔥🙌🪩'],
  ['love', '❤♥😍🥰😘💕💖💗💘💞💓💋🫶💑😻🩷💜💙💚🧡💛'], ['miss', '🥺💌'], ['sad', '😢😭😞😔☹🙁💔😿😥😟'], ['angry', '😡😠🤬👿💢😤🖕'],
  ['hungry', '🍕🍔🍟🌮🍜🍩🍪🍫🍣🍝🥞🍎🍦🤤😋🍽🥟🍛🌯'], ['coffee', '☕🍵🧋'], ['bored', '😑😐🙄🫥'], ['rain', '🌧☔⛈🌦🌩☁⚡'],
  ['morning', '🌅🌄☀🐓🌞'], ['night', '🌙🌛🌜🌚🌃🌌⭐🌟🌝'], ['stressed', '😰😓😵😖😣🤯'], ['calm', '🧘🕊🍃🪷'], ['birthday', '🎂🎈🎁🧁'],
  ['laugh', '😂🤣😆😹💀😝😜🤪'], ['confused', '😕🤔❓❔🤷😵‍💫🫤🧐'], ['cold', '🥶❄☃⛄🧊🧣'], ['hot', '🥵🌡🏖🌴'],
  ['scared', '😱😨👻🎃🕷😧'], ['surprised', '😮😲😳🙀🤭'], ['proud', '🏆🥇💪🎓🏅👑😎'], ['grateful', '🙏🙇🫡🤝'],
  ['sick', '🤒🤧🤢🤮😷🤕💊'], ['music', '🎵🎶🎧🎸🎤🎹💃🕺'], ['nature', '🌱🌿🌷🌸🌻🌳🐞🦋🏕🌼🌾🐝'], ['hello', '👋🙋'],
];

/** Things we can draw. */
export const THINGS: Record<string, string> = {
  dog: 'dog, dogs, puppy, doggo, pup, kutta, कुत्ता, 🐶, 🐕', cat: 'cat, cats, kitten, kitty, billi, बिल्ली, 🐱, 🐈',
  plane: 'flight, plane, airport, travel, travelling, traveling, trip, fly, flying, paris, goa, tokyo, london, ghumne, ✈',
  book: 'book, books, read, reading, study, studying, homework, padhai, padhna, exam, 📚, 📖',
  ball: 'football, soccer, cricket, match, basketball, goal, ⚽, 🏀, 🏏', coin: 'money, salary, rich, broke, cash, paisa, paise, bucks, 💰, 💸, 🤑',
  phone: 'phone, call, calling, battery, instagram, reels, 📱', fish: 'fish, ocean, sea, beach, swim, swimming, samundar, 🌊, 🐟, 🐠',
  flower: 'flower, flowers, garden, phool, 🌸, 🌷, 🌻', star: 'space, rocket, universe, 🚀, ⭐', note: 'song, guitar, 🎸', laptop: 'code, coding, laptop, computer, bug, meeting, office, work, kaam, 💻',
  pizza: 'pizza, 🍕', donut: 'donut, donuts, 🍩', burger: 'burger, burgers, 🍔', ramen: 'ramen, noodles, maggi, 🍜', gift: 'gift, present, christmas, 🎁, 🎄',
};

export const NEGATORS = new Set('not no never dont doesnt didnt isnt arent wasnt werent aint cant cannot wont without neither nor hardly barely nahi nahin nhi nai ni na mat bina नहीं नही ना मत बिना'.split(' '));
/** Hindi puts "not" after the feeling: "main thaki nahi hu". */
export const POST_NEGATORS = new Set('nahi nahin nhi nai नहीं नही'.split(' '));
export const TURNS = new Set('but however though although yet lekin magar par but, लेकिन मगर पर'.split(' '));
export const PAST = new Set('was were yesterday earlier used tha thi the_ kal था थी कल'.split(' '));
export const MORE = new Set('so very really super extremely too totally absolutely insanely freaking fucking damn bahut bohot bohut bhot boht itna itni kitna kitni ekdum zyada bht sooo बहुत इतना इतनी बेहद'.split(' '));
export const LESS = new Set('bit little slightly kinda kind somewhat sorta thoda thodi halka थोड़ा थोड़ी'.split(' '));
export const HINGLISH = new Set('hai hain hu hoon hun ho raha rahi rahe gaya gayi gya mujhe mera meri main mein tum aap yaar bhai kya kyu kyun nahi nahin aaj kal bahut bohot bhot kuch acha accha ka ki ko se toh bhi abhi lag kar karo kaise kaisi chahiye'.split(' '));

/** What "not X" leans towards. */
export const OPPOSITE: Partial<Record<MoodId, MoodId>> = {
  tired: 'excited', sleepy: 'excited', happy: 'sad', excited: 'bored', love: 'sad', sad: 'calm', angry: 'calm', stressed: 'calm',
  hungry: 'calm', bored: 'happy', scared: 'proud', sick: 'happy', confused: 'calm', calm: 'stressed', laugh: 'bored', proud: 'sad', cold: 'calm', hot: 'calm', miss: 'calm',
};
