require("dotenv").config();
const mongoose = require("mongoose");
const MenuItem = require("./models/MenuItem");

const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/caffine_db";

const items = [
  {
    name: "Cappuccino",
    category: "Hot Coffee",
    description: "Rich espresso topped with velvety steamed milk and microfoam.",
    price: 450,
    inStock: true,
    prepTimeMinutes: 4,
    image: "https://cdn.britannica.com/17/234017-050-F665E64D/cappuccino-Rome-Italy.jpg",
  },
  {
    name: "Iced Latte",
    category: "Cold Coffee",
    description: "Double-shot espresso poured over chilled milk and crystal ice.",
    price: 520,
    inStock: true,
    prepTimeMinutes: 3,
    image: "https://www.whiskaffair.com/wp-content/uploads/2020/12/Iced-Vanilla-Latte-2-1.jpg",
  },
  {
    name: "Espresso",
    category: "Hot Coffee",
    description: "Pure, bold single-origin shot with golden crema.",
    price: 400,
    inStock: false,
    prepTimeMinutes: 2,
    image: "https://www.drurycoffee.com/wp-content/uploads/2019/02/Espresso1.jpg",
  },
  {
    name: "Cold Brew",
    category: "Cold Coffee",
    description: "18-hour slow-steeped dark roast served crisp and smooth.",
    price: 560,
    inStock: true,
    prepTimeMinutes: 2,
    image: "https://www.adamsandrussell.co.uk/wp-content/uploads/2018/09/how-to-cold-brew-coffee-at-home-1-scaled.jpg",
  },
  {
    name: "Caramel Macchiato",
    category: "Hot Coffee",
    description: "Steamed milk layered with espresso and buttery caramel drizzle.",
    price: 540,
    inStock: true,
    prepTimeMinutes: 5,
    image: "https://www.folgerscoffee.com/cms/images/caramel-macchiato-1.jpg",
  },
  {
    name: "Butter Croissant",
    category: "Bakery",
    description: "Flaky, golden French pastry baked fresh every morning.",
    price: 320,
    inStock: true,
    prepTimeMinutes: 2,
    image: "https://cdn.britannica.com/65/235965-050-A5D740E2/Croissants-jar-of-jam.jpg",
  },
];

async function seedDB() {
  try {
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB connected");
    await MenuItem.deleteMany();
    await MenuItem.insertMany(items);
    console.log(`✅ Database seeded with ${items.length} CAFFINE items!`);
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
  } finally {
    await mongoose.connection.close();
  }
}

seedDB();
