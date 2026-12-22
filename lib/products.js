export const categories = [
  { slug: "mens-fashion", icon: "👔", name: "Men's Fashion", description: "Discover the latest men's fashion products." },
  { slug: "womens-fashion", icon: "👗", name: "Women's Fashion", description: "Discover the latest women's fashion products." },
  { slug: "beauty", icon: "💄", name: "Beauty & Skin Care", description: "Discover beauty and skin care products." },
  { slug: "toys", icon: "🧸", name: "Toys", description: "Discover fun and exciting toys for kids." },
  { slug: "mobile", icon: "📱", name: "Mobile & Tablets", description: "Discover the latest mobiles, tablets and accessories." },
  { slug: "bags", icon: "👜", name: "Bags", description: "Discover stylish and practical bags for everyday use." },
];

function item(id, category, name, price, image, description, brand = "QAVIRO", rating = 4.5) {
  return { id, category, name, price, image: `/images/${image}`, description, brand, rating };
}

export const featuredProducts = [
  item("headphones", "featured", "Wireless Headphones", 2500, "headphones.jpg", "High quality wireless headphones with clear sound and comfortable design."),
  item("smartwatch", "featured", "Smart Watch", 3500, "smartwatch.jpg", "Smart watch with modern design and useful everyday features."),
  item("shoes", "featured", "Running Shoes", 4000, "shoes.jpg", "Comfortable and stylish running shoes suitable for daily use and walking."),
  item("backpack", "featured", "Backpack", 2000, "backpack.jpg", "Durable and spacious backpack suitable for school, university and daily use."),
];

export const products = [
  // Men's Fashion
  item("mens-shirt", "mens-fashion", "Men's Casual Shirt", 2500, "mens-shirt.jpg", "Comfortable and stylish men's casual shirt made with quality fabric for everyday wear."),
  item("mens-tshirt", "mens-fashion", "Men's T-Shirt", 1800, "mens-tshirt.jpg", "Soft and comfortable men's T-shirt with a modern design suitable for casual daily wear."),
  item("mens-jeans", "mens-fashion", "Men's Jeans", 3200, "mens-jeans.jpg", "Durable and comfortable men's jeans with a modern fit, perfect for everyday use."),
  item("mens-shoes", "mens-fashion", "Men's Casual Shoes", 4000, "mens-shoes.jpg", "Comfortable and stylish men's casual shoes suitable for walking and everyday use."),

  // Women's Fashion
  item("womens-dress", "womens-fashion", "Women's Dress", 3000, "womens-dress.jpg", "Elegant and comfortable women's dress made with quality fabric for casual and special occasions."),
  item("womens-top", "womens-fashion", "Women's Top", 2000, "womens-top.jpg", "Stylish and comfortable women's top suitable for everyday casual wear."),
  item("womens-jeans", "womens-fashion", "Women's Jeans", 3200, "womens-jeans.jpg", "Comfortable and durable women's jeans with a modern design for everyday fashion."),
  item("womens-shoes", "womens-fashion", "Women's Shoes", 4000, "womens-shoes.jpg", "Stylish and comfortable women's shoes suitable for daily use and casual occasions."),

  // Beauty
  item("face-wash", "beauty", "Face Wash", 1200, "beauty-face-wash.jpg", "Gentle facial cleanser suitable for daily skin cleansing and removing dirt and impurities.", "QAVIRO Beauty"),
  item("moisturizer", "beauty", "Moisturizer", 1500, "beauty-moisturizer.jpg", "Moisturizing cream designed to help keep skin soft, smooth and hydrated.", "QAVIRO Beauty"),
  item("sunscreen", "beauty", "Sunscreen", 1800, "beauty-sunscreen.jpg", "Refreshing sunscreen suitable for everyday outdoor use and skin care.", "QAVIRO Beauty"),
  item("lip-balm", "beauty", "Lip Balm", 700, "beauty-lip-balm.jpg", "Lip care product designed to help keep lips soft and moisturized throughout the day.", "QAVIRO Beauty"),

  // Toys
  item("building-blocks", "toys", "Building Blocks", 1500, "toy-building-blocks.jpg", "Colorful building blocks designed to encourage creativity and fun learning for children.", "QAVIRO Toys"),
  item("teddy-bear", "toys", "Teddy Bear", 1800, "toy-teddy-bear.jpg", "Soft and cuddly teddy bear made for children and suitable as a lovely gift.", "QAVIRO Toys"),
  item("remote-car", "toys", "Remote Control Car", 2500, "toy-remote-car.jpg", "Remote control car with a fun design for exciting indoor and outdoor play.", "QAVIRO Toys"),
  item("puzzle", "toys", "Kids Puzzle", 900, "toy-puzzle.jpg", "Colorful children's puzzle game designed for entertainment and simple problem-solving practice.", "QAVIRO Toys"),

  // Mobile & Tablets
  item("smartphone", "mobile", "Smartphone", 35000, "mobile-smartphone.jpg", "Modern smartphone with a clear display, powerful performance and long-lasting battery."),
  item("tablet", "mobile", "Tablet", 28000, "mobile-tablet.jpg", "Portable tablet with a large display, smooth performance and excellent battery life.", "QAVIRO", 4.4),
  item("powerbank", "mobile", "Power Bank", 3500, "mobile-powerbank.jpg", "High-capacity power bank for charging smartphones and other compatible devices.", "QAVIRO", 4.3),
  item("earbuds", "mobile", "Wireless Earbuds", 4500, "mobile-earbuds.jpg", "Wireless earbuds with clear sound, comfortable fit and convenient charging case."),

  // Bags
  item("bag-backpack", "bags", "Backpack", 2500, "bag-backpack.jpg", "Spacious and durable backpack suitable for university, travel and everyday use.", "QAVIRO Bags"),
  item("bag-shoulder", "bags", "Shoulder Bag", 2000, "bag-shoulder.jpg", "Stylish shoulder bag with a practical design suitable for daily activities and outings.", "QAVIRO Bags"),
  item("bag-travel", "bags", "Travel Bag", 3500, "bag-travel.jpg", "Classic travel bag with enough space for clothes and personal items during trips.", "QAVIRO Bags"),
  item("bag-handbag", "bags", "Handbag", 2800, "bag-handbag.jpg", "Compact and stylish handbag designed for carrying everyday personal essentials.", "QAVIRO Bags"),
];

export const allProducts = [...featuredProducts, ...products];

export function getProduct(id) {
  return allProducts.find((product) => product.id === id);
}

export function getCategory(slug) {
  return categories.find((category) => category.slug === slug);
}

export function getProductsByCategory(slug) {
  return products.filter((product) => product.category === slug);
}