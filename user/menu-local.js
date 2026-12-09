/* Carta de respaldo. Se usa cuando Firebase no está configurado (config.js con
   valores de ejemplo) o cuando la base de datos todavía no tiene productos.
   Para cambiar precios sin tocar código, configura Firebase y usa admin/admin.html. */
window.MENU_LOCAL = {
  pizzas: [
    { nombre: "Margarita", descripcion: "Salsa de tomate, mozzarella fresca y albahaca.", precio: 28000 },
    { nombre: "Pepperoni", descripcion: "Mozzarella y abundante pepperoni.", precio: 32000 },
    { nombre: "Hawaiana", descripcion: "Jamón, piña caramelizada y mozzarella.", precio: 32000 },
    { nombre: "Cuatro quesos", descripcion: "Mozzarella, parmesano, gorgonzola y queso crema.", precio: 36000 },
    { nombre: "Pollo y champiñones", descripcion: "Pollo desmechado, champiñones salteados y cebolla.", precio: 35000 },
    { nombre: "Carnes", descripcion: "Pepperoni, jamón, tocineta y carne molida.", precio: 38000 }
  ],
  bebidas: [
    { nombre: "Gaseosa 1,5 L", descripcion: "Cola, naranja o limón.", precio: 9000 },
    { nombre: "Limonada natural", descripcion: "Hecha al momento, con o sin hierbabuena.", precio: 7000 },
    { nombre: "Jugo en agua", descripcion: "Mora, lulo o maracuyá.", precio: 8000 },
    { nombre: "Agua 600 ml", descripcion: "Con o sin gas.", precio: 3000 },
    { nombre: "Cerveza", descripcion: "Nacional, bien fría.", precio: 8000 }
  ],
  textos: null
};
