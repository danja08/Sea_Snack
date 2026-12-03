// flags: hit/new/spicy; old = цена до скидки; opts = варианты фасовки (price — итоговая цена за вариант)
// img: файл в assets/img/products (если есть), иначе плейсхолдер с иконкой категории.
const P = (cat, id, name, en, price, unit, extra = {}) => ({ cat, id, name, en, price, unit, rating: 4.5, ...extra });

export const PRODUCTS = [
  // ---- Кухня (до 21:40) ----
  P('kitchen','pancake-caviar','Блинчики с красной икрой','Pancakes with red caviar',570,'порция',{img:'pancake-caviar',hit:1,rating:4.9,desc:'Тонкие домашние блинчики с лососёвой икрой и сметаной. Подаём тёплыми.',specs:{Вес:'220 г',Кухня:'Русская'}}),
  P('kitchen','pancake-plain','Блинчики без начинки','Pancakes',110,'порция',{img:'pancake-plain',rating:4.6,desc:'Классические тонкие блинчики. Подаются со сметаной и джемом.',specs:{Вес:'180 г'}}),
  P('kitchen','pancake-salmon','Блинчики с сёмгой','Pancakes with salmon',320,'порция',{rating:4.8,desc:'Блинчики с слабосолёной сёмгой и сливочным сыром.',specs:{Вес:'210 г'}}),
  P('kitchen','omelette-crab','Омлет с мясом камчатского краба','Omelette with Kamchatka crab',290,'порция',{img:'omelette-crab',new:1,rating:4.8,desc:'Нежный рулет-омлет с мясом камчатского краба и зеленью.',specs:{Вес:'230 г'}}),
  P('kitchen','omelette-tuna','Омлет с тунцом','Omelette with tuna & cream cheese',190,'порция',{img:'omelette-tuna',rating:4.7,desc:'Омлет-рулет с тунцом и сливочным сыром.',specs:{Вес:'220 г'}}),
  P('kitchen','ukha','Уха из лосося','Salmon fish soup',260,'порция',{rating:4.6,desc:'Прозрачная уха на лососёвом бульоне с картофелем и укропом.',specs:{Объём:'350 мл'}}),
  P('kitchen','shrimp-skewers','Шашлычки из креветок','Shrimp skewers',380,'4 шт',{img:'shrimp-skewers',rating:4.8,spicy:1,desc:'Тигровые креветки на гриле с чесночно-лимонным маринадом.',specs:{Вес:'200 г',Острота:'лёгкая'}}),
  P('kitchen','pelmeni-crab','Пельмени с крабом','Crab dumplings',280,'порция',{rating:4.5,desc:'Домашние пельмени с мясом краба, подаются с маслом и зеленью.',specs:{Вес:'250 г'}}),
  P('kitchen','syrniki','Сырники со сметаной','Cottage cheese pancakes',190,'порция',{rating:4.7,desc:'Золотистые сырники из фермерского творога.',specs:{Вес:'200 г'}}),
  // ---- Рыба ----
  P('fish','salmon-salted','Сёмга слабосолёная','Lightly salted salmon',290,'100 г',{rating:4.9,hit:1,desc:'Нарезка из филе сёмги мягкого посола, без консервантов.',specs:{Посол:'слабый'},opts:[{l:'100 г',p:290},{l:'250 г',p:690},{l:'500 г',p:1290}]}),
  P('fish','trout-salted','Форель слабосолёная','Lightly salted trout',240,'100 г',{rating:4.7,desc:'Филе форели лёгкого посола.',specs:{Посол:'слабый'},opts:[{l:'100 г',p:240},{l:'250 г',p:580}]}),
  P('fish','mackerel-smoked','Скумбрия холодного копчения','Cold smoked mackerel',220,'1 шт',{rating:4.5,desc:'Целая тушка холодного копчения, сочная и ароматная.',specs:{Копчение:'холодное'}}),
  P('fish','herring','Сельдь пряного посола','Spiced herring',190,'250 г',{rating:4.4,desc:'Сельдь в пряной заливке, классический закусочный посол.',specs:{Вес:'250 г'}}),
  // ---- Морепродукты ----
  P('seafood','tiger-shrimp','Креветки тигровые','Tiger shrimp',690,'500 г',{hit:1,rating:4.8,desc:'Варёно-мороженые тигровые креветки, размер 16/20.',specs:{Размер:'16/20',Состояние:'варёно-мороженые'},opts:[{l:'500 г',p:690},{l:'1 кг',p:1290,tag:'−7%'}]}),
  P('seafood','king-crab','Камчатский краб, фаланга','King crab leg',1450,'1 шт',{new:1,rating:4.9,desc:'Фаланга камчатского краба, варёно-мороженая.',specs:{Вес:'≈300 г'}}),
  P('seafood','mussels','Мидии в раковине','Mussels in shell',320,'500 г',{rating:4.4,desc:'Мидии на створке, быстро готовятся на пару.',specs:{Вес:'500 г'}}),
  P('seafood','scallop','Гребешок','Scallop',590,'250 г',{rating:4.8,desc:'Мясо морского гребешка, охлаждённое.',specs:{Вес:'250 г'}}),
  P('seafood','squid','Кальмар, тушки','Squid tubes',260,'500 г',{rating:4.5,desc:'Очищенные тушки кальмара.',specs:{Вес:'500 г'}}),
  P('seafood','octopus','Осьминог','Octopus',980,'1 кг',{rating:4.6,desc:'Осьминог варёно-мороженый, готов к гриллю.',specs:{Вес:'1 кг'}}),
  // ---- Икра ----
  P('caviar','caviar-keta','Икра кеты','Chum salmon caviar',590,'100 г',{img:'caviar-keta',hit:1,rating:4.9,desc:'Крупная зернистая икра кеты классического посола.',specs:{Посол:'классический'},opts:[{l:'100 г',p:590},{l:'200 г',p:1100,tag:'−7%'},{l:'500 г',p:2650,tag:'−10%'}]}),
  P('caviar','caviar-pink','Икра горбуши','Pink salmon caviar',520,'100 г',{rating:4.7,desc:'Нежная икра горбуши, мелкая и яркая.',specs:{Посол:'классический'}}),
  P('caviar','caviar-trout','Икра форели','Trout caviar',450,'100 г',{rating:4.6,desc:'Икра форели с мягким вкусом.',specs:{Посол:'слабый'}}),
  P('caviar','masago','Икра мойвы масаго','Masago capelin roe',190,'100 г',{new:1,rating:4.3,desc:'Масаго для суши и закусок.',specs:{Вес:'100 г'}}),
  // ---- Сушёное и вяленое ----
  P('dried','gorbusha-sticks','Горбуша палочки, сушено-вяленые','Pink salmon sticks, medium well dried',175,'50 г',{img:'gorbusha-sticks',hit:1,rating:4.8,desc:'Палочки из горбуши сушено-вяленого посола. К пиву и просто так.',specs:{Вес:'50 г'}}),
  P('dried','keta-sticks','Кета палочки, сушено-вяленые','Chum salmon sticks, medium well dried',200,'50 г',{img:'keta-sticks',rating:4.8,desc:'Палочки из кеты, плотные и ароматные.',specs:{Вес:'50 г'}}),
  P('dried','squid-dried','Кальмар сушёный, полоски','Dried squid strips',150,'50 г',{rating:4.4,spicy:1,desc:'Классический снэк, слегка пряный.',specs:{Вес:'50 г'}}),
  P('dried','smelt','Корюшка вяленая','Dried smelt',190,'100 г',{rating:4.5,desc:'Вяленая корюшка с огурцовым ароматом.',specs:{Вес:'100 г'}}),
  P('dried','salmon-chips','Чипсы из лосося','Salmon chips',160,'40 г',{new:1,old:190,rating:4.6,desc:'Хрустящие чипсы из лососёвой кожи.',specs:{Вес:'40 г'}}),
  // ---- Снэки ----
  P('snacks','mussels-oil','Мидии в масле','Mussels in oil',170,'100 г',{rating:4.4,desc:'Копчёные мидии в подсолнечном масле.',specs:{Вес:'100 г'}}),
  P('snacks','fish-chips','Рыбные чипсы','Fish chips',120,'60 г',{rating:4.2,desc:'Хрустящие чипсы из белой рыбы.',specs:{Вес:'60 г'}}),
  P('snacks','crab-snack','Крабовые палочки-снэк','Crab sticks snack',140,'80 г',{old:160,rating:4.3,desc:'Сушёные крабовые палочки.',specs:{Вес:'80 г'}}),
  // ---- Пиво и сидр ----
  P('beer','kilkenny','Kilkenny','Kilkenny',300,'0,5 л',{rating:4.8,desc:'Пиво имеет матовый, довольно насыщенный красно-рубиновый цвет и красивую сливочную пену. Хорошо выраженный солодовый вкус гармонично дополняет оттенки орехов и карамели. Послевкусие отличается чудесно сбалансированной, приятной горчинкой.',specs:{Цвет:'Красное',Тип:'Ирландский эль',Крепость:'4,3%'},opts:[{l:'0,5 л',p:300},{l:'1 л',p:540,tag:'−10%'},{l:'1,5 л',p:810,tag:'−10%'}]}),
  P('beer','magners','Magners Original','Magners Original, 330 ml',175,'0,33 л',{img:'magners',new:1,rating:4.7,desc:'Ирландский сидр из яблок, подаётся охлаждённым со льдом.',specs:{Тип:'Сидр',Крепость:'4,5%'}}),
  P('beer','guinness','Guinness','Guinness Draught',220,'0,5 л',{rating:4.8,desc:'Тёмный стаут с кремовой пеной и нотами обжаренного ячменя.',specs:{Тип:'Стаут',Крепость:'4,2%'}}),
  P('beer','heineken','Heineken разливное','Heineken draught',160,'0,5 л',{old:180,rating:4.4,desc:'Светлый лагер, лёгкий и освежающий.',specs:{Тип:'Лагер',Крепость:'5%'},opts:[{l:'0,5 л',p:160},{l:'1 л',p:290,tag:'−10%'}]}),
  P('beer','chang','Chang','Chang Classic',80,'0,33 л',{rating:4.0,desc:'Тайский светлый лагер.',specs:{Тип:'Лагер',Крепость:'5%'}}),
  // ---- Безалкогольное ----
  P('soft','mors','Морс клюквенный','Cranberry drink',140,'1 л',{rating:4.5,desc:'Домашний морс из клюквы.',specs:{Объём:'1 л'}}),
  P('soft','kvass','Квас хлебный','Bread kvass',120,'1 л',{rating:4.3,desc:'Живой хлебный квас.',specs:{Объём:'1 л'}}),
  P('soft','tarhun','Лимонад «Тархун»','Tarragon lemonade',90,'0,5 л',{old:100,rating:4.4,desc:'Освежающий лимонад с тархуном.',specs:{Объём:'0,5 л'}}),
];
// нормализация: у товара без opts — один вариант; sale = old
for (const p of PRODUCTS) { p.sale = !!p.old; p.optsN = p.opts && p.opts.length > 1; }
