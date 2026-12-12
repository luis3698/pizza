/* Carta de respaldo y de ejemplo. Se usa cuando Firebase no está configurado
   (config.js con valores de ejemplo) o cuando la base de datos todavía no tiene
   productos. Con Firebase puedes editar todo desde /admin/ sin tocar código.

   imagen: ruta sin extensión (se buscan -360/-720 en .avif y .webp) o una URL https.
   etiquetas: "favorita", "nueva", "picante", "vegetariana".
   en: traducción opcional al inglés. */
window.MENU_LOCAL = {
  pizzas: [
    { id: "margarita", imagen: "img/carta/margarita", nombre: "Margarita", descripcion: "Salsa de tomate, mozzarella fresca y albahaca.", precio: 28000, etiquetas: ["vegetariana", "favorita"],
      en: { nombre: "Margherita", descripcion: "Tomato sauce, fresh mozzarella and basil." } },
    { id: "pepperoni", imagen: "img/carta/pepperoni", nombre: "Pepperoni", descripcion: "Mozzarella y abundante pepperoni.", precio: 32000, etiquetas: ["favorita", "picante"],
      en: { nombre: "Pepperoni", descripcion: "Mozzarella and plenty of pepperoni." } },
    { id: "hawaiana", imagen: "img/carta/hawaiana", nombre: "Hawaiana", descripcion: "Jamón, piña caramelizada y mozzarella.", precio: 32000, etiquetas: [],
      en: { nombre: "Hawaiian", descripcion: "Ham, caramelized pineapple and mozzarella." } },
    { id: "cuatro-quesos", imagen: "img/carta/cuatro-quesos", nombre: "Cuatro quesos", descripcion: "Mozzarella, parmesano, gorgonzola y queso crema.", precio: 36000, etiquetas: ["vegetariana", "nueva"],
      en: { nombre: "Four cheese", descripcion: "Mozzarella, parmesan, gorgonzola and cream cheese." } },
    { id: "pollo-champinones", imagen: "img/carta/pollo-champinones", nombre: "Pollo y champiñones", descripcion: "Pollo desmechado, champiñones salteados y cebolla.", precio: 35000, etiquetas: ["nueva"],
      en: { nombre: "Chicken and mushroom", descripcion: "Shredded chicken, sautéed mushrooms and onion." } },
    { id: "carnes", imagen: "img/carta/carnes", nombre: "Carnes", descripcion: "Pepperoni, jamón, tocineta y carne molida.", precio: 38000, etiquetas: ["picante"],
      en: { nombre: "Meat lovers", descripcion: "Pepperoni, ham, bacon and ground beef." } }
  ],
  bebidas: [
    { id: "gaseosa", nombre: "Gaseosa 1,5 L", descripcion: "Cola, naranja o limón.", precio: 9000,
      en: { nombre: "Soda 1.5 L", descripcion: "Cola, orange or lemon." } },
    { id: "limonada", imagen: "img/carta/limonada", nombre: "Limonada natural", descripcion: "Hecha al momento, con o sin hierbabuena.", precio: 7000,
      en: { nombre: "Fresh lemonade", descripcion: "Made to order, with or without mint." } },
    { id: "jugo", nombre: "Jugo en agua", descripcion: "Mora, lulo o maracuyá.", precio: 8000,
      en: { nombre: "Fruit juice", descripcion: "Blackberry, lulo or passion fruit, made with water." } },
    { id: "agua", nombre: "Agua 600 ml", descripcion: "Con o sin gas.", precio: 3000,
      en: { nombre: "Water 600 ml", descripcion: "Still or sparkling." } },
    { id: "cerveza", nombre: "Cerveza", descripcion: "Nacional, bien fría.", precio: 8000,
      en: { nombre: "Beer", descripcion: "Local lager, ice cold." } }
  ],
  promos: [
    { id: "combo-pareja", imagen: "img/carta/pepperoni", nombre: "Combo pareja", descripcion: "2 pizzas medianas (Margarita o Pepperoni) y una gaseosa de 1,5 L.", precio: 62000, vigencia: "Todos los días",
      en: { nombre: "Couple combo", descripcion: "2 medium pizzas (Margherita or Pepperoni) and a 1.5 L soda.", vigencia: "Every day" } },
    { id: "combo-amigos", imagen: "img/carta/carnes", nombre: "Combo amigos", descripcion: "1 pizza familiar de Carnes y 2 limonadas naturales.", precio: 64000, vigencia: "Fines de semana",
      en: { nombre: "Friends combo", descripcion: "1 family-size Meat lovers pizza and 2 fresh lemonades.", vigencia: "Weekends" } }
  ],
  textos: null
};
