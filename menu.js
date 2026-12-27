/* Vintage 7 menu, typed out from the restaurant's own printed menu.
   Item format: [name, description, type, price, options]
   type:  "v" veg, "n" non-veg, "b" both available, "" drinks
   price: one number, or a list of [label, number]
   options.img  photo file name without .jpg
   options.q    1 = the printed price was hard to read, confirm with the owner */
(function (root) {
  var VN = function (a, b) { return [["Veg", a], ["Non-veg", b]]; };
  var VC = function (a, b) { return [["Veg", a], ["Chicken", b]]; };
  var SP = function (a, b) { return [["30 ml", a], ["Bottle", b]]; };
  var PT = function (a, b) { return [["Pint", a], ["5 pints", b]]; };
  var DR = function (a, b, c) { return [["330 ml", a], ["1.5 L", b], ["Tower", c]]; };
  var LI = [["For one", 497], ["For two", 897], ["For four", 1597]];
  var WN = function (a, b) { return [["Glass", a], ["Bottle", b]]; };

  var food = [
    { id: "nibbles", name: "Bar nibbles", img: "fries", items: [
      ["French fries", "", "v", [["Salted", 217], ["Peri peri", 227], ["Cheese", 247]], { img: "fries" }],
      ["Herb potato skin", "With salsa", "v", 237],
      ["Mexican nachos", "Refried beans, cheese sauce, Tex-Mex salsa", "b", VC(277, 327), { img: "nachos" }],
      ["Oregano cheese sticks", "Filo wrapped, with tangy salsa", "v", 307],
      ["Cheese balls", "", "v", 307],
      ["Jalapeño cheese poppers", "", "v", 307],
      ["Cheese garlic bread", "", "v", 257],
      ["Mushroom caps", "", "v", 327],
      ["Bruschetta", "", "v", 297],
      ["Butter garlic prawns", "", "n", 427, { img: "prawns", q: 1 }],
      ["Fish fingers", "With tartar sauce", "n", 377, { img: "crumbed" }],
      ["Grilled cilantro fish", "", "n", 387, { q: 1 }],
      ["Popcorn", "", "n", [["Chicken", 327], ["Prawns", 407]]],
      ["Peri peri chicken", "With cocktail sauce", "n", 327, { q: 1 }],
      ["Cajun fried chicken", "With cocktail sauce", "n", 327],
      ["Kerala style chicken", "", "n", 327]
    ]},
    { id: "wings", name: "Wings to fly", img: "wings", items: [
      ["Peri peri wings", "", "n", 317, { img: "wings" }],
      ["BBQ wings", "", "n", 317, { img: "wings" }],
      ["Sweet and sour wings", "", "n", 317, { img: "wings" }]
    ]},
    { id: "tandoor", name: "Tandoori starters", img: "tikka", items: [
      ["Paneer ajwani tikka", "", "v", 307, { img: "paneer" }],
      ["Nazuki seekh kabab", "", "v", 317],
      ["Afghani paneer tikka", "", "v", 317, { img: "paneer" }],
      ["Tandoori mushroom", "", "v", 327],
      ["Le paneer tikka", "", "v", 327, { img: "paneer" }],
      ["Angari aloo", "", "v", 287, { q: 1 }],
      ["Tandoori lollypop", "", "n", 347],
      ["Zafrani tikka", "", "n", 337, { img: "tikka" }],
      ["Tandoori kukkad", "", "n", 457],
      ["Achari murg", "", "n", 337, { img: "tikka" }],
      ["Murg tangdi", "", "n", 357],
      ["Murg kalimiri", "", "n", 337],
      ["Le chicken", "", "n", 357, { q: 1 }],
      ["Fish lasooni tikka", "", "n", 357, { q: 1 }],
      ["Tandoori prawns", "", "n", 407]
    ]},
    { id: "chinese", name: "Chinese starters", img: "satay", items: [
      ["Desi chilli paneer", "Shallow fried, tossed in soya chilli", "v", 327],
      ["Honey chilli potatoes", "Crisp potatoes, honey chilli sauce", "v", 297],
      ["Crispy vegetable", "Tossed in a spicy sauce", "v", 307],
      ["Crispy corn peppers", "Batter fried corn, salt and pepper", "v", 287],
      ["Oyster mushroom", "Shallow fried, oyster sauce", "v", 337, { q: 1 }],
      ["Veg spring roll", "", "v", 267, { q: 1 }],
      ["Desi chilli chicken", "Wok tossed with soya chilli", "n", 337, { q: 1 }],
      ["Five spice crispy chicken", "Shredded, aromatic spice sauce", "n", 297],
      ["Chicken satay", "Pan grilled, peanut butter sauce", "n", 307, { img: "satay" }],
      ["Shanghai chicken", "Chef special", "n", 287],
      ["Chilli fish dry", "Fried, soya chilli sauce", "n", 337, { q: 1 }],
      ["Fish chilli Chinese parsley", "Basa in parsley sauce", "n", 387, { q: 1 }],
      ["Golden fried prawns", "Tempura batter, sweet chilli", "n", 387, { q: 1 }],
      ["Wok tossed prawns", "Ask for the chef's version", "n", 357, { q: 1 }],
      ["Fish in banana leaf", "Burmese style marinade", "n", 387, { q: 1 }]
    ]},
    { id: "sizzlers", name: "Sizzlers", img: "paneer", items: [
      ["Hot pan sizzler", "", "b", VN(407, 427)],
      ["Thai style sizzler", "", "b", VN(417, 437)],
      ["Stir fried exotic sizzler", "", "b", VN(407, 427)],
      ["Shashlik sizzler", "", "b", VN(417, 447)],
      ["Italian sizzler", "", "b", VN(407, 427)]
    ]},
    { id: "pizza", name: "Pizza", img: "pizza", items: [
      ["Margherita", "Tomato, mozzarella, basil", "v", 347, { img: "pizza" }],
      ["Desi mafia", "Chicken tikka, Madras onion, black olive, red paprika", "n", 387],
      ["Chicken pesto", "Roast chicken, mushroom, olives, basil pesto", "n", 387],
      ["BBQ pizza", "", "b", VC(347, 387)]
    ]},
    { id: "pasta", name: "Pasta", img: "pasta", items: [
      ["Spaghetti or penne", "Arrabbiata, Alfredo, vodka tomato cream, pink or pomodoro", "v", 377],
      ["Classic mac and cheese", "Baked", "v", 377],
      ["Macy butter", "Mac and cheese with paneer or butter chicken", "b", 367],
      ["Bolognese", "Minced chicken or lamb in red sauce", "n", 387, { img: "pasta" }]
    ]},
    { id: "mains", name: "Mains", img: "thaicurry", items: [
      ["Grilled cottage cheese steak", "Three pepper sauce, herb rice", "v", 427],
      ["Grilled peri peri chicken", "Herb rice and mashed potato", "n", 457],
      ["Cajun spiced fish", "Lemon pepper sauce, herb rice", "n", 477],
      ["Thai curry, green or red", "With rice or noodles", "b", [["Veg", 357], ["Non-veg", 377], ["Seafood", 457]], { img: "thaicurry" }],
      ["Burmese khow suey", "", "b", [["Veg", 357], ["Non-veg", 377], ["Seafood", 457]]],
      ["Chicken in black bean sauce", "With fried rice", "n", 407],
      ["Exotic vegetables and fried rice", "Soya chilli, black bean or teriyaki", "v", 397, { q: 1 }],
      ["Paneer makhanwala", "", "v", 387],
      ["Kadhi sabz", "", "v", 367, { q: 1 }],
      ["Chicken tikka masala", "", "n", 397, { img: "curry" }],
      ["Chicken rara", "", "n", 387, { img: "masala" }],
      ["Malwani curry", "", "b", [["Veg", 427], ["Seafood", 467]], { q: 1 }]
    ]},
    { id: "biryani", name: "Biryani", img: "biryani", items: [
      ["Murg dum biryani", "", "n", 357, { img: "biryani" }],
      ["Vegetable dum biryani", "", "v", 327, { img: "vegbiryani" }],
      ["Mutton dum biryani", "", "n", 407],
      ["Prawns dum biryani", "", "n", 457],
      ["Fish tikka biryani", "", "n", 387]
    ]},
    { id: "sides", name: "Rice, dal and breads", img: "noodles", items: [
      ["Fried rice", "", "b", VC(257, 287), { img: "friedrice" }],
      ["Hakka noodles", "", "b", VC(267, 297), { img: "noodles" }],
      ["Dal khichdi", "", "v", 277],
      ["Jeera rice", "", "v", 197],
      ["Steamed rice", "", "v", 177],
      ["Dal tadka", "", "v", 207],
      ["Dal fry", "", "v", 207],
      ["Naan", "", "v", [["Plain", 47], ["Butter", 57]]],
      ["Garlic naan", "", "v", 57],
      ["Tandoori roti", "", "v", [["Plain", 37], ["Butter", 47]]],
      ["Roasted papad", "Two pieces", "v", 87, { q: 1 }],
      ["Masala papad", "", "v", 157]
    ]},
    { id: "soup", name: "Soups and salads", img: "soup", items: [
      ["Cream soup", "Palak or tomato", "v", 177, { img: "soup" }],
      ["Tomato dhaniya shorba", "", "v", 177],
      ["Mushroom cappuccino", "", "v", 187],
      ["Cream of chicken", "", "n", 197],
      ["Manchow", "", "b", VC(177, 187)],
      ["Thai tom yum", "", "n", [["Chicken", 257], ["Seafood", 287]]],
      ["Greek salad", "", "b", VN(237, 277), { img: "salad" }],
      ["Mexican salad", "", "b", VN(237, 277)],
      ["Caesar salad", "", "b", VN(237, 277)],
      ["Green salad", "", "v", 127]
    ]},
    { id: "dessert", name: "Desserts", img: "brownie", items: [
      ["Sizzling brownie", "With ice cream", "v", 287, { img: "brownie" }],
      ["Hot gulab jamun", "With ice cream", "v", 167],
      ["Honey tossed noodles", "", "v", 197],
      ["Ice cream", "Ask what's in tonight", "v", 177]
    ]},
    { id: "zero", name: "Mocktails and shakes", img: "virgin", items: [
      ["Virgin mojito", "Watermelon, strawberry, mint or lime", "", 197, { img: "virgin" }],
      ["Go Touch", "Lime, orange, mint, ginger, soda", "", 197],
      ["V7 Punch", "Cranberry, grape, mint, vanilla ice cream", "", 197, { img: "punch" }],
      ["Rap Chick", "Mexican style", "", 197],
      ["Cold coffee", "", "", 217, { img: "coldcoffee" }],
      ["Kit Kat shake", "", "", 217],
      ["Fresh lime", "Soda or water", "", 117],
      ["Red Bull", "", "", 217],
      ["Canned juice", "", "", 137],
      ["Cola, Sprite, Thums Up", "", "", 57],
      ["Diet Coke or tonic", "", "", 67],
      ["Mineral water or soda", "", "", 37]
    ]}
  ];

  var bar = [
    { id: "draught", name: "Draught beer", img: "tap", items: [
      ["Kingfisher", "", "", DR(157, 577, 997), { img: "draught" }],
      ["Kingfisher Ultra", "", "", DR(237, 897, 1577), { img: "draught" }],
      ["Bira White", "", "", DR(237, 897, 1577), { img: "draught" }],
      ["Bira Blonde", "", "", DR(237, 897, 1577), { img: "draught" }]
    ]},
    { id: "beer", name: "Bottled beer", img: "pint", items: [
      ["Kingfisher", "", "", PT(197, 917), { img: "pint" }],
      ["Kingfisher Ultra", "", "", PT(267, 1117)],
      ["Kingfisher Ultra Witbier", "", "", PT(267, 1117)],
      ["Tuborg", "", "", PT(247, 1017)],
      ["Tuborg Strong", "", "", PT(267, 1117)],
      ["Carlsberg", "", "", PT(247, 1017)],
      ["Bira White", "", "", PT(267, 1117)],
      ["Heineken", "", "", PT(267, 1117)],
      ["Budweiser", "", "", PT(277, 1187)],
      ["Budweiser Magnum", "", "", PT(287, 1257)],
      ["Corona", "", "", PT(427, 1687)],
      ["Hoegaarden", "", "", PT(427, 1687)],
      ["Bacardi Breezer", "", "", PT(277, 997)]
    ]},
    { id: "liit", name: "Long Island iced teas", img: "liit", items: [
      ["The Classic LIIT", "Gin, vodka, white rum, tequila, orange liqueur, cola", "", LI, { img: "liit" }],
      ["Long Beach iced tea", "The classic, with cranberry instead of cola", "", LI],
      ["Rap Chick", "With blue curaçao and Red Bull", "", LI],
      ["Zingat", "With pineapple juice and Sprite", "", LI],
      ["Zombie iced tea", "Gin, white rum, tequila, topped with beer", "", LI]
    ]},
    { id: "gala", name: "The gala cocktails", img: "cocktails", items: [
      ["Zesty Colada", "Vodka, pineapple, coconut, basil, lemongrass", "", 357, { img: "cocktails" }],
      ["Roadside Mule", "Gin, pomegranate, curry leaves, cumin, ginger ale", "", 357],
      ["Johnnie Ginger", "Red Label, ginger ale, lime, Angostura", "", 357],
      ["London Garden", "Gin, pineapple, basil, cucumber, lime", "", 357, { img: "mojito" }],
      ["Moscow Mule", "Vodka, beer, ginger, lime", "", 357],
      ["Zombie Ice Tea", "Vodka, rum, gin, whiskey, tequila, topped with beer", "", 557],
      ["Queen of King", "Kahlúa, Baileys, vodka", "", 377],
      ["Rum Ka Gum", "White rum, triple sec, lime, cola", "", 357]
    ]},
    { id: "classics", name: "Classic cocktails", img: "cosmo", items: [
      ["V7 Cosmo", "Vodka, triple sec, cranberry, orange or pineapple", "", 357, { img: "cosmo" }],
      ["V7 Sour", "Whiskey, triple sec, lime, orange and pineapple", "", 357, { img: "sour" }],
      ["Mojito", "Classic, strawberry or watermelon", "", 357, { img: "mojito" }],
      ["Margarita", "Classic, green apple, strawberry, watermelon or kiwi", "", 357],
      ["Pink Lady", "Gin, egg white, grenadine, lime", "", 357],
      ["Black Russian", "Vodka, coffee liqueur", "", 387],
      ["Negroni", "Gin, sweet vermouth, Campari", "", 347],
      ["Old Fashioned", "Whiskey, sugar, bitters", "", 347, { img: "whisky" }],
      ["Mint Julep", "Whiskey, mint, lime", "", 347],
      ["Smoked Sangria", "Red or white wine, brandy, orange", "", 347],
      ["Tequila Sunrise", "Tequila, orange, grenadine", "", 347]
    ]},
    { id: "shooters", name: "Shooters", img: "shots", items: [
      ["B-52", "Vodka, Kahlúa, Baileys", "", 397],
      ["French Kiss", "Baileys, Kahlúa, white rum", "", 357],
      ["Damn Hot Shot", "Whiskey, rum, vodka, orange", "", 377],
      ["Margarita Shot", "Tequila, lime, triple sec", "", 287],
      ["Play Mate Tokyo", "Vodka, lime, blue curaçao", "", 287],
      ["Brain Teaser", "White rum, peach, pineapple", "", 277],
      ["Sex on the Beach", "Vodka, orange, cranberry", "", 287],
      ["Sunrise", "Vodka, orange, grenadine", "", 287],
      ["Jägerbomb", "Jägermeister, Red Bull", "", 497]
    ]},
    { id: "whisky", name: "Whisky", img: "whisky", items: [
      ["Glenfiddich 12", "Single malt", "", SP(587, 9097)],
      ["Glenlivet 12", "Single malt", "", SP(587, 9097)],
      ["JW Double Black", "", "", SP(497, 8197)],
      ["Chivas Regal", "", "", SP(497, 7997)],
      ["JW Black Label", "", "", SP(457, 7997)],
      ["Jack Daniel's", "Tennessee", "", SP(457, 7557)],
      ["Jim Beam", "Bourbon", "", SP(427, 6097)],
      ["JW Red Label", "", "", SP(297, 5197)],
      ["Ballantine's", "", "", SP(297, 5197)],
      ["Black & White", "", "", SP(287, 5197)],
      ["VAT 69", "", "", SP(287, 5197)],
      ["Teacher's 50", "", "", SP(287, 5197)],
      ["Black Dog", "", "", SP(287, 5197)],
      ["Teacher's Highland Cream", "", "", SP(277, 5197)],
      ["J&B Rare", "", "", SP(267, 4997)],
      ["100 Pipers", "", "", SP(237, 4997)],
      ["Oaksmith Gold", "", "", SP(187, 3557)],
      ["Oaksmith Silver", "", "", SP(177, 3557)],
      ["Blenders Pride", "", "", SP(177, 3557)]
    ]},
    { id: "spirits", name: "Vodka, gin, rum and tequila", img: "mojito", items: [
      ["Grey Goose", "Vodka", "", SP(457, 8557)],
      ["Absolut", "Vodka, plain or flavoured", "", SP(327, 6777)],
      ["Smirnoff", "Vodka", "", SP(167, 3227)],
      ["Smirnoff flavoured", "Vodka", "", SP(187, 3227)],
      ["Beefeater", "Gin", "", SP(347, 5697)],
      ["Bombay Sapphire", "Gin", "", SP(347, 5697)],
      ["Bacardi", "Rum, white or lemon", "", SP(167, 3227)],
      ["Captain Morgan", "Rum", "", SP(167, 3227)],
      ["Old Monk", "Rum", "", SP(147, 1597)],
      ["Camino Gold", "Tequila", "", SP(327, 5887)],
      ["Camino Silver", "Tequila", "", SP(297, 5547)],
      ["Don Angel", "Tequila", "", SP(297, 5547)],
      ["Desmondji", "Agave", "", SP(287, 5587)],
      ["Martell", "Brandy", "", SP(477, 7797)],
      ["Honey Bee", "Brandy", "", SP(177, 3297)],
      ["Jägermeister", "Liqueur", "", SP(437, 7777)],
      ["Baileys Irish Cream", "Liqueur", "", SP(397, 6667)],
      ["Sambuca", "Liqueur", "", SP(287, 5577)],
      ["Kahlúa", "Liqueur", "", SP(287, 5577)]
    ]},
    { id: "wine", name: "Wine and bubbles", img: "wine", items: [
      ["Jacob's Creek Shiraz", "Red", "", WN(367, 1897), { img: "wine" }],
      ["Jacob's Creek Chardonnay", "White", "", WN(367, 1997)],
      ["Sula Satori Merlot", "Red", "", WN(357, 1597)],
      ["Sula Chenin Blanc", "White", "", WN(357, 1697)],
      ["Sula Zinfandel", "", "", WN(357, 1787)],
      ["Sula Rosé", "", "", WN(387, 1497)],
      ["Sula Brut", "Sparkling", "", WN(527, 2887)]
    ]}
  ];

  function shape(list, side) {
    return list.map(function (c) {
      return { id: c.id, name: c.name, img: c.img, side: side, items: c.items.map(function (i) {
        var o = i[4] || {};
        return {
          id: c.id + "-" + i[0].toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          name: i[0], desc: i[1], type: i[2],
          prices: Array.isArray(i[3]) ? i[3] : [["", i[3]]],
          img: o.img || "", check: !!o.q
        };
      }) };
    });
  }
  var MENU = { food: shape(food, "food"), bar: shape(bar, "bar") };
  if (typeof module !== "undefined" && module.exports) module.exports = MENU;
  else root.MENU = MENU;
})(this);
