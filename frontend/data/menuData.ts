export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  isVeg: boolean;
  isPopular?: boolean;
  image?: string;
}

export const MENU_CATEGORIES = [
  "All",
  "Specialty Coffee",
  "Cold Brew & Iced",
  "Matcha & Teas",
  "Appetizers & Bites",
  "Burgers & Sandwiches",
  "Pizza & Pasta",
  "Desserts & Bakery",
] as const;

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Specialty Coffee
  {
    id: "sp-1",
    name: "Liebe Signature Flat White",
    category: "Specialty Coffee",
    price: 210,
    description: "Double shot of single-origin espresso with silky, velvety micro-foamed milk.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "sp-2",
    name: "Classic Cappuccino",
    category: "Specialty Coffee",
    price: 190,
    description: "Rich espresso balanced with equal parts steamed milk and deep velvety froth.",
    isVeg: true,
  },
  {
    id: "sp-3",
    name: "Pour-Over V60",
    category: "Specialty Coffee",
    price: 230,
    description: "Slow hand-poured single estate Arabica with clear notes of roasted almond and citrus.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "sp-4",
    name: "Belgian Hot Chocolate",
    category: "Specialty Coffee",
    price: 240,
    description: "Melted 54% dark Callebaut chocolate infused in whole milk, topped with torched marshmallow.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "sp-5",
    name: "Affogato al Caffe",
    category: "Specialty Coffee",
    price: 180,
    description: "Scoop of Tahitian Madagascar vanilla bean gelato drowned in a hot shot of espresso.",
    isVeg: true,
  },

  // Cold Brew & Iced
  {
    id: "cb-1",
    name: "18-Hour Steeped Cold Brew",
    category: "Cold Brew & Iced",
    price: 210,
    description: "Slow cold extracted Arabica blend with low acidity and deep chocolate finish.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "cb-2",
    name: "Orange & Tonic Cold Brew",
    category: "Cold Brew & Iced",
    price: 250,
    description: "Fizzy botanical tonic water, freshly squeezed Valencia orange essence, and a bold float of cold brew.",
    isVeg: true,
  },
  {
    id: "cb-3",
    name: "Lotus Biscoff Frappe",
    category: "Cold Brew & Iced",
    price: 280,
    description: "Espresso blended with creamy Belgian Biscoff spread, crushed speculoos biscuits and whipped cream.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "cb-4",
    name: "Vietnamese Shakerato",
    category: "Cold Brew & Iced",
    price: 220,
    description: "Dark roasted espresso hard-shaken over ice with sweetened condensed milk.",
    isVeg: true,
  },

  // Matcha & Teas
  {
    id: "mt-1",
    name: "Uji Ceremonial Matcha Latte",
    category: "Matcha & Teas",
    price: 260,
    description: "First-harvest stone-ground Japanese Uji matcha whisked with oat or regular milk.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "mt-2",
    name: "Strawberry Cream Matcha",
    category: "Matcha & Teas",
    price: 280,
    description: "Layered artisanal strawberry coulis, silky milk, and topped with vibrant green matcha foam.",
    isVeg: true,
  },
  {
    id: "mt-3",
    name: "Hibiscus Berry Iced Tea",
    category: "Matcha & Teas",
    price: 190,
    description: "Brewed whole Egyptian hibiscus petals, fresh mint sprigs, and wild berry reduction.",
    isVeg: true,
  },

  // Appetizers & Bites
  {
    id: "ap-1",
    name: "Truffle Parmesan Loaded Fries",
    category: "Appetizers & Bites",
    price: 230,
    description: "Golden crispy skinny fries tossed in white truffle oil, grated aged parmesan, and chives.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "ap-2",
    name: "Liebe Darjeeling Chicken Momos",
    category: "Appetizers & Bites",
    price: 220,
    description: "Thin-wrapper steamed dumplings stuffed with minced organic chicken, coriander and fiery smoked chili dip.",
    isVeg: false,
    isPopular: true,
  },
  {
    id: "ap-3",
    name: "Pan-Fried Paneer & Corn Dimsums",
    category: "Appetizers & Bites",
    price: 200,
    description: "Crispy-bottom dumplings filled with seasoned cottage cheese, sweet corn, and scallions.",
    isVeg: true,
  },
  {
    id: "ap-4",
    name: "Garlic Butter Brioche Crostini",
    category: "Appetizers & Bites",
    price: 210,
    description: "Toasted brioche smeared with roasted garlic butter, confit cherry tomatoes, and fresh bocconcini.",
    isVeg: true,
  },

  // Burgers & Sandwiches
  {
    id: "bg-1",
    name: "Liebe Crunch Chicken Brioche Burger",
    category: "Burgers & Sandwiches",
    price: 320,
    description: "Buttermilk marinated crispy fried chicken, homemade pickled jalapeño slaw, smoked paprika aioli.",
    isVeg: false,
    isPopular: true,
  },
  {
    id: "bg-2",
    name: "Truffled Portobello Mushroom Burger",
    category: "Burgers & Sandwiches",
    price: 290,
    description: "Grilled garlic portobello steak, melted provolone cheese, caramelized balsamic onions, and rocket.",
    isVeg: true,
  },
  {
    id: "bg-3",
    name: "Pesto Bocconcini Focaccia",
    category: "Burgers & Sandwiches",
    price: 270,
    description: "House-baked olive focaccia layered with basil walnut pesto, sundried tomatoes, and buffalo mozzarella.",
    isVeg: true,
  },
  {
    id: "bg-4",
    name: "Smoked Chicken & Honey Mustard Panini",
    category: "Burgers & Sandwiches",
    price: 290,
    description: "Slow-smoked pulled chicken breast, aged cheddar, arugula, and whole grain Dijon mustard spread.",
    isVeg: false,
  },

  // Pizza & Pasta
  {
    id: "pp-1",
    name: "Classic Neapolitan Margherita",
    category: "Pizza & Pasta",
    price: 380,
    description: "San Marzano tomato sugo, fresh Fior di Latte mozzarella, fragrant sweet basil, and extra virgin olive oil.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "pp-2",
    name: "Smoked Chicken & Jalapeño Pizza",
    category: "Pizza & Pasta",
    price: 430,
    description: "House dough fermented for 48 hours, loaded with spiced smoked chicken, pickled jalapeños, and red onions.",
    isVeg: false,
  },
  {
    id: "pp-3",
    name: "Truffle Wild Mushroom Fettuccine",
    category: "Pizza & Pasta",
    price: 390,
    description: "Hand-rolled ribbon pasta in a velvety roasted garlic parmesan cream with sautéed shiitake and button mushrooms.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "pp-4",
    name: "Penne all'Arrabbiata",
    category: "Pizza & Pasta",
    price: 340,
    description: "Al dente penne tossed in slow-simmered spicy tomato sauce with crushed chili flakes, garlic, and fresh parsley.",
    isVeg: true,
  },

  // Desserts & Bakery
  {
    id: "ds-1",
    name: "Liebe Espresso Tiramisu",
    category: "Desserts & Bakery",
    price: 260,
    description: "Savoiardi ladyfingers soaked in Liebe single-origin espresso and dark rum essence, layered with light mascarpone.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "ds-2",
    name: "Burnt Basque Cheesecake",
    category: "Desserts & Bakery",
    price: 250,
    description: "Caramelized crust with a gooey, velvety molten center made from Philadelphia cream cheese.",
    isVeg: true,
    isPopular: true,
  },
  {
    id: "ds-3",
    name: "Flaky Pistachio Cruffin",
    category: "Desserts & Bakery",
    price: 220,
    description: "Laminated croissant dough baked into a muffin cup, filled with creamy Sicilian pistachio cream.",
    isVeg: true,
  },
  {
    id: "ds-4",
    name: "Warm Belgian Fudgy Brownie with Gelato",
    category: "Desserts & Bakery",
    price: 230,
    description: "Rich dark chocolate walnut brownie served warm with a scoop of vanilla bean gelato and salted caramel drizzle.",
    isVeg: true,
  },
];
