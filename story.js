/* Tiny Flyers: Story time. Short animated stories with a moral, in a swipe-up feed like short videos,
   but with a natural stop: after a few stories (3 by default, set in grown-up settings) comes a movement break.
   Each story is a few scenes of emoji actors on a painted stage, narrated by the voice, with captions.
   Scenes turn like pages. Tap a scene to skip ahead. Every line is [English, Hinglish, Tanglish]. */
{
const T = window.TF, $ = T.$, esc = T.esc;
const SEENK = 'tinyflyers.stories.v1';

// Actor: [emoji, x %, y %, size, animation, {to: [x, y] move, f: face right, d: delay s, t: move time s, z: layer, out: fade after move}]
const STORIES = [
 {id: 'crow', t: ['The Thirsty Crow', 'Pyaasa Kauwa', 'Thaagamaana Kaakkaa'], c: '🐦‍⬛', h: ['#ff8a00', '#ff2e63'],
  sc: [
   {bg: 'day', a: [['☀️', 82, 14, 18, 'spin'], ['🐦‍⬛', 10, 35, 22, 'fly', {to: [72, 30], f: 1}]],
    s: ['It was a hot, hot day. A crow was very, very thirsty.', 'Bahut garmi ka din tha. Ek kauwa bahut pyaasa tha.', 'Romba veyil adicha naal. Oru kaakkaavukku romba thaagamaa irundhuchu.']},
   {bg: 'desert', a: [['🌵', 20, 60, 22, 'sway'], ['🌵', 80, 64, 16, 'sway'], ['🐦‍⬛', 86, 30, 20, 'fly', {to: [16, 40]}]],
    s: ['He flew here and there, looking for water.', 'Woh paani dhoondhne idhar-udhar udta raha.', 'Thanni thedi ange inge parandhuchu.']},
   {bg: 'day', a: [['🏺', 50, 64, 28], ['🐦‍⬛', 76, 44, 20, 'hop'], ['💧', 50, 74, 6, 'bob']],
    s: ['At last he found a pot. But the water was right at the bottom!', 'Aakhir use ek matka mila. Par paani bilkul neeche tha!', 'Kadaisiyaa oru paanai kidaichudhu. Aanaa thanni adiyila dhaan irundhudhu!']},
   {bg: 'day', a: [['🏺', 50, 64, 28, null, {z: 60}], ['🐦‍⬛', 76, 42, 20, 'bob'], ['💡', 76, 18, 10, 'pop', {d: .3}],
     ['🪨', 50, 14, 8, null, {to: [50, 56], d: .9, t: .6, out: 1}], ['🪨', 50, 14, 8, null, {to: [50, 56], d: 2.1, t: .6, out: 1}], ['🪨', 50, 14, 8, null, {to: [50, 56], d: 3.3, t: .6, out: 1}]],
    s: ['The crow had an idea! He dropped pebbles into the pot, one by one.', 'Kauwe ko ek idea aaya! Usne ek-ek karke kankad matke mein daale.', 'Kaakkaavukku oru idea vandhuchu! Oru oru kallaa paanaiyila pottuchu.']},
   {bg: 'day', a: [['🏺', 50, 64, 28], ['💧', 50, 50, 10, 'pop'], ['🐦‍⬛', 64, 42, 20, 'bob'], ['✨', 36, 38, 9, 'spin']],
    s: ['Up, up, up came the water! The crow drank and drank. Ahh!', 'Paani upar, upar, upar aa gaya! Kauwe ne jee bhar ke paani piya.', 'Thanni mela, mela, mela vandhuchu! Kaakkaa nalla kudichudhu.']}],
  m: ['Don’t give up. Think hard, and you will find a way!', 'Haar mat maano. Socho, to raasta zaroor milega!', 'Vittudaadhe. Yosichaa vazhi kandippaa kidaikkum!'], me: '💡'},

 {id: 'hare', t: ['The Hare and the Tortoise', 'Khargosh aur Kachhua', 'Muyalum Aamaiyum'], c: '🐢', h: ['#16c55c', '#00a3ff'],
  sc: [
   {bg: 'field', a: [['🐇', 30, 62, 24, 'hop'], ['🐢', 68, 68, 22, 'bob']],
    s: ['Hare was very fast. Tortoise was very slow. “Let’s have a race!” laughed Hare.', 'Khargosh bahut tez tha. Kachhua bahut dheema tha. “Chalo race karte hain!” Khargosh hansa.', 'Muyal romba vegamaa odum. Aamai romba mella nadakkum. “Vaa, race vechukalaam!” nu Muyal sirichudhu.']},
   {bg: 'road', a: [['🏁', 90, 54, 14], ['🐇', 10, 62, 18, 'hop', {to: [64, 62], f: 1, t: 1.6}], ['🐢', 10, 74, 16, 'walk', {to: [22, 74], f: 1}]],
    s: ['Ready, set, go! Hare zoomed far ahead.', 'Ready, set, go! Khargosh tezi se aage nikal gaya.', 'Ready, set, go! Muyal vegamaa munnaadi poyiduchu.']},
   {bg: 'field', a: [['🌳', 60, 46, 34], ['🐇', 60, 68, 18, 'sleep', {f: 1}], ['💤', 72, 54, 9, 'bob']],
    s: ['“I have lots of time,” thought Hare. “I’ll take a little nap.”', '“Mere paas bahut time hai,” Khargosh ne socha. “Thoda so leta hoon.”', '“Enakku niraiya time irukku,” nu Muyal ninaichudhu. “Konja neram thoongalaam.”']},
   {bg: 'road', a: [['🌳', 40, 46, 28], ['🐇', 40, 66, 15, 'sleep', {f: 1}], ['💤', 49, 54, 8, 'bob'], ['🐢', 8, 74, 16, 'walk', {to: [74, 74], f: 1}]],
    s: ['Tortoise kept walking, step by step. He never stopped.', 'Kachhua chalta raha, kadam-kadam. Woh ruka hi nahi.', 'Aamai nadandhukitte irundhudhu, adi mela adi. Nikkave illa.']},
   {bg: 'road', a: [['🏁', 82, 54, 14], ['🐢', 62, 74, 16, 'hop', {to: [84, 74], f: 1, t: 1.4}], ['🐇', 8, 62, 16, 'hop', {to: [52, 62], f: 1, t: 2.2}], ['🎉', 84, 34, 14, 'pop', {d: 1.6}]],
    s: ['Hare woke up and ran fast, but Tortoise crossed the finish line first!', 'Khargosh jaaga aur bhaaga, par Kachhua pehle finish line par pahunch gaya!', 'Muyal ezhundhu odichu, aanaa Aamai dhaan mudhalla finish line-a thaandiduchu!']}],
  m: ['Slow and steady wins the race. Keep going, and don’t show off!', 'Dheere dheere chalne wala bhi jeet jaata hai. Chalte raho, aur show off mat karo!', 'Mella mella ponaalum jeyikkalaam. Vidaama muyarchi pannu, perumai pesaadhe!'], me: '🐢'},

 {id: 'lion', t: ['The Lion and the Mouse', 'Sher aur Chooha', 'Singamum Eliyum'], c: '🦁', h: ['#ffb000', '#ff6a00'],
  sc: [
   {bg: 'forest', a: [['🦁', 45, 62, 32, 'sleep'], ['💤', 64, 42, 9, 'bob'], ['🐭', 92, 74, 11, 'walk', {to: [40, 54]}]],
    s: ['A big lion was fast asleep. A little mouse ran right over his nose!', 'Ek bada sher gehri neend mein tha. Ek chhota chooha uski naak par se bhaag gaya!', 'Oru periya singam nalla thoongikittu irundhudhu. Oru kutti eli adhoda mookku mela odiduchu!']},
   {bg: 'forest', a: [['🦁', 40, 60, 32, 'shake'], ['🐭', 68, 56, 11, 'shake']],
    s: ['Roar! The lion caught the mouse. “Please let me go,” squeaked the mouse. “One day I will help you.”', 'Roar! Sher ne chooha pakad liya. “Mujhe jaane do,” chooha bola. “Ek din main tumhari help karunga.”', 'Roar! Singam eliya pudichuduchu. “Ennai vittudu,” nu eli sonnuchu. “Oru naal naan unakku help pannuven.”']},
   {bg: 'forest', a: [['🦁', 40, 60, 32, 'bob'], ['😄', 40, 28, 11, 'pop'], ['🐭', 64, 62, 11, 'hop', {to: [96, 72], f: 1}]],
    s: ['The lion laughed. “You? Help me?” And he let the mouse go.', 'Sher hansa. “Tum? Meri help?” Aur usne chooha chhod diya.', 'Singam sirichudhu. “Nee? Enakku help-aa?” Appuram eliya vittuduchu.']},
   {bg: 'forest', a: [['🦁', 50, 60, 32, 'shake'], ['🕸️', 50, 56, 46, null, {z: 90}]],
    s: ['One day, the lion got stuck in a hunter’s net. He could not get out!', 'Ek din sher ek shikaari ke jaal mein phans gaya. Woh nikal nahi pa raha tha!', 'Oru naal singam oru vettaikkaaranoda valaiyila maattikiduchu. Veliya vara mudiyala!']},
   {bg: 'forest', a: [['🦁', 50, 60, 32, 'bob'], ['🕸️', 50, 56, 46, 'out', {z: 90, d: 2.6}], ['🐭', 92, 72, 11, 'walk', {to: [62, 70], t: 1.5}], ['✂️', 64, 54, 9, 'shake', {d: 1.4}]],
    s: ['The little mouse came running. Nibble, nibble! He chewed the net, and the lion was free!', 'Chhota chooha bhaagta hua aaya. Kutar kutar! Usne jaal kaat diya, aur sher azaad ho gaya!', 'Kutti eli odi vandhuchu. Kadi kadi! Valaiya kadichu, singatha viduvichudhu!']}],
  m: ['Be kind to everyone. Even a little friend can help in a big way.', 'Sabse pyaar se raho. Chhota dost bhi badi help kar sakta hai.', 'Ellaar kittayum anbaa iru. Chinna friend kooda periya help pannalaam.'], me: '🤝'},

 {id: 'wolf', t: ['The Boy Who Cried Wolf', 'Jhooth Bolne Wala Ladka', 'Poi Sonna Paiyan'], c: '🐺', h: ['#1aa7ff', '#a43dff'],
  sc: [
   {bg: 'field', a: [['👦', 28, 58, 22, 'bob'], ['🐑', 58, 70, 14, 'walk'], ['🐑', 75, 64, 12, 'walk'], ['🐑', 88, 72, 13, 'walk']],
    s: ['A boy looked after the sheep on a hill. He felt bored.', 'Ek ladka pahaadi par bhedon ki dekhbhaal karta tha. Woh bore ho raha tha.', 'Oru paiyan malai mela aadugala paathukittaan. Avanukku bore adichudhu.']},
   {bg: 'field', a: [['👦', 28, 58, 22, 'hop'], ['🧑‍🌾', 96, 62, 17, 'walk', {to: [62, 62]}], ['👩', 104, 66, 16, 'walk', {to: [78, 66], d: .4}], ['😆', 28, 32, 11, 'pop', {d: 2.4}]],
    s: ['“Wolf! Wolf!” he shouted, just for fun. The village people came running. But there was no wolf!', '“Bhediya! Bhediya!” woh mazaak mein chillaaya. Gaon ke log bhaagte hue aaye. Par koi bhediya nahi tha!', '“Onaai! Onaai!” nu summaa kaththinaan. Ooru makkal odi vandhaanga. Aanaa onaaiye illa!']},
   {bg: 'field', a: [['👦', 28, 58, 22, 'hop'], ['🧑‍🌾', 64, 62, 17, 'shake'], ['👩', 80, 66, 16, 'shake'], ['😠', 72, 38, 11, 'pop', {d: .8}]],
    s: ['He did it again, and again they came. “Stop telling lies!” they said.', 'Usne phir se kiya, aur log phir aaye. “Jhooth bolna band karo!” unhone kaha.', 'Thirumba appadiye pannaan, makkal thirumba vandhaanga. “Poi solradha niruththu!” nu sonnaanga.']},
   {bg: 'field', a: [['🐺', 98, 62, 20, 'walk', {to: [72, 62]}], ['👦', 26, 58, 22, 'shake'], ['🐑', 50, 72, 13, 'shake']],
    s: ['Then a real wolf came! “Wolf! Wolf!” cried the boy. But this time, nobody came.', 'Phir sach mein bhediya aa gaya! “Bhediya! Bhediya!” ladka chillaaya. Par is baar koi nahi aaya.', 'Appo nijamaave onaai vandhuchu! “Onaai! Onaai!” nu paiyan kaththinaan. Aanaa indha thadava yaarume varala.']},
   {bg: 'field', a: [['👦', 22, 56, 22, 'bob'], ['😢', 22, 30, 11, 'pop', {d: 1.2}], ['🐑', 46, 70, 13, 'hop', {to: [112, 70], t: 2}], ['🐑', 36, 64, 12, 'hop', {to: [114, 64], t: 2.4}], ['🐺', 30, 62, 20, 'walk', {to: [108, 62], f: 1, t: 3}]],
    s: ['The wolf chased all the sheep away. The boy was very sad.', 'Bhediye ne saari bhedon ko bhaga diya. Ladka bahut udaas ho gaya.', 'Onaai ella aadugalaiyum vertti vittudhu. Paiyan romba sad aanaan.']}],
  m: ['Always tell the truth, so people can believe you.', 'Hamesha sach bolo, taaki log tum par bharosa karein.', 'Eppavume unmaiya sollu, appo dhaan makkal unna nambuvaanga.'], me: '💬'},

 {id: 'ant', t: ['The Ant and the Grasshopper', 'Cheenti aur Tidda', 'Erumbum Vettukkiliyum'], c: '🐜', h: ['#ff2e63', '#ffb000'],
  sc: [
   {bg: 'field', a: [['☀️', 85, 14, 16, 'spin'], ['🌾', 8, 64, 8, null, {to: [70, 64], f: 1}], ['🐜', 8, 72, 11, 'walk', {to: [70, 72], f: 1}]],
    s: ['All summer long, Ant worked hard, carrying food to her home.', 'Poori garmi bhar Cheenti mehnat karti rahi, ghar khaana le jaati rahi.', 'Veyil kaalam muzhukka Erumbu kashtappattu saapaada veettukku kondu ponuchu.']},
   {bg: 'field', a: [['🦗', 42, 62, 20, 'hop'], ['🎶', 60, 40, 10, 'bob'], ['🎵', 26, 40, 9, 'bob', {d: .5}]],
    s: ['Grasshopper sang and danced all day. “Come and play!” he called.', 'Tidda saara din gaata aur naachta raha. “Aao, khelo!” woh bola.', 'Vettukkili naal muzhukka paadi aadichu. “Vaa, vilaiyaadalaam!” nu kooppittuchu.']},
   {bg: 'field', a: [['🐜', 30, 72, 11, 'bob'], ['🌾', 30, 64, 8, 'bob'], ['🦗', 66, 62, 18, 'hop']],
    s: ['“I am saving food for winter,” said Ant. “You should too!”', '“Main sardi ke liye khaana jama kar rahi hoon,” Cheenti boli. “Tum bhi karo!”', '“Naan kulir kaalathukku saapaadu sethu vekkiren,” nu Erumbu sonnuchu. “Neeyum pannu!”']},
   {bg: 'snow', a: [['🦗', 50, 64, 20, 'shake'], ['❄️', 22, 30, 9, 'spin'], ['❄️', 78, 22, 8, 'spin', {d: .4}]],
    s: ['Then winter came. Brrr! It was cold, and Grasshopper had no food.', 'Phir sardi aa gayi. Brrr! Bahut thand thi, aur Tidde ke paas khaana nahi tha.', 'Appo kulir kaalam vandhuchu. Brrr! Romba kuliraa irundhuchu, Vettukkili kitta saapaade illa.']},
   {bg: 'room', a: [['🐜', 34, 70, 13, 'bob'], ['🦗', 66, 64, 18, 'hop'], ['🍲', 50, 72, 13, 'pop', {d: .5}]],
    s: ['Kind Ant shared her food. “Thank you!” said Grasshopper. “Next summer, I will work too.”', 'Achhi Cheenti ne apna khaana share kiya. “Thank you!” Tidda bola. “Agli garmi mein main bhi kaam karunga.”', 'Nalla Erumbu saapaada share pannuchu. “Thank you!” nu Vettukkili sonnuchu. “Adutha veyil kaalathula naanum velai seiven.”']}],
  m: ['Work first, then play. And always share with friends.', 'Pehle kaam, phir khel. Aur doston ke saath share karo.', 'Mudhalla velai, apram vilaiyaattu. Friends kooda share pannu.'], me: '⭐'},

 {id: 'goats', t: ['The Two Goats', 'Do Bakriyan', 'Rendu Aadugal'], c: '🐐', h: ['#00d1c1', '#1aa7ff'],
  sc: [
   {bg: 'bridge', a: [['🐐', 12, 48, 17, 'bob', {f: 1}], ['🐐', 88, 48, 17, 'bob']],
    s: ['Two goats came to a narrow bridge over a river, from opposite sides.', 'Do bakriyan nadi ke patle pul par aayin, alag-alag taraf se.', 'Rendu aadugal aathu mela irundha oru kurugalaana paalathukku vandhudhu, ethir ethir pakkam irundhu.']},
   {bg: 'bridge', a: [['🐐', 12, 48, 17, 'walk', {to: [41, 48], f: 1, t: 2}], ['🐐', 88, 48, 17, 'walk', {to: [59, 48], t: 2}], ['😠', 50, 24, 11, 'pop', {d: 2.2}]],
    s: ['“Me first!” “No, me first!” They pushed and pushed.', '“Pehle main!” “Nahi, pehle main!” Dono dhakka dene lagin.', '“Naan dhaan mudhalla!” “Illa, naan dhaan!” Rendum thalli thalli sandai pottudhu.']},
   {bg: 'bridge', a: [['🐐', 41, 48, 17, 'shake', {to: [38, 84], f: 1, d: 1, t: .7}], ['🐐', 59, 48, 17, 'shake', {to: [62, 86], d: 1, t: .7}], ['💦', 50, 78, 18, 'pop', {d: 1.7}]],
    s: ['Splash! Both goats fell into the water. Brrr, all wet!', 'Chhapaak! Dono bakriyan paani mein gir gayin. Brrr, poori geeli!', 'Dabaal! Rendu aadugalum thanniyila vizhundhudhu. Brrr, muzhukka nanainjiduchu!']},
   {bg: 'bridge', a: [['🐐', 12, 48, 17, 'bob', {f: 1}], ['🐐', 88, 48, 17, 'bob'], ['💡', 50, 22, 11, 'pop', {d: 1}]],
    s: ['The next day, two other goats met on the same bridge.', 'Agle din, do aur bakriyan usi pul par mili.', 'Adutha naal, vera rendu aadugal adhe paalathula sandhichudhu.']},
   {bg: 'bridge', a: [['🐐', 50, 50, 17, 'sleep', {f: 1}], ['🐐', 88, 44, 17, 'hop', {to: [12, 44], t: 3.2}], ['🤝', 50, 22, 12, 'pop', {d: 3.4}]],
    s: ['One goat lay down, and the other stepped gently over her. Both crossed safely!', 'Ek bakri baith gayi, aur doosri aaraam se uske upar se nikal gayi. Dono safe paar ho gayin!', 'Oru aadu padutthukkiduchu, innoru aadu mella adhu mela thaandi ponuchu. Rendum safe-aa poyiduchu!']}],
  m: ['Take turns and help each other. Then everyone wins!', 'Baari-baari se karo aur ek doosre ki help karo. Tab sab jeette hain!', 'Maari maari pannu, onnukkonnu help pannu. Appo ellaarum jeyippaanga!'], me: '🤝'},

 {id: 'monkey', t: ['The Monkey and the Crocodile', 'Bandar aur Magarmachh', 'Kurangum Mudhalaiyum'], c: '🐒', h: ['#16c55c', '#ffb000'],
  sc: [
   {bg: 'river', a: [['🌳', 20, 44, 42], ['🐒', 26, 36, 15, 'bob'], ['🐊', 70, 74, 28, 'bob'], ['🫐', 36, 40, 7, null, {to: [64, 70], d: 1.6, t: 1, out: 1}]],
    s: ['A monkey lived in a jamun tree by a river. He shared sweet jamuns with his friend, Crocodile.', 'Nadi kinare jamun ke ped par ek bandar rehta tha. Woh apne dost Magarmachh ko meethe jamun deta tha.', 'Aathangarayila oru naavalpazha marathula oru kurangu irundhudhu. Adhu than friend Mudhalaikku inippaana naavalpazham kudukkum.']},
   {bg: 'river', a: [['🐊', 28, 74, 30, 'walk', {to: [70, 74], f: 1}], ['🐒', 28, 62, 15, 'bob', {to: [70, 62]}]],
    s: ['One day, Crocodile said, “Come to my home! Sit on my back.”', 'Ek din Magarmachh bola, “Mere ghar chalo! Meri peeth par baith jao.”', 'Oru naal Mudhalai sonnuchu, “En veettukku vaa! En mudhugula ukkaaru.”']},
   {bg: 'river', a: [['🐊', 50, 74, 30, 'bob'], ['🐒', 50, 62, 15, 'shake'], ['😮', 50, 34, 11, 'pop', {d: 2}]],
    s: ['In the middle of the river, Crocodile said, “My wife wants to eat your heart!”', 'Beech nadi mein Magarmachh bola, “Meri biwi tumhara dil khaana chahti hai!”', 'Aathu naduvula Mudhalai sonnuchu, “En manaivi un idhayatha saapidanumaam!”']},
   {bg: 'river', a: [['🐊', 50, 74, 30, 'bob'], ['🐒', 50, 62, 15, 'bob'], ['💡', 64, 36, 11, 'pop', {d: .5}]],
    s: ['Monkey thought fast. “Oh no! I left my heart in the tree. Let’s go back and get it!”', 'Bandar ne jaldi socha. “Arre! Mera dil to ped par reh gaya. Chalo waapas chalkar le aate hain!”', 'Kurangu vegamaa yosichudhu. “Ayyo! En idhayatha marathula vechutten. Thirumba poi edukkalaam!”']},
   {bg: 'river', a: [['🌳', 20, 44, 42], ['🐊', 60, 74, 28, 'bob'], ['🐒', 42, 64, 15, 'hop', {to: [24, 34], d: .4, t: 1}], ['😄', 24, 16, 10, 'pop', {d: 1.6}]],
    s: ['At the tree, Monkey jumped up high. “Nobody leaves their heart in a tree! Goodbye!”', 'Ped ke paas pahunchte hi Bandar upar kood gaya. “Dil koi ped par nahi chhodta! Bye bye!”', 'Maram kitta vandhadhum Kurangu mela thaavichu. “Yaarum idhayatha marathula vekka maattaanga! Bye bye!”']}],
  m: ['When there is trouble, stay calm and think. And choose true friends.', 'Mushkil mein ghabrao mat, shaanti se socho. Aur sachche dost chuno.', 'Prachanai vandhaa bayappadaadhe, amaidhiyaa yosi. Unmaiyaana friends-a thernthedu.'], me: '🧠'},

 {id: 'tablet', t: ['Tara and the Tablet', 'Tara aur Tablet', 'Taravum Tablet-um'], c: '📱', h: ['#a43dff', '#ff4fd8'],
  sc: [
   {bg: 'room', a: [['👧', 40, 62, 26, 'bob'], ['📱', 60, 60, 11, 'shake'], ['✨', 62, 42, 9, 'spin']],
    s: ['Tara loved her tablet. She watched one video, then another, then another…', 'Tara ko apna tablet bahut pasand tha. Woh ek video dekhti, phir doosra, phir teesra…', 'Taravukku avaloda tablet romba pidikkum. Oru video, apram innonnu, apram innonnu nu paathukitte irundhaa…']},
   {bg: 'room dim', a: [['👧', 40, 62, 26, 'sleep'], ['📱', 60, 60, 11, 'bob'], ['🥱', 40, 32, 12, 'pop', {d: 1}]],
    s: ['Her eyes felt tired. Her neck felt stiff. But she kept on scrolling.', 'Uski aankhein thak gayin. Gardan akad gayi. Phir bhi woh scroll karti rahi.', 'Avaloda kann soarndhu pochu. Kazhuththu valichudhu. Aanaalum scroll pannikitte irundhaa.']},
   {bg: 'room', a: [['🪟', 72, 34, 30], ['⚽', 72, 32, 9, 'hop'], ['🐶', 22, 70, 17, 'hop'], ['👧', 48, 62, 24, 'bob']],
    s: ['Outside the window, her friends were playing ball. Her puppy wanted a walk. Woof!', 'Khidki ke bahar uske dost ball khel rahe the. Uska puppy ghoomna chahta tha. Bhow!', 'Jannal veliya avaloda friends ball vilaiyaadinaanga. Avaloda naaikutti walk poganumnu ninaichudhu. Lol!']},
   {bg: 'park', a: [['🌳', 88, 44, 28], ['⚽', 80, 68, 10, 'spin'], ['👧', 18, 62, 24, 'hop', {to: [58, 62], f: 1}], ['🐶', 6, 70, 15, 'hop', {to: [42, 70], f: 1}]],
    s: ['Tara put the tablet away and ran outside to play!', 'Tara ne tablet rakh diya aur bahar khelne bhaag gayi!', 'Tara tablet-a vechuttu veliya vilaiyaada odinaa!']},
   {bg: 'night', a: [['🌙', 80, 16, 15, 'bob'], ['🛏️', 50, 70, 38], ['👧', 46, 58, 18, 'sleep'], ['💤', 62, 44, 9, 'bob']],
    s: ['She played, laughed, ate her dinner and went to bed on time. What a happy day!', 'Woh kheli, hansi, dinner kiya aur time pe so gayi. Kitna achha din tha!', 'Vilaiyaadinaa, sirichaa, dinner saapittaa, time-ukku thoonginaa. Evlo santhoshamaana naal!']}],
  m: ['Screens can wait. Playing, talking and sleeping are more fun!', 'Screen wait kar sakti hai. Khelna, baatein karna aur sona zyada mazedaar hai!', 'Screen wait pannum. Vilaiyaadradhu, pesuradhu, thoonguradhu dhaan romba jolly!'], me: '🌈'},

 {id: 'veggie', t: ['Kabir’s Veggie Power', 'Kabir ki Sabzi Power', 'Kabir-in Veggie Power'], c: '🥦', h: ['#16c55c', '#00d1c1'],
  sc: [
   {bg: 'room', a: [['👦', 40, 60, 24, 'shake'], ['🍽️', 64, 72, 18], ['🥦', 60, 66, 8], ['🥕', 68, 66, 8]],
    s: ['Kabir did not want his lunch. “No veggies! I want chips!” he said.', 'Kabir ko lunch nahi khaana tha. “Sabzi nahi! Mujhe chips chahiye!” usne kaha.', 'Kabir-ukku lunch vendaam. “Kaaikari vendaam! Enakku chips venum!” nu sonnaan.']},
   {bg: 'room', a: [['👵', 70, 60, 24, 'bob'], ['👦', 32, 60, 22, 'bob'], ['🥕', 52, 38, 9, 'spin'], ['💪', 70, 32, 10, 'pop', {d: 1}]],
    s: ['Grandma smiled. “These are super power foods! They make you strong.”', 'Dadi muskurayin. “Yeh super power khaana hai! Isse tum strong banoge.”', 'Paatti sirichaanga. “Idhellaam super power saapaadu! Idhu unna strong aakkum.”']},
   {bg: 'room', a: [['👦', 40, 58, 24, 'bob'], ['🥕', 76, 30, 8, 'bob', {to: [42, 54], t: .8, d: .3, out: 1}], ['🥦', 80, 42, 8, 'bob', {to: [42, 54], t: .8, d: 1.5, out: 1}], ['🍚', 72, 52, 9, 'bob', {to: [42, 54], t: .8, d: 2.7, out: 1}], ['😋', 40, 30, 11, 'pop', {d: 3.6}]],
    s: ['Kabir ate his carrots, his broccoli and his rice. Yum!', 'Kabir ne gaajar, broccoli aur chawal sab kha liye. Yum!', 'Kabir carrot, broccoli, saadham ellaam saapittaan. Yum!']},
   {bg: 'park', a: [['🌳', 86, 42, 30], ['👦', 18, 64, 22, 'hop', {to: [66, 56], f: 1}], ['💪', 66, 30, 11, 'pop', {d: 2.4}]],
    s: ['That afternoon, Kabir ran fast and climbed high. He felt so strong!', 'Us dopahar Kabir tez bhaaga aur ooncha chadha. Woh bahut strong mehsoos kar raha tha!', 'Andha madhiyam Kabir vegamaa odinaan, uyaramaa erinaan. Romba strong-aa feel pannaan!']}],
  m: ['Eat your food on time, and you will grow big and strong!', 'Time pe khaana khao, aur bade aur strong bano!', 'Time-ukku saapidu, periya strong-aa valaruva!'], me: '💪'},

 {id: 'star', t: ['The Sleepy Little Star', 'Neend Wala Chhota Taara', 'Thoongaadha Kutti Natchathiram'], c: '🌟', h: ['#3b2bd6', '#a43dff'],
  sc: [
   {bg: 'night', a: [['⭐', 30, 42, 17, 'hop'], ['🌙', 78, 22, 19, 'bob']],
    s: ['Little Star did not want to sleep. “I want to play all night!” she said.', 'Chhota Taara sona nahi chahta tha. “Mujhe poori raat khelna hai!” usne kaha.', 'Kutti Natchathiram thoonga virumbala. “Raathiri muzhukka vilaiyaadanum!” nu sonnuchu.']},
   {bg: 'night', a: [['🌙', 70, 30, 24, 'bob'], ['⭐', 30, 46, 15, 'bob'], ['💤', 84, 16, 9, 'bob']],
    s: ['Moon said softly, “Sleep helps you shine bright tomorrow.”', 'Chaand ne pyaar se kaha, “Neend se tum kal aur chamkoge.”', 'Nila mella sonnuchu, “Thoongina naalaikku nalla minnuva.”']},
   {bg: 'night', a: [['⭐', 48, 44, 15, 'hop'], ['⏰', 80, 70, 13, 'shake']],
    s: ['But Little Star stayed up, and up, and up, very late.', 'Par Chhota Taara jaagta raha, der raat tak.', 'Aanaa Kutti Natchathiram romba late varaikkum muzhichukitte irundhudhu.']},
   {bg: 'day', a: [['☀️', 82, 14, 17, 'spin'], ['⭐', 48, 44, 15, 'dim'], ['🥱', 48, 22, 11, 'pop', {d: 1}]],
    s: ['The next day, Little Star was so tired. She could hardly twinkle.', 'Agle din Chhota Taara bahut thaka hua tha. Woh theek se chamak bhi nahi pa raha tha.', 'Adutha naal Kutti Natchathiram romba soarndhu pochu. Minnave mudiyala.']},
   {bg: 'night', a: [['🌙', 78, 22, 19, 'bob'], ['⭐', 40, 46, 18, 'grow'], ['✨', 28, 30, 9, 'spin'], ['✨', 56, 32, 8, 'spin', {d: .4}], ['🌟', 70, 58, 11, 'pop', {d: 1}]],
    s: ['That night, Little Star went to bed on time. Next day, she shone the brightest of all!', 'Us raat Chhota Taara time pe so gaya. Agle din woh sabse zyada chamka!', 'Andha raathiri Kutti Natchathiram time-ukku thoongiduchu. Adutha naal ellaaraiyum vida nalla minnuchu!']}],
  m: ['Sleep on time, and wake up bright and happy!', 'Time pe so jao, aur fresh aur khush utho!', 'Time-ukku thoongu, santhoshamaa ezhundhiru!'], me: '😴'}
];
const STEPS = [
  ['🙆', ['Stretch up high, like a tall tree!', 'Upar tak stretch karo, ek lambe ped ki tarah!', 'Uyaramaa stretch pannu, oru periya maram maadhiri!']],
  ['🧘', ['Breathe in… and breathe out.', 'Saans andar lo… aur bahar chhodo.', 'Moochu ulla izhu… veliya vidu.']],
  ['💃', ['Wiggle, wiggle, like a jelly!', 'Jelly ki tarah hilo, hilo!', 'Jelly maadhiri aadu, aadu!']],
  ['💧', ['Have a sip of water.', 'Thoda paani piyo.', 'Konjam thanni kudi.']],
  ['🪟', ['Look far away, out of the window. Rest your eyes!', 'Khidki se door dekho. Aankhon ko aaraam do!', 'Jannal veliya dhooram paaru. Kannukku rest kudu!']]
];
const UI = [
  ['The moral of the story:', 'Kahani ki seekh:', 'Kadhaiyoda neethi:'], ['Story break!', 'Story break!', 'Story break!'],
  ['Let’s move our bodies.', 'Chalo, thoda body hilaate hain.', 'Vaa, konjam body-a asaikkalaam.'],
  ['Well done! You can watch more stories now.', 'Shabaash! Ab aur stories dekh sakte ho.', 'Sabaash! Ippo innum stories paakkalaam.'],
  ['Swipe up for the next story', 'Agli story ke liye upar swipe karo', 'Adutha story-ku mela swipe pannu'], ['Play', 'Play', 'Play'],
  ['More stories', 'Aur stories', 'Innum stories'], ['Watch again', 'Phir se dekho', 'Thirumba paaru']
];
{ const hi = {}, ta = {}, reg = a => { hi[a[0]] = a[1]; ta[a[0]] = a[2]; };
  for (const s of STORIES) { reg(s.t); s.sc.forEach(c => reg(c.s)); reg(s.m); }
  STEPS.forEach(x => reg(x[1])); UI.forEach(reg); T.addWords({hi, ta}); }

const m = document.createElement('main'); m.id = 'storyM'; m.className = 'st'; m.hidden = true;
const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
m.innerHTML = `<div class="stfeed" id="stFeed" aria-label="Stories"></div>
<div class="stnav"><button class="ib" id="stUp" aria-label="Previous story">${ARROW('M6 15l6-6 6 6')}</button><button class="ib" id="stDn" aria-label="Next story">${ARROW('M6 9l6 6 6-6')}</button></div>
<div class="stbreak" id="stBreak" hidden role="dialog" aria-modal="true" aria-labelledby="stBkT">
  <div class="stbk"><span class="stbkart" id="stBkArt"></span><h2 id="stBkT">Story break!</h2><p id="stBkS" aria-live="polite"></p>
  <div class="stbkdots" id="stBkDots" aria-hidden="true"></div>
  <button class="pill" id="stMore" hidden>More stories</button>
  <button class="pill alt holdfill" id="stSkip">Grown-ups: press and hold to skip</button></div>
</div>`;
$('game').insertBefore(m, $('gf'));
const feed = $('stFeed'), brk = $('stBreak');
const P = {run: 0, cur: 0, playing: -1, done: 0, skip: null, brk: 0};
const seen = () => { try { return JSON.parse(localStorage.getItem(SEENK)) || []; } catch (e) { return []; } };
const markSeen = id => { try { const s = seen().filter(x => x !== id); s.push(id); localStorage.setItem(SEENK, JSON.stringify(s)); } catch (e) {} };
let order = STORIES;
const breakAfter = () => T.S.sbreak ?? 3;
const words = s => s.split(/\s+/).length;

function render() {
  const sn = seen();   // stories not watched yet come first
  order = [...STORIES.filter(s => !sn.includes(s.id)), ...sn.map(id => STORIES.find(s => s.id === id)).filter(Boolean)];
  feed.innerHTML = order.map((s, i) => `<section class="sti" data-i="${i}" style="--h1:${s.h[0]};--h2:${s.h[1]}" aria-label="${esc(T.L(s.t[0]))}">
    <div class="stcover"><span class="stnum">${i + 1} / ${order.length}</span><span class="stbig">${T.imgTag(s.c)}</span>
      <h3>${esc(T.L(s.t[0]))}</h3>
      <button class="stplay" data-i="${i}">${ARROW('M8 5l11 7-11 7z')}<span>${esc(T.L('Play'))}</span></button>
      <span class="stswipe">${ARROW('M6 15l6-6 6 6')} ${esc(T.L('Swipe up for the next story'))}</span></div>
    <div class="stplayer" hidden><div class="stbars">${s.sc.map(() => '<i></i>').join('')}<i></i></div><div class="stage" aria-hidden="true"></div>
      <p class="stcap" aria-live="polite"></p>
      <div class="stend" hidden><button class="pill alt stagain" data-i="${i}">${esc(T.L('Watch again'))}</button><span class="stswipe">${ARROW('M6 15l6-6 6 6')} ${esc(T.L('Swipe up for the next story'))}</span></div></div>
  </section>`).join('');
}

function actor([e, x, y, s, an, o = {}], dur) {
  const a = document.createElement('span'); a.className = 'act';
  a.style.cssText = `left:${x}%;top:${y}%;--s:${s};z-index:${o.z || Math.round(y)}`;
  a.innerHTML = `<span class="mir${o.f ? ' f' : ''}"><span class="an ${an || ''}" style="--dl:${o.d || 0}s">${T.imgTag(e)}</span></span>`;
  if (o.to) {
    const t = o.t || dur / 1000 * .8, d = o.d || 0;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      a.style.transition = `left ${t}s ease-in-out ${d}s, top ${t}s ease-in-out ${d}s`; a.style.left = o.to[0] + '%'; a.style.top = o.to[1] + '%';
    }));
    if (o.out) a.style.animation = `stOut .35s ${d + t}s forwards`;
  }
  return a;
}
function scene(stage, sc, dur, story) {
  const el = document.createElement('div');
  if (sc) { el.className = 'scene bg-' + sc.bg.split(' ').join(' bg-'); for (const x of sc.a) el.appendChild(actor(x, dur)); }
  else { el.className = 'scene moral'; el.innerHTML = `<div class="mcard"><span class="mart">${T.imgTag(story.me)}</span><b>${esc(T.L('The moral of the story:'))}</b><p>${esc(T.L(story.m[0]))}</p></div>`; }
  const old = stage.querySelector('.scene:not(.leaving)');
  if (old) { old.classList.add('leaving'); setTimeout(() => old.remove(), 600); }
  stage.appendChild(el);
}
async function play(i) {
  const s = order[i], sec = feed.children[i]; if (!s || !sec) return;
  stopPlay(); const my = ++P.run; P.playing = i;
  const pl = sec.querySelector('.stplayer'), stage = pl.querySelector('.stage'), cap = pl.querySelector('.stcap'), bars = [...pl.querySelectorAll('.stbars i')];
  sec.classList.add('playing'); pl.hidden = false; pl.querySelector('.stend').hidden = true; stage.innerHTML = ''; T.unlock();
  T.say([s.t[0]]); cap.textContent = T.L(s.t[0]);
  await T.wait(1300);
  const list = [...s.sc, null];
  for (let k = 0; k < list.length; k++) {
    if (my !== P.run) return;
    const sc = list[k], line = sc ? sc.s[0] : s.m[0], dur = sc ? Math.max(4200, words(line) * 430) : 6500;
    bars.forEach((b, j) => { b.className = j < k ? 'done' : ''; });
    bars[k].style.setProperty('--d', dur + 'ms'); void bars[k].offsetWidth; bars[k].className = 'on';
    scene(stage, sc, dur, s); cap.textContent = sc ? T.L(line) : '';
    if (!sc) T.burst(stage);
    const spoken = T.say(sc ? [line] : ['The moral of the story:', line]);
    await Promise.race([Promise.all([spoken, T.wait(dur)]), new Promise(r => { P.skip = r; })]);
  }
  if (my !== P.run) return;
  bars.forEach(b => { b.className = 'done'; });
  markSeen(s.id); P.done++; T.addStar(sec);
  pl.querySelector('.stend').hidden = false;
  if (breakAfter() && P.done >= breakAfter()) setTimeout(() => { if (my === P.run && T.view() === 'story') startBreak(); }, 2500);
}
function stopPlay() {
  P.run++; P.skip = null; if (window.speechSynthesis) speechSynthesis.cancel();
  if (P.playing >= 0) { const sec = feed.children[P.playing]; if (sec) { sec.classList.remove('playing'); const pl = sec.querySelector('.stplayer'); pl.hidden = true; pl.querySelector('.stage').innerHTML = ''; } }
  P.playing = -1;
}
async function startBreak() {
  stopPlay(); const my = ++P.brk;
  brk.hidden = false; feed.classList.add('locked'); $('stMore').hidden = true; $('stSkip').hidden = false;
  $('stBkT').textContent = T.L('Story break!'); $('stBkArt').innerHTML = T.imgTag('🤸');
  $('stBkS').textContent = T.L('Let’s move our bodies.');
  $('stBkDots').innerHTML = STEPS.map(() => '<i></i>').join('');
  await T.say(['Story break!', 'Let’s move our bodies.']); await T.wait(1200);
  const dots = [...$('stBkDots').children];
  for (let k = 0; k < STEPS.length; k++) {
    if (my !== P.brk) return;
    const [e, line] = STEPS[k];
    $('stBkArt').innerHTML = T.imgTag(e); $('stBkArt').className = 'stbkart s' + k; $('stBkS').textContent = T.L(line[0]);
    dots.forEach((d, j) => { d.className = j < k ? 'done' : j === k ? 'on' : ''; });
    await Promise.all([T.say([line[0]]), T.wait(7000)]);
  }
  if (my !== P.brk) return;
  dots.forEach(d => { d.className = 'done'; });
  $('stBkArt').innerHTML = T.imgTag('🌟'); $('stBkArt').className = 'stbkart'; $('stBkS').textContent = T.L('Well done! You can watch more stories now.');
  $('stSkip').hidden = true; $('stMore').hidden = false; $('stMore').textContent = T.L('More stories');
  T.addStar(brk); T.cheer(brk, {big: true, speak: ['Well done! You can watch more stories now.']});
}
function endBreak() { P.brk++; P.done = 0; brk.hidden = true; feed.classList.remove('locked'); if (window.speechSynthesis) speechSynthesis.cancel(); }
$('stMore').addEventListener('click', () => { endBreak(); go(P.cur + 1); });
T.holdButton($('stSkip'), () => { endBreak(); T.toast('Break skipped'); }, 'Grown-ups: press and hold to skip');

