export const rewardCategories = ['accessory', 'outfit', 'hat', 'decor', 'plant', 'pet'];

// Coordinates describe the centre of each item in the illustrated room.
export const roomAreas = {
  floor: [.17, .82, .87, .92], wall: [.55, .19, .66, .44],
  bed: [.12, .60, .32, .69], shelf: [.76, .34, .89, .34], desk: [.72, .62, .88, .62],
  petFloor: [.10, .76, .90, .88],
};

export const rewards = [
  ['colour-clip', 'accessory', 5, 'Colourful hair clip', '彩色发夹', 'A bright twist of colour for your hair.', '给头发添一抹亮色。'],
  ['rainbow-band', 'accessory', 10, 'Rainbow headband', '彩虹发箍', 'Three rainbow stripes to wear.', '戴上三道彩虹条纹。'],
  ['star-clip', 'accessory', 10, 'Star hair clip', '星星发夹', 'A little golden star for your hair.', '把一颗金色小星星戴在头发上。'],
  ['flower-clip', 'accessory', 15, 'Flower hair accessory', '花朵发饰', 'A rosy flower with a golden centre.', '一朵有金色花心的粉红小花。'],
  ['sporty', 'outfit', 20, 'Sporty outfit', '运动服', 'A teal jersey with racing stripes.', '带跑道条纹的青绿色球衣。'],
  ['casual', 'outfit', 20, 'Casual outfit', '休闲服', 'A cosy lilac hoodie with a pocket.', '一件带口袋的淡紫色连帽衫。'],
  ['adventure', 'outfit', 25, 'Adventure outfit', '探险服', 'A warm vest with two explorer pockets.', '带两个探险口袋的暖色背心。'],
  ['superhero', 'outfit', 30, 'Superhero outfit', '超级英雄服', 'A blue suit with a star and a cape.', '带星星和披风的蓝色套装。'],
  ['baseball-cap', 'hat', 10, 'Baseball cap', '棒球帽', 'A coral cap with a curved brim.', '一顶有弯弯帽檐的珊瑚色帽子。'],
  ['bucket-hat', 'hat', 15, 'Bucket hat', '渔夫帽', 'A mint hat with a soft, wide brim.', '薄荷色的软檐宽边帽。'],
  ['hero-cap', 'hat', 20, 'Hero cap', '英雄帽', 'A blue cap with a golden star.', '一顶有金色星星的蓝帽子。'],
  ['rug', 'decor', 10, 'Colourful rug', '彩色地毯', 'A round woven rug for the floor.', '铺在地板上的圆形编织地毯。', ['floor'], [.46, .88]],
  ['poster', 'decor', 10, 'Healthy Hero poster', '健康小英雄海报', 'Hang a colourful healthy plate on the wall.', '把彩色健康餐盘挂在墙上。', ['wall'], [.60, .30]],
  ['teddy', 'decor', 15, 'Teddy bear', '泰迪熊', 'A soft bear for the bed, shelf or floor.', '可以放在床上、架子上或地板上的软软小熊。', ['bed', 'shelf', 'floor'], [.25, .63]],
  ['potted-plant', 'plant', 10, 'Small potted plant', '小盆栽', 'Little green leaves in a peach pot.', '蜜桃色花盆里长着绿色叶子。', ['desk', 'shelf', 'floor'], [.85, .62]],
  ['sunflower', 'plant', 15, 'Sunflower plant', '向日葵盆栽', 'A sunny bloom in a blue pot.', '蓝色花盆里开着金灿灿的花。', ['desk', 'shelf', 'floor'], [.78, .34]],
  ['kitten', 'pet', 30, 'Kitten', '小猫', 'A curious kitten with a curling tail.', '尾巴卷卷、充满好奇的小猫。', ['petFloor'], [.62, .83]],
  ['puppy', 'pet', 35, 'Puppy', '小狗', 'A friendly puppy with floppy ears.', '耳朵垂垂、喜欢交朋友的小狗。', ['petFloor'], [.31, .83]],
  ['leaf-clip', 'accessory', 10, 'Leaf hair clip', '叶子发夹', 'A mint-green leaf to clip into your hair.', '一片可以夹在头发上的薄荷绿叶子。'],
  ['sunshine-band', 'accessory', 15, 'Sunshine headband', '阳光发箍', 'A golden headband with a little sun.', '一个带小太阳的金色发箍。'],
  ['berry-beanie', 'hat', 15, 'Berry beanie', '莓果针织帽', 'A raspberry knit hat with a soft pom-pom.', '一顶带柔软绒球的莓红色针织帽。'],
  ['ocean-jersey', 'outfit', 20, 'Ocean jersey', '海浪运动衫', 'A blue jersey with a wave across the front.', '一件胸前印有海浪的蓝色运动衫。'],
  ['sunset-jacket', 'outfit', 25, 'Sunset jacket', '晚霞夹克', 'A warm coral jacket with golden trim.', '一件带金色滚边的暖珊瑚色夹克。'],
  ['football', 'decor', 10, 'Football', '足球', 'A ball ready for playing outside.', '准备去户外踢的足球。', ['floor'], [.55, .86]],
  ['basketball', 'decor', 10, 'Basketball', '篮球', 'A bouncy orange ball.', '弹力十足的橙色篮球。', ['floor'], [.66, .86]],
  ['balloons', 'decor', 5, 'Party balloons', '派对气球', 'Three balloons to cheer up a wall.', '三个让墙壁热闹起来的气球。', ['wall'], [.56, .28]],
  ['fruit-bowl', 'decor', 10, 'Fruit bowl', '水果盘', 'Fresh fruit within easy reach.', '随手就能拿到的新鲜水果。', ['desk', 'shelf'], [.74, .62]],
  ['lamp', 'decor', 15, 'Reading lamp', '阅读灯', 'A warm light for story time.', '讲故事时的温暖灯光。', ['floor', 'desk'], [.20, .84]],
  ['fishbowl', 'decor', 25, 'Goldfish bowl', '金鱼缸', 'A little fish swimming round and round.', '一条游来游去的小金鱼。', ['desk', 'shelf'], [.80, .62]],
  ['robot', 'decor', 20, 'Toy robot', '玩具机器人', 'A friendly robot helper.', '一个友好的机器人小帮手。', ['floor', 'shelf'], [.76, .86]],
  ['kite', 'decor', 10, 'Colourful kite', '彩色风筝', 'A kite for windy days outside.', '刮风天去户外放的风筝。', ['wall'], [.63, .34]],
].map(([id, category, price, en, zh, enDetail, zhDetail, areas, position]) => ({
  id, category, price, artwork: `reward-${id}`, type: category === 'pet' ? 'pet' : areas ? 'room' : 'equipment',
  slot: areas || category === 'pet' ? undefined : category,
  name: { en, 'zh-CN': zh }, detail: { en: enDetail, 'zh-CN': zhDetail }, areas, position,
}));

export const rewardById = Object.fromEntries(rewards.map(item => [item.id, item]));
