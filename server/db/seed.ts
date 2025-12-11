import db from './database';
import bcrypt from 'bcryptjs';

// Clear existing data
db.exec(`
  DELETE FROM order_items;
  DELETE FROM orders;
  DELETE FROM favorites;
  DELETE FROM cart_items;
  DELETE FROM products;
  DELETE FROM categories;
  DELETE FROM users;
  DELETE FROM contacts;
`);

// Create admin user
const adminPassword = bcrypt.hashSync('admin123', 10);
db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run('admin', adminPassword, 'admin');

// Create test user
const userPassword = bcrypt.hashSync('user123', 10);
db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run('user', userPassword, 'user');

// Create 5 categories
const categories = [
  { name: 'Électronique', description: 'Appareils électroniques et gadgets', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' },
  { name: 'Vêtements', description: 'Mode et accessoires', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400' },
  { name: 'Maison & Jardin', description: 'Décoration et équipements pour la maison', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400' },
  { name: 'Sports', description: 'Équipements sportifs et fitness', image: 'https://images.unsplash.com/photo-1461896836934- voices?w=400' },
  { name: 'Livres', description: 'Livres, magazines et papeterie', image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400' },
];

const insertCategory = db.prepare('INSERT INTO categories (name, description, image) VALUES (?, ?, ?)');
categories.forEach(cat => insertCategory.run(cat.name, cat.description, cat.image));

// Create 30 products (6 per category)
const products = [
  // Électronique (category_id: 1)
  { name: 'Smartphone Pro Max', description: 'Le dernier smartphone avec écran AMOLED 6.7"', price: 999.99, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400', stock: 50, category_id: 1 },
  { name: 'Laptop Ultra', description: 'Ordinateur portable 15" avec processeur dernière génération', price: 1299.99, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400', stock: 30, category_id: 1 },
  { name: 'Casque Bluetooth', description: 'Casque sans fil avec réduction de bruit active', price: 199.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', stock: 100, category_id: 1 },
  { name: 'Tablette 10"', description: 'Tablette légère parfaite pour le divertissement', price: 449.99, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400', stock: 45, category_id: 1 },
  { name: 'Montre Connectée', description: 'Montre intelligente avec suivi santé complet', price: 299.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', stock: 80, category_id: 1 },
  { name: 'Enceinte Portable', description: 'Enceinte Bluetooth waterproof 20W', price: 79.99, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', stock: 120, category_id: 1 },

  // Vêtements (category_id: 2)
  { name: 'Veste en Jean', description: 'Veste en denim classique, coupe moderne', price: 89.99, image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400', stock: 60, category_id: 2 },
  { name: 'T-Shirt Premium', description: 'T-shirt en coton biologique, plusieurs couleurs', price: 29.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', stock: 200, category_id: 2 },
  { name: 'Jean Slim', description: 'Jean coupe slim confortable et élégant', price: 69.99, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', stock: 150, category_id: 2 },
  { name: 'Sneakers Urban', description: 'Baskets tendance pour tous les jours', price: 119.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', stock: 90, category_id: 2 },
  { name: 'Pull en Laine', description: 'Pull chaud et doux pour l\'hiver', price: 59.99, image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400', stock: 70, category_id: 2 },
  { name: 'Robe Été', description: 'Robe légère et fluide pour l\'été', price: 49.99, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400', stock: 85, category_id: 2 },

  // Maison & Jardin (category_id: 3)
  { name: 'Lampe Design', description: 'Lampe de bureau LED avec variateur', price: 79.99, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', stock: 55, category_id: 3 },
  { name: 'Canapé 3 Places', description: 'Canapé confortable en tissu gris', price: 599.99, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', stock: 15, category_id: 3 },
  { name: 'Table Basse', description: 'Table basse moderne en bois et métal', price: 149.99, image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=400', stock: 40, category_id: 3 },
  { name: 'Plante Artificielle', description: 'Plante décorative réaliste 120cm', price: 39.99, image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400', stock: 100, category_id: 3 },
  { name: 'Set de Cuisine', description: 'Ensemble d\'ustensiles de cuisine 12 pièces', price: 89.99, image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', stock: 65, category_id: 3 },
  { name: 'Miroir Mural', description: 'Grand miroir rond avec cadre doré', price: 129.99, image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=400', stock: 35, category_id: 3 },

  // Sports (category_id: 4)
  { name: 'Tapis de Yoga', description: 'Tapis antidérapant 6mm avec sangle', price: 34.99, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', stock: 150, category_id: 4 },
  { name: 'Haltères Set', description: 'Set d\'haltères ajustables 2-24kg', price: 199.99, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', stock: 40, category_id: 4 },
  { name: 'Vélo d\'Appartement', description: 'Vélo spinning avec écran LCD', price: 399.99, image: 'https://images.unsplash.com/photo-1520877880798-5ee004e3f11e?w=400', stock: 20, category_id: 4 },
  { name: 'Ballon de Foot', description: 'Ballon officiel taille 5', price: 29.99, image: 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?w=400', stock: 200, category_id: 4 },
  { name: 'Raquette Tennis', description: 'Raquette professionnelle légère', price: 149.99, image: 'https://images.unsplash.com/photo-1617083934551-85afbc99d818?w=400', stock: 45, category_id: 4 },
  { name: 'Sac de Sport', description: 'Sac de sport grande capacité 50L', price: 49.99, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', stock: 80, category_id: 4 },

  // Livres (category_id: 5)
  { name: 'Roman Bestseller', description: 'Le dernier roman à succès de l\'année', price: 19.99, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', stock: 300, category_id: 5 },
  { name: 'Guide Cuisine', description: 'Livre de recettes du monde entier', price: 34.99, image: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=400', stock: 120, category_id: 5 },
  { name: 'Encyclopédie', description: 'Encyclopédie illustrée complète', price: 59.99, image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400', stock: 50, category_id: 5 },
  { name: 'BD Collection', description: 'Coffret bande dessinée collector', price: 44.99, image: 'https://images.unsplash.com/photo-1612178537253-bccd437b730e?w=400', stock: 75, category_id: 5 },
  { name: 'Carnet Premium', description: 'Carnet de notes cuir véritable A5', price: 24.99, image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400', stock: 200, category_id: 5 },
  { name: 'Stylo Plume', description: 'Stylo plume élégant avec encrier', price: 79.99, image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400', stock: 60, category_id: 5 },
];

const insertProduct = db.prepare('INSERT INTO products (name, description, price, image, stock, category_id) VALUES (?, ?, ?, ?, ?, ?)');
products.forEach(prod => insertProduct.run(prod.name, prod.description, prod.price, prod.image, prod.stock, prod.category_id));

console.log('Database seeded successfully!');
console.log('Admin: admin / admin123');
console.log('User: user / user123');
