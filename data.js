/* Hand-labelled training items. NOT an official dataset: a small, generic curbside-style
   labelling written for this demo. Real rules differ by city, which is why rule packs exist.
   Format: text | bin | optional prep note
   bins: p=paper, c=containers, o=organics, l=landfill, s=special drop-off */
(function (root) {
const RAW = `
newspaper|p
cardboard box|p|Flatten it. Keep it dry.
cereal box|p|Remove the plastic liner.
paper bag|p
magazine|p
office paper|p
junk mail|p
envelope|p
egg carton|p
paper towel roll|p
toilet paper tube|p
shipping box|p|Flatten it and remove packing tape if easy.
catalog|p
paperback book|p
flyer|p
brown paper|p
notebook|p|Pull off any plastic cover.
cardboard tube|p
cardboard sleeve|p
paper packaging|p
file folder|p
phone book|p
birthday card|p
shoe box|p
tissue box|p|Remove the plastic window.
milk carton|c|Empty it. Cartons usually go with containers.
juice carton|c|Empty it and replace the cap.
plastic water bottle|c|Empty it. Cap on is fine in most places.
soda bottle|c|Empty it.
soda can|c|Empty it.
aluminum can|c
beer can|c
tin can|c|Rinse it. Lids pressed inside.
soup can|c|Rinse it.
tuna can|c|Rinse it.
cat food can|c|Rinse it.
glass jar|c|Rinse it. Remove the lid.
pasta sauce jar|c|Scrape it out and rinse it.
pickle jar|c|Rinse it.
peanut butter jar|c|Scrape it out. A quick rinse is enough.
wine bottle|c
beer bottle|c
glass bottle|c
milk jug|c|Empty it.
detergent bottle|c|Empty it.
shampoo bottle|c|Empty it.
ketchup bottle|c|Scrape it out and rinse it.
olive oil bottle|c|Drain it fully.
vitamin bottle|c
yogurt cup|c|Scrape it out. Check your city accepts small tubs.
plastic tub|c
butter tub|c
plastic takeout container|c|Rinse off food first. Greasy ones may be trash.
aluminum foil clean|c|Ball it up so it is bigger than a fist.
foil pie tin|c
steel can|c
metal jar lid|c
hummus tub|c
juice bottle|c
sports drink bottle|c
spray can empty|c|Only when completely empty.
banana peel|o
apple core|o
coffee grounds|o
coffee filter|o
tea bag|o|Take out the staple if there is one.
eggshells|o
vegetable scraps|o
leftover rice|o
bread crust|o
lettuce|o
orange peel|o
potato peels|o
grass clippings|o
fallen leaves|o
used paper napkin|o
greasy pizza box|o|Compost the greasy part. Recycle the clean lid if you can.
nutshells|o
fruit pit|o
wilted flowers|o
leftover pasta|o
onion skins|o
corn cob|o
watermelon rind|o
stale cookies|o
plant trimmings|o
chip bag|l
candy wrapper|l
styrofoam cup|l
styrofoam tray|l
foam packaging|l
disposable diaper|l
used tissue|l
broken ceramic mug|l
broken plate|l
cigarette butt|l
plastic straw|l
bubble wrap|l|Some stores take clean film. Otherwise trash.
plastic wrap|l
cling film|l
pet waste|l
paper coffee cup|l|The plastic lining makes it trash in most places.
toothbrush|l
sandwich bag|l
sponge|l
balloon|l
rubber band|l
packing peanuts|l
thermal receipt|l
mirror|l
incandescent light bulb|l
lipstick tube|l
juice pouch|l
chewing gum|l
vacuum bag|l
band aid|l
wet wipes|l
ballpoint pen|l
scotch tape|l
plastic cutlery|l
plastic bag|l|Never put loose in the bin. Some stores take clean ones.
dryer lint|l
cat litter|l
broken drinking glass|l|Wrap it so nobody gets cut.
dirty paper plate|l
snack wrapper|l
cigarette pack|l
nitrile gloves|l
AA battery|s|Tape the ends. Take it to a drop-off, not the bin.
AAA battery|s|Tape the ends. Take it to a drop-off, not the bin.
button battery|s|Tape it. Take it to a drop-off.
lithium battery|s|Fire risk. Tape the terminals and take it to a drop-off.
car battery|s|Return it to the shop that sells them.
phone charger|s
old smartphone|s|Wipe your data first.
laptop|s|Wipe your data first.
tablet|s|Wipe your data first.
old television|s
computer monitor|s
keyboard|s
computer mouse|s
usb cable|s
headphones|s
remote control|s|Take the batteries out and drop them off separately.
printer ink cartridge|s|Many printer makers take them back.
toner cartridge|s
cfl light bulb|s|Contains a little mercury. Do not break it.
fluorescent tube|s|Contains a little mercury. Do not break it.
led bulb|s
paint can with paint|s
motor oil|s|Seal it in a clean container.
paint thinner|s
pesticide|s
smoke detector|s
mercury thermometer|s
power bank|s|Fire risk. Take it to a drop-off.
vape|s|Fire risk. Take it to a drop-off.
e cigarette|s|Fire risk. Take it to a drop-off.
propane tank|s
bleach bottle with bleach|s
extension cord|s
game console|s
smart watch|s
bluetooth speaker|s
紙箱|p|壓平再丟。
報紙|p
紙袋|p
雜誌|p
信封|p
蛋盒|p
保特瓶|c|倒空。
鋁罐|c
玻璃瓶|c
鐵罐|c
牛奶瓶|c
洗髮精瓶|c
優格杯|c|刮乾淨再沖一下。
香蕉皮|o
蘋果核|o
菜葉|o
剩飯|o
咖啡渣|o
茶包|o
水果皮|o
過期麵包|o
零食包裝|l
衛生紙|l
保麗龍|l
吸管|l
塑膠袋|l
菸蒂|l
尿布|l
破碎陶瓷|l
口香糖|l
乾電池|s|貼好膠帶，送到回收點。
手機|s|先清除資料。
充電器|s
燈管|s
筆電|s
耳機|s
行動電源|s
copy paper|p
school worksheet|p
old textbook|p
brochure|p
pamphlet|p
calendar|p
newspaper insert|p
corrugated cardboard|p|Flatten it.
kraft paper|p
paper shopping bag|p
gift box|p
moving box|p|Flatten it.
manila folder|p
note cards|p
drawing paper|p
sketchbook|p|Pull off any plastic or metal spiral.
comic book|p
paper grocery sack|p
cardboard egg tray|p
mail envelope|p
pizza box clean lid|p
cardboard packaging|p
paper sleeve|p
plastic bottle|c|Empty it.
water bottle|c|Empty it.
plastic jug|c|Empty it.
juice jug|c|Empty it.
glass milk bottle|c
metal can|c
baby food jar|c|Rinse it.
jam jar|c|Rinse it.
mason jar|c
salsa jar|c|Rinse it.
mayonnaise jar|c|Scrape it out.
clear plastic clamshell|c
berry container|c
salad container plastic|c
lotion bottle|c|Empty it.
conditioner bottle|c|Empty it.
mouthwash bottle|c
dish soap bottle|c|Empty it.
cleaning spray bottle|c|Empty it. The pump can stay on in most places.
aluminum tray|c|Scrape off food.
energy drink can|c
sparkling water can|c
canned vegetable can|c|Rinse it.
dog food can|c|Rinse it.
coffee can|c
tomato sauce can|c|Rinse it.
vinegar bottle|c
soy sauce bottle|c
hot sauce bottle|c
kids drink bottle|c
vegetable peels|o
fruit scraps|o
kitchen scraps|o
food scraps|o
rotten tomato|o
moldy bread|o
old vegetables|o
carrot peel|o
cucumber ends|o
broccoli stalks|o
pumpkin guts|o
melon rind|o
strawberry tops|o
mango skin|o
peach pit|o
pineapple core|o
cabbage leaves|o
spinach stems|o
mushroom stems|o
garlic skins|o
herb stems|o
cut flowers|o
weeds|o
yard waste|o
pine needles|o
hedge trimmings|o
cooked vegetables|o
cooked noodles|o
oatmeal leftovers|o
expired fruit|o
rotten apple|o
crisp packet|l
popcorn bag microwave|l
frozen food bag|l
shrink wrap|l
face mask|l
disposable razor|l
dental floss|l
cotton swab|l
makeup wipes|l
broken toy|l
cassette tape|l
styrofoam box|l
window glass|l|Wrap it so nobody gets cut.
glass baking dish|l|Oven glass does not recycle with bottles.
halogen bulb|l
wax paper|l
plastic hanger|l
plastic toy|l
pen cap|l
marker pen|l
toothpaste tube|l
coffee pod|l
plastic cup lid|l
straw wrapper|l
sticker sheet|l
adhesive label|l
sandpaper|l
duct tape|l
garden hose|l
old rope|l
greasy paper wrap|l
AA alkaline battery|s|Tape the ends. Take it to a drop-off, not the bin.
rechargeable battery|s|Tape the terminals. Take it to a drop-off.
9v battery|s|Tape the terminals. Take it to a drop-off.
coin cell battery|s|Tape it. Take it to a drop-off.
mobile phone|s|Wipe your data first.
tablet computer|s|Wipe your data first.
desktop computer|s|Wipe your data first.
hard drive|s|Wipe it or destroy it before drop-off.
wifi router|s
printer|s
microwave oven|s
toaster|s
hair dryer|s
electric kettle|s
electric fan|s
digital camera|s
vacuum cleaner|s
christmas lights|s
latex paint|s
oil based paint|s
antifreeze|s
brake fluid|s
drain cleaner|s
pool chemicals|s
gasoline|s
lighter fluid|s
fire extinguisher|s
carbon monoxide detector|s
expired medicine|s|Use a pharmacy take-back box. Do not flush it.
used syringe|s|Use a sharps container. Never put it loose in a bin.
hdmi cable|s
power adapter|s
earbuds|s
gaming controller|s
寶特瓶|c|倒空。
飲料罐|c
玻璃罐|c
塑膠瓶|c
洗碗精瓶|c
紙盒|p
廢紙|p
廚餘|o
果皮|o
剩菜|o
菜根|o
茶葉渣|o
爛水果|o
塑膠包裝袋|l
口罩|l
牙刷|l
保鮮膜|l
一次性手套|l
面紙|l
電池|s|貼好膠帶，送到回收點。
廢電池|s|貼好膠帶，送到回收點。
平板|s|先清除資料。
電腦|s|先清除資料。
滑鼠|s
螢幕|s
日光燈|s
`;

/* Items that are NOT in the training set. They are variants and a few harder cases,
   written after the training list. Used only to report honest held-out accuracy. */
const CHALLENGE = `
amazon box|p
cardboard shipping carton|p
printer paper|p
greeting card|p
cracker box|p
wrapping paper plain|p
paper tube|p
cola can|c
glass pickle bottle|c
plastic shampoo bottle|c
juice bottle plastic|c
kombucha bottle|c
mustard bottle|c
yogurt tub|c
canned beans|c
soda bottles|c
banana peels|o
orange rind|o
carrot tops|o
stale bread|o
dead leaves|o
avocado pit|o
tea bags used|o
apple peel|o
chocolate wrapper|l
snack bag|l
used diaper|l
broken glass cup|l
disposable cup foam|l
sticky tape|l
plastic film|l
dirty tissue|l
phone battery|s
old phone|s
AA batteries|s
laptop charger|s
led light tube|s
paint thinner can|s
used printer cartridge|s
old tv|s
瓶裝水保特瓶|c
紙箱子|p
爛香蕉|o
舊手機|s
`;

function parse(block) {
  return block.trim().split('\n').map(function (line) {
    const parts = line.split('|');
    return { text: parts[0].trim(), bin: { p: 'paper', c: 'containers', o: 'organics', l: 'landfill', s: 'special' }[parts[1].trim()], prep: (parts[2] || '').trim() };
  });
}
const out = { TRAIN: parse(RAW), CHALLENGE: parse(CHALLENGE) };
if (typeof module !== 'undefined' && module.exports) module.exports = out;
else root.WB_DATA = out;
})(typeof window !== 'undefined' ? window : globalThis);