/* ---------- the feed ---------- */
function go(i) { i = Math.max(0, Math.min(order.length - 1, i)); const sec = feed.children[i]; if (sec) sec.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
const io = new IntersectionObserver(es => {
  for (const e of es) {
    const i = +e.target.dataset.i;
    if (e.isIntersecting && e.intersectionRatio > .6) {
      if (i !== P.cur && breakAfter() && P.done >= breakAfter() && brk.hidden) { startBreak(); }
      P.cur = i; $('stUp').disabled = i === 0; $('stDn').disabled = i === order.length - 1;
    } else if (P.playing === i && e.intersectionRatio < .4) stopPlay();
  }
}, {root: feed, threshold: [0, .4, .6, 1]});
feed.addEventListener('click', e => {
  const pb = e.target.closest('.stplay, .stagain'); if (pb) { play(+pb.dataset.i); return; }
  if (e.target.closest('.stage') && P.skip) { if (window.speechSynthesis) speechSynthesis.cancel(); P.skip(); }   // tap a scene to skip ahead
});
$('stUp').addEventListener('click', () => go(P.cur - 1));
$('stDn').addEventListener('click', () => go(P.cur + 1));
addEventListener('keydown', e => {
  if (T.view() !== 'story' || !brk.hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(P.cur + 1); }
  else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(P.cur - 1); }
});

function start(speak) {
  stopPlay(); P.brk++; brk.hidden = true; feed.classList.remove('locked');
  render(); P.cur = 0; feed.scrollTop = 0;
  io.disconnect(); for (const s of feed.children) io.observe(s);
  $('stUp').disabled = true; $('stDn').disabled = order.length < 2;
  if (speak) T.say(['Swipe up for the next story']);
}
T.storyState = () => ({...P, n: order.length});   // read by the automated tests
T.addGame('story', {t: 'Story time', m: 'storyM', start, noFooter: true, stop: () => { stopPlay(); P.brk++; }, hear: () => {}});
}
