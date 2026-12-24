/* Tiny Flyers: picture sets shared by every game.
   Each picture item is [emoji, name, fun line]. The emoji picks the picture file in img/
   (Noto Emoji artwork, Apache 2.0) and is also the fallback if that file is missing.
   "ask" is what Find it says for that set, so the question names the kind of answer. */
window.TF_DATA = {
  extras: ['🐦‍⬛', '🏺', '💤', '🎉', '😄', '🕸️', '🧑‍🌾', '👩', '😆', '😠', '🎶', '🎵', '💦', '🐒', '😮', '🥱', '🪟', '😋', '🌟', '🙆', '🧘', '💃', '🤸', '👆', '📖', '🎬', '🌼', '🫐', '🥐', '🐄', '🐕', '🌷', '🏡', '🐇', '🍔', '🌴', '⛱️', '🏐', '✈️', '☁️', '⭐', '🏠', '🏎️', '🏁', '🚙', '🚕', '🖌️', '✏️', '🌳', '👍', '👎', '📞', '📵',
    '👵', '👴', '🤖', '🐶', '🐵', '🐘', '🐸', '🐮', '🧸', '🦁', '🥣', '🍳', '🍕', '🥪', '🥞', '🍲', '🎂', '🥤', '🥗', '🧊', '🌾',
    '💄', '👑', '🎀', '🕶️', '💖', '🪞', '🧽', '🦴', '🧒', '👧', '👦', '👶', '🙏', '🤧', '🥦', '🍬', '🍭', '🗑️', '👊', '😢', '😊',
    '🛏️', '🌙', '🪥', '🧼', '🍽️', '📺', '🐈', '😿', '🗣️', '🤥', '💧', '🧺', '🖍️', '🎁', '👜', '⏳', '🚦', '💬', '🛣️', '🍚', '🥺',
    '🌅', '🎒', '😴', '⚽', '🍛', '🛁', '🤝', '💗', '🧩', '🔢', '🔷', '❓', '🍪', '🥕', '✨', '💇', '🖐️', '🚫', '😟'],
  sets: [
    {id: 'animals', name: 'Animals', icon: '🐶', ask: 'Find the animal.', items: [
      ['🐶','Dog','Woof woof!'], ['🐱','Cat','Meow!'], ['🐮','Cow','Moo!'], ['🦆','Duck','Quack quack!'],
      ['🐷','Pig','Oink oink!'], ['🐑','Sheep','Baa baa!'], ['🐴','Horse','Neigh!'], ['🐔','Hen','Cluck cluck!'],
      ['🦁','Lion','Roar!'], ['🐘','Elephant','Stomp stomp!'], ['🐸','Frog','Ribbit!'], ['🐝','Bee','Buzz buzz!'],
      ['🐟','Fish','Blub blub!'], ['🐵','Monkey','Ooh ooh, ah ah!'], ['🐍','Snake','Hiss!'], ['🦉','Owl','Hoo hoo!'],
      ['🐭','Mouse','Squeak squeak!'], ['🐻','Bear','Grr!'], ['🐰','Rabbit','Hop hop!'], ['🦒','Giraffe','So tall!'],
      ['🐢','Turtle','Slowly, slowly!'], ['🐦','Bird','Tweet tweet!'], ['🦋','Butterfly','Flutter flutter!'], ['🐯','Tiger','Stripy!'],
      ['🦓','Zebra','Stripes!'], ['🐧','Penguin','Waddle waddle!'], ['🐌','Snail','Slow and slimy!'], ['🦀','Crab','Pinch pinch!'],
      ['🐊','Crocodile','Snap snap!'], ['🦘','Kangaroo','Jump jump!'], ['🐪','Camel','Long walks!'], ['🦛','Hippo','Big mouth!'],
      ['🦏','Rhino','One big horn!'], ['🐨','Koala','Sleepy!'], ['🐼','Panda','Black and white!'], ['🦊','Fox','Sneaky!'],
      ['🐺','Wolf','Awoo!'], ['🦌','Deer','Run run!'], ['🐿️','Squirrel','Nuts!'], ['🐐','Goat','Meh meh!'],
      ['🦔','Hedgehog','Spiky!'], ['🦥','Sloth','Very slow!']]},
    {id: 'sea', name: 'Sea life', icon: '🐳', ask: 'Find the sea animal.', items: [
      ['🐳','Whale','Splash!'], ['🐬','Dolphin','Click click!'], ['🐙','Octopus','Eight arms!'], ['🦈','Shark','Chomp!'],
      ['🦑','Squid','Squirt!'], ['🐠','Tropical fish','So colourful!'], ['🦞','Lobster','Snip snip!'], ['🦭','Seal','Arf arf!'],
      ['🐡','Pufferfish','Puff!'], ['🦐','Prawn','Wiggle!'], ['🪸','Coral','']]},
    {id: 'birds', name: 'Birds', icon: '🦜', ask: 'Find the bird.', items: [
      ['🦜','Parrot','Hello hello!'], ['🦚','Peacock','So pretty!'], ['🦢','Swan',''], ['🦩','Flamingo','Pink!'],
      ['🐓','Rooster','Cock-a-doodle-doo!'], ['🦅','Eagle','Fly high!'], ['🕊️','Dove','Coo coo!'], ['🐥','Chick','Cheep cheep!']]},
    {id: 'bugs', name: 'Bugs', icon: '🐞', ask: 'Find the bug.', items: [
      ['🐞','Ladybird','Spotty!'], ['🐜','Ant','Busy busy!'], ['🕷️','Spider',''], ['🐛','Caterpillar','Munch munch!'],
      ['🦗','Cricket','Chirp chirp!'], ['🪲','Beetle',''], ['🦟','Mosquito','Bzzz!'], ['🪰','Fly','Buzz!']]},
    {id: 'food', name: 'Food', icon: '🍎', ask: 'Find the food.', items: [
      ['🍎','Apple','Crunch crunch!'], ['🍌','Banana','Yum yum!'], ['🍇','Grapes','So many!'], ['🍓','Strawberry','Sweet!'],
      ['🍊','Orange','Juicy!'], ['🍉','Watermelon','Big and juicy!'], ['🥭','Mango','Yum yum!'], ['🍍','Pineapple','Spiky!'],
      ['🥕','Carrot','Crunch!'], ['🌽','Corn',''], ['🍪','Cookie','Nom nom!'], ['🥛','Milk','Gulp gulp!'],
      ['🍦','Ice cream','Cold!'], ['🍞','Bread',''], ['🥚','Egg',''], ['🍕','Pizza','Yum!'], ['🍒','Cherries',''], ['🥦','Broccoli','Little trees!'],
      ['🥥','Coconut',''], ['🍋','Lemon','Sour!'], ['🍐','Pear',''], ['🍑','Peach',''], ['🥝','Kiwi',''], ['🍅','Tomato',''],
      ['🥔','Potato',''], ['🧅','Onion',''], ['🌶️','Chilli','Spicy!'], ['🍚','Rice',''], ['🍛','Curry','Yum!'], ['🫓','Roti',''],
      ['🥜','Peanuts',''], ['🍯','Honey','Sweet!'], ['🧁','Cupcake','Yum!'], ['🍩','Doughnut',''], ['🍫','Chocolate',''],
      ['🧀','Cheese',''], ['🥒','Cucumber',''], ['🍄','Mushroom','']]},
    {id: 'vehicles', name: 'Vehicles', icon: '🚗', ask: 'Find the vehicle.', items: [
      ['🚗','Car','Beep beep!'], ['🚌','Bus','Honk honk!'], ['🚂','Train','Choo choo!'], ['✈️','Aeroplane','Zoom!'],
      ['🚲','Bicycle','Ring ring!'], ['🚒','Fire engine','Woo woo!'], ['🚑','Ambulance','Nee naw, nee naw!'], ['🚀','Rocket','Whoosh!'],
      ['⛵','Boat','Splash!'], ['🚁','Helicopter','Whirr whirr!'], ['🛺','Auto rickshaw','Pom pom!'], ['🚜','Tractor','Vroom vroom!'],
      ['🏍️','Motorbike','Vroom!'], ['🚚','Truck','Honk!'], ['🚓','Police car','Nee naw!'], ['🛵','Scooter','Beep!'],
      ['🚢','Ship','Toot toot!'], ['🚤','Speedboat','Zoom!'], ['🛴','Kick scooter',''], ['🚐','Van',''],
      ['🛻','Pickup truck',''], ['🚛','Lorry','Honk honk!'], ['🚇','Metro',''], ['🚡','Cable car',''],
      ['🛸','Flying saucer','Whoo!'], ['🏎️','Racing car','Vroom vroom!'], ['🚙','Jeep','']]},
    {id: 'things', name: 'Toys and home', icon: '🧸', ask: 'Find the thing.', items: [
      ['⚽','Ball','Bounce bounce!'], ['🧸','Teddy bear','Cuddle!'], ['🎈','Balloon','Pop!'], ['👟','Shoe',''],
      ['🧦','Socks',''], ['🎩','Hat',''], ['👓','Glasses',''], ['📚','Books','Read with me!'],
      ['🥄','Spoon',''], ['⏰','Clock','Tick tock!'], ['☂️','Umbrella',''], ['🛏️','Bed','Night night!'],
      ['🔔','Bell','Ding dong!'], ['🥁','Drum','Boom boom!'], ['🔑','Key',''], ['🪑','Chair',''],
      ['🚪','Door','Knock knock!'], ['🎁','Present','For you!'], ['🖍️','Crayon','Draw!'], ['🛁','Bath','Splish splash!'],
      ['🧽','Sponge',''], ['🪥','Toothbrush','Brush brush!'], ['🧼','Soap','Bubbles!'], ['🪣','Bucket',''],
      ['🧹','Broom','Sweep sweep!'], ['💡','Light bulb',''], ['📺','TV',''], ['📱','Phone','Ring ring!'],
      ['✂️','Scissors','Snip snip!'], ['🧺','Basket',''], ['🪞','Mirror',''], ['🛋️','Sofa',''],
      ['🚿','Shower',''], ['🪀','Yo-yo',''], ['🪁','Kite','Fly high!'], ['🧩','Puzzle',''],
      ['☎️','Telephone','Hello?'], ['🎒','School bag',''], ['⌚','Watch','Tick tock!']]},
    {id: 'clothes', name: 'Clothes', icon: '👕', ask: 'Find what we wear.', items: [
      ['👕','T-shirt',''], ['👖','Jeans',''], ['👗','Dress',''], ['🧥','Coat','Warm!'], ['🧤','Gloves',''], ['🧣','Scarf',''],
      ['👒','Sun hat',''], ['🧢','Cap',''], ['🩳','Shorts',''], ['🥻','Sari',''], ['🩴','Flip-flops','Flip flop!'], ['👢','Boot',''],
      ['👞','Shoes','']]},
    {id: 'music', name: 'Music', icon: '🎸', ask: 'Find the instrument.', items: [
      ['🎸','Guitar','Strum strum!'], ['🎹','Piano','Plink plonk!'], ['🎺','Trumpet','Toot toot!'], ['🎻','Violin',''],
      ['🎷','Saxophone',''], ['🪕','Banjo',''], ['🪘','Dholak','Dhin dhin!'], ['🪇','Maracas','Shake shake!'],
      ['🪈','Flute',''], ['🎤','Microphone','La la la!']]},
    {id: 'outside', name: 'Outside', icon: '🌈', ask: 'Find the thing.', items: [
      ['☀️','Sun','Hot and bright!'], ['🌙','Moon','Shining at night!'], ['⭐','Star','Twinkle twinkle!'], ['🌈','Rainbow','So many colours!'],
      ['🌸','Flower','Smells nice!'], ['🌳','Tree','So tall!'], ['☁️','Cloud','Fluffy!'], ['🌧️','Rain','Pitter patter!'],
      ['❄️','Snow','Brrr, cold!'], ['🍃','Leaf',''], ['🐚','Shell',''], ['⛰️','Mountain','Up, up, up!'], ['🏠','House','Home sweet home!'],
      ['🌋','Volcano','Boom!'], ['🏝️','Island',''], ['🏖️','Beach',''], ['⛄','Snowman',''], ['🌊','Wave','Whoosh!'],
      ['🌵','Cactus','Prickly!'], ['🌻','Sunflower',''], ['🌲','Pine tree',''], ['⚡','Lightning','Boom!'], ['🔥','Fire','Hot! Do not touch!'],
      ['🪨','Rock',''], ['🏰','Castle',''], ['🎡','Big wheel','Round and round!'], ['⛺','Tent','']]},
    {id: 'body', name: 'My body', icon: '👃', ask: 'Find the body part.', items: [
      ['👃','Nose','Sniff sniff!'], ['👂','Ear','Listen!'], ['👀','Eyes','Peekaboo!'], ['👄','Mouth','Open wide!'],
      ['👅','Tongue',''], ['✋','Hand','Wave hello!'], ['🦶','Foot','Wiggle your toes!'], ['🦷','Tooth','Brush brush!'],
      ['💪','Arm','Strong!'], ['🦵','Leg','Kick kick!'], ['👍','Thumb','Thumbs up!'], ['🧠','Brain','Think think!']]},
    {id: 'colours', name: 'Colours', icon: '🎨', kind: 'colour', ask: 'Find the colour.', items: [
      ['#e53935','Red','Like a strawberry!'], ['#fb8c00','Orange','Like an orange!'], ['#fdd835','Yellow','Like a banana!'],
      ['#43a047','Green','Like a leaf!'], ['#1e88e5','Blue','Like the sky!'], ['#8e24aa','Purple','Like grapes!'],
      ['#ec407a','Pink','Like a flower!'], ['#8d6e63','Brown','Like a teddy bear!'], ['#2b2b2b','Black','Like the night!'],
      ['#ffffff','White','Like milk!']]},
    {id: 'shapes', name: 'Shapes', icon: '🔷', kind: 'shape', ask: 'Find the shape.', items: [
      ['circle','Circle','Like a ball!'], ['square','Square','Four sides!'], ['triangle','Triangle','Three sides!'],
      ['star','Star','Twinkle twinkle!'], ['heart','Heart','Love you!'], ['rectangle','Rectangle','Like a door!'],
      ['oval','Oval','Like an egg!'], ['diamond','Diamond','Like a kite!']]}
  ]
};
