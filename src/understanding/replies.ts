import type { Lang, MoodId, Reading } from './types';

/** Nim's own words, for when Claude is not reachable. [English..., | Hinglish | Hindi] */
const SAY: Record<MoodId, [en: string[], hg: string, hi: string]> = {
  hello: [['Oh! You’re here. I practised my wave.', 'Hi hi hi. What kind of day is it?'], 'Arre, aa gaye! Kaisa chal raha hai din?', 'अरे, आ गए! दिन कैसा चल रहा है?'],
  tired: [['Same. I’m basically a pancake now.', 'Put the day down. It’ll still be there tomorrow.', 'You’ve carried enough today.'], 'Bas, ab thoda ruk jao. Main bhi pancake ban gaya.', 'बस, अब थोड़ा रुक जाओ। मैं भी लेट गया।'],
  sleepy: [['zzz… sorry. I yawned so hard I closed.', 'Go. The pillow has been asking about you.'], 'So jao na. Takiya kab se wait kar raha hai.', 'सो जाओ ना। तकिया कब से इंतज़ार कर रहा है।'],
  happy: [['I felt that in my leaves!', 'Keep going, I’m bouncing.', 'This is my favourite colour on you.'], 'Yaar, main bhi uchhal raha hu!', 'वाह, मैं भी उछल रहा हूँ!'],
  excited: [['AAAA okay tell me everything', 'I can’t feel my feet. I don’t think I have feet.'], 'Areee batao batao, jaldi!', 'अरे जल्दी बताओ, सब कुछ!'],
  love: [['Oh. Oh no. My face did a thing.', 'Loving you back, at full volume.'], 'Uff. Mera dil abhi zor se dhadka.', 'उफ़। मेरा दिल ज़ोर से धड़का।'],
  miss: [['Distance is rude. Want to tell me about them?', 'Sending that across the sky for you.'], 'Yaad aana bhi pyaar hi hai. Unke baare mein batao?', 'याद आना भी प्यार ही है। उनके बारे में बताओ?'],
  sad: [['Come sit. There’s room under my cloud.', 'You don’t have to be okay for me.', 'I’m staying right here.'], 'Aao, mere paas baitho. Kuch bolna zaroori nahi.', 'आओ, मेरे पास बैठो। कुछ बोलना ज़रूरी नहीं।'],
  angry: [['GRRR. On your side. Who are we glaring at?', 'Good. Let it burn a bit. I brought marshmallows.'], 'Bolo kisko ghoorna hai. Main ready hu.', 'बोलो किसको घूरना है। मैं तैयार हूँ।'],
  hungry: [['I just ate a pizza that flew past. Your turn.', 'Feed yourself immediately. That’s an order from a blob.'], 'Pehle khaana, baaki sab baad mein.', 'पहले खाना, बाकी सब बाद में।'],
  coffee: [['Kettle’s on. I drew a tiny heart in the foam.', 'One warm cup, coming up slowly.'], 'Ek garma garam cup, abhi laya.', 'एक गरमा गरम कप, अभी लाया।'],
  bored: [['A tumbleweed just went by. It waved.', 'Quick, text me the strangest word you know.'], 'Chalo, koi ajeeb sa word bhejo. Dekhte hain kya hota hai.', 'चलो, कोई अजीब सा शब्द भेजो। देखते हैं।'],
  rain: [['Listen. It’s tapping on your message.', 'My umbrella fits two if one of us is a leaf.'], 'Baarish, chai aur tum. Pakode kaun layega?', 'बारिश, चाय और तुम। पकौड़े कौन लाएगा?'],
  morning: [['Good morning! I warmed the sky up for you.', 'Streeeetch. Okay. We can do today.'], 'Good morning! Suraj tumhare liye hi nikla hai.', 'सुप्रभात! सूरज तुम्हारे लिए ही निकला है।'],
  night: [['I’ll leave a few stars on for you.', 'Goodnight. I’ll guard the chat.'], 'Kuch taare on chhod raha hu. Aaram karo.', 'कुछ तारे जलते छोड़ रहा हूँ। आराम करो।'],
  stressed: [['Watch the knot. Breathe while it comes undone.', 'Just the next small thing. Not all of the things.'], 'Ek ek karke. Pehle ek lambi saans.', 'एक एक करके। पहले एक लंबी साँस।'],
  calm: [['Mmm. Let’s stay in this one a while.', 'Even my leaves went quiet.'], 'Kitna sukoon hai. Thodi der yahin rehte hain.', 'कितना सुकून है। थोड़ी देर यहीं रहते हैं।'],
  birthday: [['HAPPY BIRTHDAY! Blow out the candles, I’ll look away.', 'Cake first. Every other thought after cake.'], 'Happy birthday! Candles bujhao, wish maango!', 'जन्मदिन मुबारक! मोमबत्तियाँ बुझाओ!'],
  laugh: [['Stop, I’m losing my shape', 'HA. My sides. I only have the one side.'], 'Bas karo, pet dard ho raha hai!', 'बस करो, पेट दर्द हो रहा है!'],
  confused: [['I tilted my head. It didn’t help.', 'We can be lost together. I brought question marks.'], 'Mujhe bhi samajh nahi aaya. Phir se batao?', 'मुझे भी समझ नहीं आया। फिर से बताओ?'],
  cold: [['M-m-my hat is on. Is yours?', 'There’s snow on your message now. Sorry.'], 'Brrr. Razai mein ghus jao, abhi.', 'ब्रर्र। रज़ाई में घुस जाओ, अभी।'],
  hot: [['I am now mostly liquid.', 'Find shade. Bring me some.'], 'Main toh pighal gaya. Nimbu paani?', 'मैं तो पिघल गया। नींबू पानी?'],
  scared: [['I’m not hiding. These are just my hands.', 'Stay close. The ghosts look friendlier in pairs.'], 'Main dar nahi raha. Bas aankhein band hain.', 'मैं डर नहीं रहा। बस आँखें बंद हैं।'],
  surprised: [['WHAT. My eyebrows left my face.', 'Hold on, I need to sit. I am sitting. Go on.'], 'Kya?! Sach mein? Poora batao!', 'क्या?! सच में? पूरा बताओ!'],
  proud: [['Look at YOU. I got a tiny trophy out.', 'I’m telling every cloud I know.'], 'Kya baat hai! Trophy tumhari.', 'क्या बात है! ट्रॉफ़ी तुम्हारी।'],
  grateful: [['Keeping this one. It goes on the shelf.', 'Any time. I mean it, I live here.'], 'Arre, yeh toh dil mein rakh liya.', 'अरे, यह तो दिल में रख लिया।'],
  sick: [['Blanket, water, soup. I’ll do the worrying.', 'Rest up. If it gets worse, let a doctor take a look.'], 'Aaram karo, paani piyo. Theek na lage toh doctor ko dikhao.', 'आराम करो, पानी पियो। ठीक न लगे तो डॉक्टर को दिखाओ।'],
  music: [['The ground is dancing. I’m just standing on it.', 'Louder. My leaves can take it.'], 'Volume badhao, main naach raha hu!', 'आवाज़ बढ़ाओ, मैं नाच रहा हूँ!'],
  nature: [['Touched. A ladybug touched me back.', 'It smells like green out here.'], 'Ghaas pe nange pair. Best feeling.', 'घास पर नंगे पैर। सबसे अच्छा।'],
  curious: [['I shook that one and letters fell out.', 'Never felt that one before. Do it again?', 'Ooh. I’m going to think about that all afternoon.'], 'Hmm, yeh naya hai. Thoda aur batao?', 'हम्म, यह नया है। थोड़ा और बताओ?'],
  care: [[CARE('en')], CARE('hg'), CARE('hi')],
};
function CARE(l: Lang) {
  return l === 'en' ? 'I’m really glad you told me, and I’m taking it seriously. Are you safe right now? Please reach a person you trust, or a crisis line: findahelpline.com lists free ones by country. If you’re in danger now, call your local emergency number.'
    : l === 'hg' ? 'Achha kiya ki bataya, main ise seriously le raha hu. Kya tum abhi safe ho? Kisi apne ko abhi call karo, ya findahelpline.com par apne desh ki helpline dekho. Khatra ho toh turant emergency number par call karo.'
    : 'अच्छा किया कि बताया, मैं इसे गंभीरता से ले रहा हूँ। क्या तुम अभी सुरक्षित हो? किसी अपने को अभी फ़ोन करो, या findahelpline.com पर अपने देश की हेल्पलाइन देखो। ख़तरा हो तो तुरंत इमरजेंसी नंबर पर कॉल करो।';
}
let turn = 0;
export function localReply(r: Reading): string {
  const [en, hg, hi] = SAY[r.mood];
  return r.lang === 'hi' ? hi : r.lang === 'hg' ? hg : en[turn++ % en.length];
}

/** Things to try, by mood, so the suggestions can point at moods not found yet. */
export const TRY: [MoodId, string][] = [
  ['nature', 'touch some grass'], ['tired', 'I’m so tired…'], ['morning', 'I just woke up'], ['birthday', 'it’s my birthday'], ['coffee', 'I need coffee'],
  ['laugh', 'haha stop it'], ['hungry', 'bhook lagi hai yaar'], ['stressed', 'so many deadlines'], ['love', 'I love you'], ['rain', 'baarish ho rahi hai'],
  ['angry', 'I’m SO angry'], ['scared', 'I heard a noise'], ['cold', 'it’s freezing'], ['night', 'good night'], ['proud', 'I got the job!'], ['music', 'play my song'],
  ['confused', 'wait, what?'], ['sleepy', 'neend aa rahi hai'], ['hot', 'bahut garmi hai'], ['miss', 'I miss you'], ['surprised', 'no way!!'], ['bored', 'nothing to do'],
  ['calm', 'finally some peace'], ['happy', 'best day ever'], ['grateful', 'thank you, really'], ['sick', 'I have a fever'], ['excited', 'can’t wait!!'], ['sad', 'kinda sad today'], ['hello', 'hey Nim'], ['curious', 'pineapple submarine'],
];
