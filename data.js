/* Tiny Flyers: picture sets shared by every game.
   Each picture item is [emoji, name, fun line]. The emoji picks the picture file in img/
   (Noto Emoji artwork, Apache 2.0) and is also the fallback if that file is missing. */
window.TF_DATA = {
  extras: ['✈️', '☁️', '⭐', '🏠', '🏎️', '🏁', '🚙', '🚕', '🖌️', '✏️', '🌳'],
  sets: [
    {id: 'animals', name: 'Animals', icon: '🐶', items: [
      ['🐶','Dog','Woof woof!'], ['🐱','Cat','Meow!'], ['🐮','Cow','Moo!'], ['🦆','Duck','Quack quack!'],
      ['🐷','Pig','Oink oink!'], ['🐑','Sheep','Baa baa!'], ['🐴','Horse','Neigh!'], ['🐔','Hen','Cluck cluck!'],
      ['🦁','Lion','Roar!'], ['🐘','Elephant','Stomp stomp!'], ['🐸','Frog','Ribbit!'], ['🐝','Bee','Buzz buzz!'],
      ['🐟','Fish','Blub blub!'], ['🐵','Monkey','Ooh ooh, ah ah!'], ['🐍','Snake','Hiss!'], ['🦉','Owl','Hoo hoo!'],
      ['🐭','Mouse','Squeak squeak!'], ['🐻','Bear','Grr!'], ['🐰','Rabbit','Hop hop!'], ['🦒','Giraffe','So tall!'],
      ['🐢','Turtle','Slowly, slowly!'], ['🐦','Bird','Tweet tweet!'], ['🦋','Butterfly','Flutter flutter!'], ['🐯','Tiger','Stripy!'],
      ['🦓','Zebra','Stripes!'], ['🐧','Penguin','Waddle waddle!'], ['🐌','Snail','Slow and slimy!'], ['🦀','Crab','Pinch pinch!']]},
    {id: 'food', name: 'Food', icon: '🍎', items: [
      ['🍎','Apple','Crunch crunch!'], ['🍌','Banana','Yum yum!'], ['🍇','Grapes','So many!'], ['🍓','Strawberry','Sweet!'],
      ['🍊','Orange','Juicy!'], ['🍉','Watermelon','Big and juicy!'], ['🥭','Mango','Yum yum!'], ['🍍','Pineapple','Spiky!'],
      ['🥕','Carrot','Crunch!'], ['🌽','Corn',''], ['🍪','Cookie','Nom nom!'], ['🥛','Milk','Gulp gulp!'],
      ['🍦','Ice cream','Cold!'], ['🍞','Bread',''], ['🥚','Egg',''], ['🍕','Pizza','Yum!'], ['🍒','Cherries',''], ['🥦','Broccoli','Little trees!']]},
    {id: 'vehicles', name: 'Vehicles', icon: '🚗', items: [
      ['🚗','Car','Beep beep!'], ['🚌','Bus','Honk honk!'], ['🚂','Train','Choo choo!'], ['✈️','Aeroplane','Zoom!'],
      ['🚲','Bicycle','Ring ring!'], ['🚒','Fire engine','Woo woo!'], ['🚑','Ambulance','Nee naw, nee naw!'], ['🚀','Rocket','Whoosh!'],
      ['⛵','Boat','Splash!'], ['🚁','Helicopter','Whirr whirr!'], ['🛺','Auto rickshaw','Pom pom!'], ['🚜','Tractor','Vroom vroom!'],
      ['🏍️','Motorbike','Vroom!'], ['🚚','Truck','Honk!']]},
    {id: 'things', name: 'Toys and home', icon: '🧸', items: [
      ['⚽','Ball','Bounce bounce!'], ['🧸','Teddy bear','Cuddle!'], ['🎈','Balloon','Pop!'], ['👟','Shoe',''],
      ['🧦','Socks',''], ['🎩','Hat',''], ['👓','Glasses',''], ['📚','Books','Read with me!'],
      ['🥄','Spoon',''], ['⏰','Clock','Tick tock!'], ['☂️','Umbrella',''], ['🛏️','Bed','Night night!'],
      ['🔔','Bell','Ding dong!'], ['🥁','Drum','Boom boom!'], ['🔑','Key',''], ['🪑','Chair',''],
      ['🚪','Door','Knock knock!'], ['🎁','Present','For you!'], ['🖍️','Crayon','Draw!'], ['🛁','Bath','Splish splash!']]},
    {id: 'outside', name: 'Outside', icon: '🌈', items: [
      ['☀️','Sun','Hot and bright!'], ['🌙','Moon','Shining at night!'], ['⭐','Star','Twinkle twinkle!'], ['🌈','Rainbow','So many colours!'],
      ['🌸','Flower','Smells nice!'], ['🌳','Tree','So tall!'], ['☁️','Cloud','Fluffy!'], ['🌧️','Rain','Pitter patter!'],
      ['❄️','Snow','Brrr, cold!'], ['🍃','Leaf',''], ['🐚','Shell',''], ['⛰️','Mountain','Up, up, up!'], ['🏠','House','Home sweet home!']]},
    {id: 'body', name: 'My body', icon: '👃', items: [
      ['👃','Nose','Sniff sniff!'], ['👂','Ear','Listen!'], ['👀','Eyes','Peekaboo!'], ['👄','Mouth','Open wide!'],
      ['👅','Tongue',''], ['✋','Hand','Wave hello!'], ['🦶','Foot','Wiggle your toes!'], ['🦷','Tooth','Brush brush!'],
      ['💪','Arm','Strong!'], ['🦵','Leg','Kick kick!']]},
    {id: 'colours', name: 'Colours', icon: '🎨', kind: 'colour', items: [
      ['#e53935','Red','Like a strawberry!'], ['#fb8c00','Orange','Like an orange!'], ['#fdd835','Yellow','Like a banana!'],
      ['#43a047','Green','Like a leaf!'], ['#1e88e5','Blue','Like the sky!'], ['#8e24aa','Purple','Like grapes!'],
      ['#ec407a','Pink','Like a flower!'], ['#8d6e63','Brown','Like a teddy bear!'], ['#2b2b2b','Black','Like the night!'],
      ['#ffffff','White','Like milk!']]},
    {id: 'shapes', name: 'Shapes', icon: '🔷', kind: 'shape', items: [
      ['circle','Circle','Like a ball!'], ['square','Square','Four sides!'], ['triangle','Triangle','Three sides!'],
      ['star','Star','Twinkle twinkle!'], ['heart','Heart','Love you!'], ['rectangle','Rectangle','Like a door!'],
      ['oval','Oval','Like an egg!'], ['diamond','Diamond','Like a kite!']]}
  ]
};
