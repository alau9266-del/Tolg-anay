/* YAKI MAKI menu. Prices are SAMPLE values: replace with the real ones.
   Photos in img/ are sample photos too: replace the files, keep the names. */
window.MENU = {
  categories: [
    { id: 'rolls',  name: { kk: 'Роллдар', ru: 'Роллы',  en: 'Rolls'  } },
    { id: 'nigiri', name: { kk: 'Нигири',  ru: 'Нигири', en: 'Nigiri' } },
    { id: 'sets',   name: { kk: 'Сеттер',  ru: 'Сеты',   en: 'Sets'   } }
  ],

  addons: [
    { id: 'soy',    price: 150, name: { kk: 'Соя соусы', ru: 'Соевый соус', en: 'Soy sauce' } },
    { id: 'wasabi', price: 200, name: { kk: 'Васаби', ru: 'Васаби', en: 'Wasabi' } },
    { id: 'ginger', price: 200, name: { kk: 'Маринадталған имбирь', ru: 'Маринованный имбирь', en: 'Pickled ginger' } }
  ],

  items: [
    { id: 'dragon', cat: 'rolls', pcs: 8, price: 4290, img: 'img/dragon.jpg', chef: true, popular: true,
      name: { kk: 'Дракон', ru: 'Дракон', en: 'Dragon roll' },
      desc: { kk: 'Креветка, авокадо, унаги соусы.', ru: 'Креветка, авокадо, соус унаги.', en: 'Shrimp, avocado, unagi sauce.' },
      tags: { kk: ['Креветка', 'Авокадо', 'Унаги'], ru: ['Креветка', 'Авокадо', 'Унаги'], en: ['Shrimp', 'Avocado', 'Unagi'] } },

    { id: 'philly', cat: 'rolls', pcs: 8, price: 3990, img: 'img/philly.jpg', popular: true,
      name: { kk: 'Филадельфия', ru: 'Филадельфия', en: 'Philadelphia' },
      desc: { kk: 'Жас лосось, кілегейлі ірімшік және қияр.', ru: 'Свежий лосось, сливочный сыр и огурец.', en: 'Fresh salmon, cream cheese and cucumber.' },
      tags: { kk: ['Лосось', 'Ірімшік', 'Қияр'], ru: ['Лосось', 'Сыр', 'Огурец'], en: ['Salmon', 'Cream cheese', 'Cucumber'] } },

    { id: 'california', cat: 'rolls', pcs: 8, price: 3490, img: 'img/california.jpg', popular: true,
      name: { kk: 'Калифорния', ru: 'Калифорния', en: 'California' },
      desc: { kk: 'Краб, авокадо, қияр, тобико уылдырығы.', ru: 'Краб, авокадо, огурец, икра тобико.', en: 'Crab, avocado, cucumber, tobiko roe.' },
      tags: { kk: ['Краб', 'Авокадо', 'Тобико'], ru: ['Краб', 'Авокадо', 'Тобико'], en: ['Crab', 'Avocado', 'Tobiko'] } },

    { id: 'maki', cat: 'rolls', pcs: 8, price: 2290, img: 'img/maki.jpg', popular: true,
      name: { kk: 'Лосось маки', ru: 'Маки с лососем', en: 'Salmon maki' },
      desc: { kk: 'Лосось, күріш, нори.', ru: 'Лосось, рис, нори.', en: 'Salmon, rice, nori.' },
      tags: { kk: ['Лосось', 'Нори'], ru: ['Лосось', 'Нори'], en: ['Salmon', 'Nori'] } },

    { id: 'nigiri', cat: 'nigiri', pcs: 6, price: 2590, img: 'img/nigiri.jpg',
      name: { kk: 'Лосось нигири', ru: 'Нигири с лососем', en: 'Salmon nigiri' },
      desc: { kk: 'Күріш үстіндегі жас лосось тілімі.', ru: 'Ломтик свежего лосося на рисе.', en: 'A slice of fresh salmon on rice.' },
      tags: { kk: ['Лосось', 'Күріш'], ru: ['Лосось', 'Рис'], en: ['Salmon', 'Rice'] } },

    { id: 'assorti', cat: 'sets', pcs: 6, price: 5490, img: 'img/assorti.jpg',
      name: { kk: 'Ассорти сет', ru: 'Ассорти сет', en: 'Assorted set' },
      desc: { kk: 'Тунец, лосось, креветка, уылдырық, жыланбалық және тамаго.', ru: 'Тунец, лосось, креветка, икра, угорь и тамаго.', en: 'Tuna, salmon, shrimp, salmon roe, eel and tamago.' },
      tags: { kk: ['Тунец', 'Лосось', 'Жыланбалық'], ru: ['Тунец', 'Лосось', 'Угорь'], en: ['Tuna', 'Salmon', 'Eel'] } }
  ]
};
