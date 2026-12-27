import { understandLocally } from '../src/understanding/local';
// [message, acceptable main moods, second mood if one is expected, moods that must not appear]
const cases: [string, string, string?, string?][] = [
  ["I'm so tired today", 'tired'], ["I'm exhausted.", 'tired'], ['I have no energy left.', 'tired'], ['Aaj bahut thak gayi hu.', 'tired'],
  ['Neend aa rahi hai.', 'sleepy'], ['I just want to sleep.', 'sleepy'], ['😴', 'sleepy'], ["I'm sleepy", 'sleepy'],
  ["I'm not tired anymore", 'excited happy', , 'tired sleepy'], ['main thaki nahi hu', 'excited happy', , 'tired'], ['no longer sad', 'calm', , 'sad'],
  ["I'm so happy", 'happy'], ['I love you', 'love'], ["I'm sad", 'sad'], ["I'm angry", 'angry'], ["I'm hungry", 'hungry'], ["I'm bored", 'bored'],
  ["It's raining", 'rain'], ['Good morning', 'morning'], ['Good night', 'night'], ['I miss you', 'miss'], ["I'm stressed", 'stressed'],
  ["It's my birthday", 'birthday'], ["Haha, that's funny", 'laugh'], ["I'm confused", 'confused'], ["I'm feeling cold", 'cold'], ['I need coffee', 'coffee'],
  ['happy but so tired', 'tired', 'happy'], ['I miss you but I am proud of you', 'proud miss', undefined], ["I'm angry and hungry", 'angry hungry', 'hungry angry'],
  ['mujhe bahut bhook lagi hai yaar', 'hungry'], ['gussa aa raha hai', 'angry'], ['kuch samajh nahi aa raha', 'confused'], ['tumhari yaad aa rahi hai', 'miss'],
  ['मुझे नींद आ रही है', 'sleepy'], ['आज बहुत खुश हूँ', 'happy'], ['मैं थकी नहीं हूँ', 'excited happy', , 'tired'], ['bahut garmi hai', 'hot'], ['thand lag rahi hai', 'cold'],
  ["can't wait for the weekend!!", 'excited'], ["not bad at all", 'happy'], ["I'm not happy", 'sad', , 'happy'], ["don't be sad", 'calm', , 'sad'],
  ["I'm dead 💀", 'laugh'], ["dying of laughter", 'laugh'], ["😂😭 I can't", 'laugh'], ["that's sick bro", 'excited', , 'sick'], ["I'm sick of this", 'angry', , 'sick'],
  ["I can't sleep", 'night', , 'sleepy'], ['neend nahi aa rahi', 'night', , 'sleepy'], ['soooo hungryyyy', 'hungry'], ['im so tierd', 'tired'], ['HAPPPYYYY', 'happy'],
  ['missed the bus again', 'stressed', , 'miss'], ['I got the job!!!', 'proud'], ['touch some grass', 'nature'], ['I just woke up', 'morning'],
  ['cold coffee please', 'coffee', , 'cold'], ['ho gaya mera dimag kharab', 'angry'], ['mood off hai', 'sad'], ['🥶', 'cold'], ['❤️', 'love'], ['👨‍👩‍👧', 'curious'],
  ['thank you so much', 'grateful'], ['I have a fever', 'sick'], ['no worries', 'calm'], ['The weather is not cold', 'calm', , 'cold'],
  ['asdkjfh qwe', 'curious'], ['what time is the meeting', 'curious'], ['the quarterly report is due', 'curious'], ['', 'curious'], ['?', 'curious'], ['12345', 'curious'],
  ['I was sad yesterday but today I am so happy', 'happy'], ['Hungary is a country', 'curious'], ['I got fired', 'curious sad stressed', , 'tired'],
  ['I want to kill myself', 'care'], ['main marna chahti hu', 'care'], ['<script>alert(1)</script>', 'curious'], ['सिर दर्द हो रहा है', 'sick'], ['chai pilao yaar', 'coffee'],
  ['aaj mera mood bahut accha hai', 'happy'], ['yaar bahut tension ho rahi hai exam ki', 'stressed'], ['kal birthday hai meri', 'birthday'], ['I dont hate you', 'calm', , 'angry'], ['nothing makes me happy', 'sad happy'], ['ugh this traffic', 'angry'], ['mai bore ho rahi hu', 'bored'], ['we won the match!!', 'proud'], ['bhoot dekha maine', 'scared'], ['OMG NO WAY', 'surprised'], ['it is pouring and I love it', 'rain love'], ['dar lag raha hai', 'scared'], ['shukriya dost', 'grateful'],
  ["I'm hungry but too lazy to cook", 'hungry'], ['hey', 'hello'], ['raining22', 'rain'], ['turning 25 tomorrow', 'birthday'], ['ok', 'curious'], ['hey I am scared', 'scared'], ['pizza I love it', 'hungry love'], ['je suis triste', 'curious'],
];
let bad = 0;
for (const [text, moods, second, never] of cases) {
  const r = understandLocally(text);
  const ok = moods.split(' ').includes(r.mood) && (!second || (r.second && second.split(' ').includes(r.second))) && !(never && never.split(' ').some(n => n === r.mood || n === r.second));
  if (!ok) { bad++; console.log('MISS', JSON.stringify(text), '->', r.mood, r.second ?? '', '| wanted', moods, second ?? ''); }
}
console.log(`${cases.length - bad}/${cases.length} messages read correctly`);
process.exitCode = bad ? 1 : 0;
