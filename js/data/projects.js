/* 3D и 2D работы. Здесь прописываются .glb модели: model:"models/файл.glb", poster — картинка-превью, mb — размер в МБ */

const PROJECTS = [
  // 3D
  { title:"My Melody", desc:"Персонаж в стиле Sanrio. Мягкие формы, чистый силуэт, проработанная голова и аксессуары. Готова для стилизованных сцен и персонажных портфолио.", model:"models/mel2.glb", poster:"images/3d/mel2.webp", mb:1.4, cat:"3D", tags:["3ds Max","Character"] },
  { title:"Тактический нож", desc:"Компактный нож с эргономичной рукоятью и реалистичным металлом. Подходит для survival-сцен и детализированного реквизита.", model:"models/kn.glb", poster:"images/3d/kn.webp", mb:0.8, cat:"3D", tags:["3ds Max","Props"] },
  { title:"Кола & Напитки", desc:"Пара банок с точной передачей фирменных цветов и бликов. Готовы к ритейл-визуализации и игровым сценам.", model:"models/kolala.glb", poster:"images/3d/kolala.webp", mb:0.7, cat:"3D", tags:["3ds Max","Props"] },
  { title:"Грибы", desc:"Набор органических моделей с естественными формами и цветами. Для экстерьера, флоры и макро-сцен.", model:"models/ggg.glb", poster:"images/3d/ggg.webp", mb:0.1, cat:"3D", tags:["3ds Max","Nature"] },
  { title:"Пловчиха", desc:"Упрощённая фигура с чистой анатомией. Хороший манекен для спортивных сцен, тестов анимации и фоновых персонажей.", model:"models/nnnnn.glb", poster:"images/3d/nnnnn.webp", mb:0.4, cat:"3D", tags:["3ds Max","Character"] },
  { title:"Якоря", desc:"Классический и «бабочка». Чистые формы, базовые текстуры — идеальный декор для морских и пиратских локаций.", model:"models/uuu.glb", poster:"images/3d/uuu.webp", mb:2.4, cat:"3D", tags:["3ds Max","Props"] },
  { title:"Винт", desc:"Механическая деталь с простой геометрией и металлическими материалами. Для механизмов, техники и декора.", model:"models/zzz.glb", poster:"images/3d/zzz.webp", mb:0.4, cat:"3D", tags:["3ds Max","Hard-surface"] },
  { title:"Каменная статуя", desc:"Чистая геометрия без текстур. Полная свобода для PBR-материалов — от античного мрамора до бетона.", model:"models/statu.glb", poster:"images/3d/statu.webp", mb:3.7, cat:"3D", tags:["3ds Max","Sculpture"] },

  // 2D
  { title:"Стартовое окно", desc:"Настроила яркость, тон и экспозицию фона, добавила кнопки запуска игры.", img:"images/ui-start.jpg", model:"", cat:"2D", tags:["Photoshop","UI"] },
  { title:"Окно настроек", desc:"Осветлила фон, добавила заголовки, ползунки громкости и кнопки управления.", img:"images/ui-settings.jpg", model:"", cat:"2D", tags:["Photoshop","UI"] },
  { title:"Выбор уровня и персонажа", desc:"Три локации (дом, лес, кладбище) и три персонажа с кратким описанием характеристик.", img:"images/ui-levels.jpg", model:"", cat:"2D", tags:["Photoshop","UI"] },
  { title:"Окно загрузки", desc:"Фон с надписью и индикатором загрузки в стиле игры.", img:"images/ui-loading.jpg", model:"", cat:"2D", tags:["Photoshop","UI"] }
];
